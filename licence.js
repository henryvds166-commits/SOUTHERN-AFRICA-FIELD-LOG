/*
 * Stapeliad Collector — licence check.
 *
 * The app runs as a DEMO COPY (fully working, with a demo label) until an unlock code is entered.
 * Unlock codes are made with the private Code Maker and are tied to the buyer's name:
 *   STP1.<name in base64url>.<ECDSA P-256 signature in base64url>
 * This file holds only PUBLIC keys, which can check a code but cannot make one.
 * To retire a lost or leaked code maker in a future version, add a new key and remove the old one.
 */
(function () {
  'use strict';
  const PUBLIC_KEYS = [
    {"kty": "EC", "crv": "P-256", "x": "ZA4X8qkPfK_CB50KZ51bUAZ29dsU02wcb5L1xzVHVr0", "y": "C6KLOniuGno8oPZvJnyDhlhCaShdQgLAnqEBdAyE1nE"}
  ];
  const PREFIX = 'STP1';

  const b64urlToBytes = (s) => {
    const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
    const bin = atob(b64);
    return Uint8Array.from(bin, (c) => c.charCodeAt(0));
  };
  const cleanName = (n) => String(n || '').normalize('NFC').replace(/\s+/g, ' ').trim();

  // Accepts a bare code, a code with spaces/line breaks, or a whole unlock link.
  function extractCode(input) {
    let s = String(input || '').trim();
    const m = s.match(/unlock=([A-Za-z0-9._~%-]+)/);
    if (m) s = decodeURIComponent(m[1]);
    return s.replace(/\s+/g, '');
  }

  // Resolves to { ok: true, name, code } or { ok: false, reason: 'empty' | 'format' | 'invalid' | 'insecure' }.
  async function verify(input) {
    const code = extractCode(input);
    if (!code) return { ok: false, reason: 'empty' };
    const parts = code.split('.');
    if (parts.length !== 3 || parts[0] !== PREFIX) return { ok: false, reason: 'format' };
    if (!window.crypto || !crypto.subtle) return { ok: false, reason: 'insecure' };
    let name, sig;
    try {
      name = cleanName(new TextDecoder().decode(b64urlToBytes(parts[1])));
      sig = b64urlToBytes(parts[2]);
    } catch (_) {
      return { ok: false, reason: 'format' };
    }
    if (!name || sig.length !== 64) return { ok: false, reason: 'format' };
    const data = new TextEncoder().encode(`${PREFIX}|${name}`);
    for (const jwk of PUBLIC_KEYS) {
      try {
        const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
        if (await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, sig, data)) return { ok: true, name, code };
      } catch (_) { /* try the next key */ }
    }
    return { ok: false, reason: 'invalid' };
  }

  window.LICENCE = { verify, extractCode };
})();
