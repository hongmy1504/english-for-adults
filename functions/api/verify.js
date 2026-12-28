// Cloudflare Pages Function: /api/verify
// Optional server-side license verification backed by Cloudflare KV (env.LICENSES_KV).
// If LICENSES_KV is not bound yet, falls back to the same FNV-1a Base32 checksum check.

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const DEFAULT_SALT = 'HONGMY-EFA2026-PRO-9482';
const SUBSCRIPTION_DAYS = 365;

function fnv1a32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function makeChecksum(body, salt) {
  let h = fnv1a32(body + '|' + salt);
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += ALPHABET[h % ALPHABET.length];
    h = Math.floor(h / ALPHABET.length);
  }
  return out;
}

function isValidFormat(raw, salt) {
  const clean = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const is1Y = clean.startsWith('EFA');
  const isLT = clean.startsWith('EFL');
  if ((!is1Y && !isLT) || clean.length !== 15) return false;
  const body = clean.slice(0, 11);
  const sig = clean.slice(11, 15);
  return makeChecksum(body, salt) === sig;
}

export async function onRequestPost(context) {
  const { request, env } = context;
  let code = '';
  try {
    const body = await request.json();
    code = String((body && body.code) || '').trim().toUpperCase();
  } catch (_) {
    return Response.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  }

  const salt = (env && env.LICENSE_SALT) || DEFAULT_SALT;
  if (!isValidFormat(code, salt)) {
    return Response.json({ ok: false, error: 'Mã kích hoạt không hợp lệ.' }, { status: 200 });
  }

  const nowMs = Date.now();
  const norm = code.replace(/[^A-Z0-9]/g, '');
  const lifetime = norm.startsWith('EFL');
  let expiresAt = lifetime ? null : new Date(nowMs + SUBSCRIPTION_DAYS * 86400000).toISOString();

  // Optional KV revocation / single-use / 1-year expiry tracking when LICENSES_KV is bound
  if (env && env.LICENSES_KV) {
    const record = await env.LICENSES_KV.get(norm, { type: 'json' });
    if (record && record.revoked) {
      return Response.json({ ok: false, error: 'Mã kích hoạt đã bị thu hồi.' }, { status: 200 });
    }
    if (!lifetime && record && record.expiresAt && nowMs > Date.parse(record.expiresAt)) {
      return Response.json({ ok: false, error: 'Mã kích hoạt đã hết hạn sử dụng (1 năm).' }, { status: 200 });
    }
    if (record && record.maxUses && (record.uses || 0) >= record.maxUses) {
      return Response.json({ ok: false, error: 'Mã đã đạt giới hạn thiết bị sử dụng.' }, { status: 200 });
    }
    if (!lifetime && record && record.expiresAt) {
      expiresAt = record.expiresAt;
    }
    const nextRec = Object.assign({ createdAt: new Date(nowMs).toISOString() }, record || {}, {
      lifetime,
      expiresAt,
      uses: ((record && record.uses) || 0) + 1,
      lastUsedAt: new Date(nowMs).toISOString()
    });
    await env.LICENSES_KV.put(norm, JSON.stringify(nextRec));
  }

  return Response.json({ ok: true, code, lifetime, expiresAt });
}
