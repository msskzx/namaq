import fs from 'node:fs';

export function pack(files, out) {
  const places = {};
  const parts = [];
  let from = 0;
  for (const [name, file] of Object.entries(files)) {
    const bytes = fs.readFileSync(file);
    places[name] = [from, bytes.length];
    parts.push(bytes);
    from += bytes.length;
  }
  fs.writeFileSync(out, Buffer.concat(parts));
  return places;
}
