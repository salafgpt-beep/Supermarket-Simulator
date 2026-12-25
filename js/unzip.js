// ───────── خوێندنەوەی فایلی zip (بەبێ کتێبخانە) ─────────
/** @returns {Promise<{name: string, blob: Blob}[]>} */
export async function unzip(file) {
  const tail = new DataView(await file.slice(Math.max(0, file.size - 66000)).arrayBuffer()); let e = tail.byteLength - 22; while (e >= 0 && tail.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) return [];
  const count = tail.getUint16(e + 10, true), size = tail.getUint32(e + 12, true), at = tail.getUint32(e + 16, true), dir = new DataView(await file.slice(at, at + size).arrayBuffer()), out = [];
  for (let i = 0, p = 0; i < count; i++) {
    const method = dir.getUint16(p + 10, true), len = dir.getUint32(p + 20, true), n = dir.getUint16(p + 28, true), x = dir.getUint16(p + 30, true), c = dir.getUint16(p + 32, true), pos = dir.getUint32(p + 42, true), name = new TextDecoder().decode(new Uint8Array(dir.buffer, p + 46, n)); p += 46 + n + x + c;
    if (name.endsWith('/') || !len) continue; const h = new DataView(await file.slice(pos, pos + 30).arrayBuffer()), start = pos + 30 + h.getUint16(26, true) + h.getUint16(28, true), raw = file.slice(start, start + len), type = /mp3$/i.test(name) ? 'audio/mpeg' : 'audio/mp4';
    out.push({ name, blob: method ? new Blob([await new Response(raw.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()], { type }) : raw.slice(0, len, type) });
  }
  return out;
}
