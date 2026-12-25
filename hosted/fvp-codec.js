// Firestore cannot store an array directly inside another array, and rejects undefined.
// enc() wraps inner arrays as {__arr:[...]} and drops undefined; dec() undoes it.
// Shared by firebase-shim.js and import-data.html.
(function () {
  'use strict';
  function enc(v, inArray) {
    if (v === undefined || typeof v === 'function') return undefined;
    if (v === null || typeof v !== 'object') return typeof v === 'number' && !isFinite(v) ? null : v;
    if (Array.isArray(v)) {
      const a = v.map(x => { const e = enc(x, true); return e === undefined ? null : e; });
      return inArray ? { __arr: a } : a;
    }
    const o = {};
    for (const k of Object.keys(v)) { const e = enc(v[k], false); if (e !== undefined) o[k] = e; }
    return o;
  }
  function dec(v) {
    if (v === null || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map(dec);
    const ks = Object.keys(v);
    if (ks.length === 1 && ks[0] === '__arr' && Array.isArray(v.__arr)) return v.__arr.map(dec);
    const o = {};
    for (const k of ks) o[k] = dec(v[k]);
    return o;
  }
  window.FVPCodec = { enc: x => enc(x, false), dec };
})();
