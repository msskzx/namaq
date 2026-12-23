import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { allStories } from '../history';
import { CHAPTER_CROP, cropBox, PICTURE_SHAPE } from './chapterPictures';
import { storyChapters } from './pages';

const pictured = Object.entries(CHAPTER_CROP);

describe('the pictures of the sira chapters', () => {
  it('names only chapters the stories have, so a renamed chapter does not lose its picture unseen', () => {
    const chapters = storyChapters(allStories()).map(chapter => chapter.name);
    expect(pictured.map(([name]) => name).filter(name => !chapters.includes(name))).toEqual([]);
  });

  it('fills the feed circle from inside the picture', () => {
    for (const [name, crop] of pictured) {
      const box = cropBox(crop, 1);
      expect(box.left, name).toBeLessThanOrEqual(0);
      expect(box.top, name).toBeLessThanOrEqual(0);
      expect(box.left + box.width, name).toBeGreaterThanOrEqual(1);
      expect(box.top + box.height, name).toBeGreaterThanOrEqual(1 - 1e-9);
    }
  });

  it('has a picture of its own for each chapter, in the shape the card draws', () => {
    const source = readFileSync(join(__dirname, '../../mobile/src/components/stories/chapterPictureFiles.ts'), 'utf8');
    const files = [...source.matchAll(/assets\/chapters\/([\w-]+\.webp)/g)].map(match => match[1]);
    expect(new Set(files).size).toBe(pictured.length);
    for (const file of files) {
      const bytes = readFileSync(join(__dirname, '../../mobile/assets/chapters', file));
      expect((bytes.readUInt16LE(26) & 0x3fff) / (bytes.readUInt16LE(28) & 0x3fff), file).toBeCloseTo(PICTURE_SHAPE, 2);
    }
  });
});
