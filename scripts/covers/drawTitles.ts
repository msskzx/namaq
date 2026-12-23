import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { COVER_LINES } from '../../shared/covers';

const FONT = path.join(__dirname, 'Gulzar-Regular.ttf');
const OUT = path.join(__dirname, '../../mobile/src/lib/coverTitles.json');
const EM = 1000;

type Box = { left: number; top: number; right: number; bottom: number };

async function main() {
  const hb = await import('harfbuzzjs');
  const face = new hb.Face(new hb.Blob(new Uint8Array(readFileSync(FONT)).buffer));
  const font = new hb.Font(face);
  const scale = EM / face.upem;

  const draw = (line: string) => {
    const buffer = new hb.Buffer();
    buffer.addText(line);
    buffer.guessSegmentProperties();
    hb.shape(font, buffer);
    const places = buffer.getGlyphPositions();
    const box: Box = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
    let pen = 0;
    const outline = buffer.getGlyphInfos().map((glyph, i) => {
      const { xAdvance, xOffset, yOffset } = places[i];
      const from = pen + xOffset;
      pen += xAdvance;
      return font.glyphToPath(glyph.codepoint).replace(/([A-Z])([^A-Z]*)/g, (_, command: string, given: string) => {
        const numbers = given.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
        const moved = numbers.map((value, at) => {
          const placed = Math.round((at % 2 ? -(value + yOffset) : value + from) * scale);
          if (at % 2) { box.top = Math.min(box.top, placed); box.bottom = Math.max(box.bottom, placed); }
          else { box.left = Math.min(box.left, placed); box.right = Math.max(box.right, placed); }
          return placed;
        });
        return command + moved.join(' ');
      });
    }).join('');
    return { outline, box: [box.left, box.top, box.right - box.left, box.bottom - box.top] };
  };

  const drawn = Object.fromEntries(COVER_LINES.map(line => [line, draw(line)]));
  writeFileSync(OUT, `{\n${Object.entries(drawn).map(([line, art]) => `  ${JSON.stringify(line)}: ${JSON.stringify(art)}`).join(',\n')}\n}\n`);
  console.log(`${COVER_LINES.length} lines drawn`);
}

main();
