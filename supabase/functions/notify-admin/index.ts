// 새 예약이 들어오면 관리자 휴대폰으로 문자 발송 (솔라피). DB 트리거(reservations insert)가 호출합니다.
// 켜짐/꺼짐과 받을 번호는 private_settings(admin_notify_enabled, admin_notify_phone)에 있고, 예약당 한 번만 보냅니다.
const SB_URL = Deno.env.get('SUPABASE_URL')!;
const SB_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const H = { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json' };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });

async function getSetting(key: string): Promise<string> {
  const r = await fetch(`${SB_URL}/rest/v1/private_settings?key=eq.${encodeURIComponent(key)}&select=value`, { headers: H });
  const rows = await r.json().catch(() => []);
  return Array.isArray(rows) && rows[0] ? String(rows[0].value ?? '') : '';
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
const fmtPhone = (p: string) => { const d = String(p || '').replace(/\D/g, ''); return d.length === 11 ? `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}` : d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : d; };

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ ok: false, reason: 'method' }, 405);
  let id = 0;
  try { id = Number((await req.json()).reservation_id); } catch { return json({ ok: false, reason: 'bad_request' }, 400); }
  if (!Number.isInteger(id) || id <= 0) return json({ ok: false, reason: 'bad_request' }, 400);

  if ((await getSetting('admin_notify_enabled')) !== 'true') return json({ ok: false, reason: 'disabled' });
  const to = (await getSetting('admin_notify_phone')).replace(/\D/g, '');
  if (!/^01[016789][0-9]{7,8}$/.test(to)) return json({ ok: false, reason: 'no_admin_phone' });

  // 먼저 '보냈음'으로 표시해서 같은 예약에 문자가 두 번 가지 않게 함 (이미 표시돼 있으면 여기서 끝)
  const claim = await fetch(`${SB_URL}/rest/v1/reservations?id=eq.${id}&admin_notified_at=is.null`, {
    method: 'PATCH', headers: { ...H, Prefer: 'return=representation' }, body: JSON.stringify({ admin_notified_at: new Date().toISOString() }),
  });
  const rows = await claim.json().catch(() => []);
  if (!Array.isArray(rows) || !rows[0]) return json({ ok: false, reason: 'already_or_missing' });
  const r = rows[0];

  let title = '', date = '';
  try {
    const pr = await fetch(`${SB_URL}/rest/v1/pilgrimages?id=eq.${r.pilgrimage_id}&select=title,trip_date`, { headers: H });
    const p = (await pr.json())[0];
    if (p) { title = String(p.title || ''); date = p.trip_date ? String(p.trip_date).slice(5).replace('-', '/') : ''; }
  } catch { /* 제목을 못 가져와도 문자는 보냄 */ }

  const boarding = String(r.boarding || '').trim(); // 예: "조계사 오전 6시30분" (탑승지가 없는 일정이면 빈칸 → 줄을 넣지 않음)
  const text = `[봉찬회] 새 예약 접수\n${r.name}님 ${r.people}명\n${title}${date ? ' (' + date + ')' : ''}${boarding ? '\n탑승지 ' + boarding : ''}\n연락처 ${fmtPhone(r.phone)}`;
  const sent = await solapiSend(to, text);
  if (!sent.ok) { // 실패하면 표시를 되돌려서 나중에 다시 시도할 수 있게 함
    await fetch(`${SB_URL}/rest/v1/reservations?id=eq.${id}`, { method: 'PATCH', headers: H, body: JSON.stringify({ admin_notified_at: null }) });
    return json({ ok: false, reason: sent.reason });
  }
  return json({ ok: true });
});
