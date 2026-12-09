// 회원가입 인증번호 문자 발송 (솔라피). 스위치(site_settings.sms_verify_enabled)가 꺼져 있으면 아무것도 보내지 않습니다.
// 필요한 비밀값(Supabase > Edge Functions > Secrets): SOLAPI_API_KEY, SOLAPI_API_SECRET, SOLAPI_SENDER
const SB_URL = Deno.env.get('SUPABASE_URL')!;
const SB_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type, apikey, authorization, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

async function sbGetSetting(table: string, key: string): Promise<string> {
  const r = await fetch(`${SB_URL}/rest/v1/${table}?key=eq.${encodeURIComponent(key)}&select=value`, {
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
  });
  const rows = await r.json().catch(() => []);
  return Array.isArray(rows) && rows[0] ? String(rows[0].value ?? '') : '';
}
async function sbRpc(fn: string, args: unknown) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  return r.json();
}
async function hmacHex(secret: string, msg: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function solapiSend(to: string, text: string): Promise<{ ok: boolean; reason?: string }> {
  const apiKey = Deno.env.get('SOLAPI_API_KEY'), apiSecret = Deno.env.get('SOLAPI_API_SECRET'), from = Deno.env.get('SOLAPI_SENDER');
  if (!apiKey || !apiSecret || !from) return { ok: false, reason: 'not_ready' };
  const date = new Date().toISOString();
  const salt = crypto.randomUUID().replaceAll('-', '');
  const signature = await hmacHex(apiSecret, date + salt);
  // 솔라피는 문자 발송 시 고정 IP를 요구하므로, QUOTAGUARDSTATIC_URL(고정 IP 중계)이 설정돼 있으면 그곳을 거쳐 보냅니다.
  const proxyUrl = Deno.env.get('QUOTAGUARDSTATIC_URL');
  let client: Deno.HttpClient | undefined;
  try {
    if (proxyUrl) {
      const u = new URL(proxyUrl);
      client = Deno.createHttpClient({ proxy: { url: `${u.protocol}//${u.host}`, basicAuth: { username: decodeURIComponent(u.username), password: decodeURIComponent(u.password) } } });
    }
    const res = await fetch('https://api.solapi.com/messages/v4/send', {
      method: 'POST',
      headers: { Authorization: `HMAC-SHA256 apiKey=${apiKey}, date=${date}, salt=${salt}, signature=${signature}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: { to, from: from.replace(/\D/g, ''), text } }),
      ...(client ? { client } : {}),
    });
    if (!res.ok) {
      console.error('solapi error', res.status, await res.text().catch(() => ''));
      return { ok: false, reason: 'send_failed' };
    }
    await res.text().catch(() => '');
    return { ok: true };
  } catch (e) {
    console.error('solapi fetch failed', String(e));
    return { ok: false, reason: 'send_failed' };
  } finally {
    client?.close();
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return json({ ok: false, reason: 'method' }, 405);
  let body: { phone?: string } = {};
  try { body = await req.json(); } catch { return json({ ok: false, reason: 'bad_request' }, 400); }

  if ((await sbGetSetting('site_settings', 'sms_verify_enabled')) !== 'true') return json({ ok: false, reason: 'disabled' });

  const issued = await sbRpc('_sms_issue_code', { p_phone: String(body.phone ?? '') });
  if (!issued || issued.ok !== true) return json({ ok: false, reason: issued?.reason || 'failed' });

  const sent = await solapiSend(issued.phone, `[봉찬회] 인증번호 ${issued.code} (5분 안에 입력해 주세요)`);
  if (!sent.ok) return json({ ok: false, reason: sent.reason });
  return json({ ok: true }); // 인증번호 자체는 절대 응답에 담지 않습니다
});
