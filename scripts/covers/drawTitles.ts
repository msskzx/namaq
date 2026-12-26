import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { COVER_LINES } from '../../shared/covers';
import { allPeople } from '../../shared/peopleDirectory';
import { sealLines } from '../../shared/titleSeals';
import { openContent, phoneDb } from '../graph/openContent';

const FONT = path.join(__dirname, 'Gulzar-Regular.ttf');
const EM = 1000;
const DOTS_ON_A_STEM = [{ at: 'زيل', right: 360, up: 130 }];

type Box = { left: number; top: number; right: number; bottom: number };

async function main() {
  await openContent();
  const drawings = { coverTitles: COVER_LINES, titleSeals: sealLines(allPeople()) };
  phoneDb.close();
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
      const { xAdvance } = places[i];
      const moved = xAdvance === 0 ? DOTS_ON_A_STEM.find(({ at }) => line.startsWith(at, glyph.cluster)) : undefined;
      const xOffset = places[i].xOffset + (moved?.right ?? 0);
      const yOffset = places[i].yOffset + (moved?.up ?? 0);
      const from = pen + xOffset;
      pen += xAdvance;
      return font.glyphToPath(glyph.codepoint).replace(/([A-Z])([^A-Z]*)/g, (_, command: string, given: string) => {
        const numbers = given.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
        const placedAll = numbers.map((value, at) => {
          const placed = Math.round((at % 2 ? -(value + yOffset) : value + from) * scale);
          if (at % 2) { box.top = Math.min(box.top, placed); box.bottom = Math.max(box.bottom, placed); }
          else { box.left = Math.min(box.left, placed); box.right = Math.max(box.right, placed); }
          return placed;
        });
        return command + placedAll.join(' ');
      });
    }).join('');
    return { outline, box: [box.left, box.top, box.right - box.left, box.bottom - box.top] };
  };

  for (const [file, lines] of Object.entries(drawings)) {
    const drawn = lines.map(line => `  ${JSON.stringify(line)}: ${JSON.stringify(draw(line))}`);
    writeFileSync(path.join(__dirname, `../../mobile/src/lib/${file}.json`), `{\n${drawn.join(',\n')}\n}\n`);
    console.log(`${file}: ${lines.length} lines drawn`);
  }
}

main();
