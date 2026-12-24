import { BlendMode, ClipOp, FilterMode, MipmapMode, PaintStyle, PointMode, Skia, StrokeCap, TileMode, type SkCanvas, type SkImage } from '@shopify/react-native-skia';
import { HEIGHT, TINTS, WIDTH, type Pen, type Rgb } from '@shared/scenes/live/pen';

export type Place = [string, number, number, number, number, number, number, number, number];
export type Places = Record<string, Place>;

function tone(colour: Rgb, alpha: number) {
  'worklet';
  return Float32Array.of(colour[0] / 255, colour[1] / 255, colour[2] / 255, Math.max(0, Math.min(1, alpha)));
}

function outline(points: readonly number[]) {
  'worklet';
  const path = Skia.PathBuilder.Make();
  for (let i = 0; i < points.length; i += 2) {
    if (i) path.lineTo(points[i], points[i + 1]);
    else path.moveTo(points[0], points[1]);
  }
  return path.close().detach();
}

export function drawnPen(canvas: SkCanvas, sheets: Record<string, SkImage>, places: Places): Pen {
  'worklet';
  const ink = Skia.Paint();
  ink.setAntiAlias(true);
  return {
    layer(name, alpha = 1, dx = 0, dy = 0, tint = 'none') {
      'worklet';
      const [sheet, sx, sy, sw, sh, x, y, w, h] = places[name];
      if (alpha <= 0) return;
      const paint = Skia.Paint();
      paint.setAlphaf(Math.min(1, alpha));
      if (tint !== 'none') paint.setColorFilter(Skia.ColorFilter.MakeMatrix(TINTS[tint].matrix));
      canvas.drawImageRectOptions(sheets[sheet], Skia.XYWHRect(sx, sy, sw, sh), Skia.XYWHRect(x + dx, y + dy, w, h), FilterMode.Linear, MipmapMode.None, paint);
    },
    within(cx, cy, sx, sy, skew, draw) {
      'worklet';
      canvas.save();
      canvas.translate(cx, cy);
      canvas.concat(Skia.Matrix([sx, skew, 0, 0, sy, 0, 0, 0, 1]));
      canvas.translate(-cx, -cy);
      draw();
      canvas.restore();
    },
    turned(cx, cy, angle, size, draw) {
      'worklet';
      canvas.save();
      canvas.translate(cx, cy);
      canvas.rotate((angle * 180) / Math.PI, 0, 0);
      canvas.scale(size, size);
      canvas.translate(-cx, -cy);
      draw();
      canvas.restore();
    },
    clipped(points, draw) {
      'worklet';
      canvas.save();
      canvas.clipPath(outline(points), ClipOp.Intersect, true);
      draw();
      canvas.restore();
    },
    shape(points, colour, alpha) {
      'worklet';
      ink.setColor(tone(colour, alpha));
      canvas.drawPath(outline(points), ink);
    },
    ring(cx, cy, rx, ry, width, colour, alpha) {
      'worklet';
      const paint = Skia.Paint();
      paint.setAntiAlias(true);
      paint.setStyle(PaintStyle.Stroke);
      paint.setStrokeWidth(width);
      paint.setColor(tone(colour, alpha));
      canvas.drawOval(Skia.XYWHRect(cx - rx, cy - ry, 2 * rx, 2 * ry), paint);
    },
    glow(cx, cy, radius, colours, alphas, stops) {
      'worklet';
      const paint = Skia.Paint();
      paint.setBlendMode(BlendMode.Screen);
      paint.setShader(Skia.Shader.MakeRadialGradient({ x: cx, y: cy }, radius, colours.map((colour, i) => tone(colour, alphas[i])), [...stops], TileMode.Clamp));
      canvas.drawRect(Skia.XYWHRect(cx - radius, cy - radius, 2 * radius, 2 * radius), paint);
    },
    shade(top, height, from, to, alphaFrom, alphaTo) {
      'worklet';
      const paint = Skia.Paint();
      paint.setAntiAlias(false);
      paint.setShader(Skia.Shader.MakeLinearGradient({ x: 0, y: top }, { x: 0, y: top + height }, [tone(from, alphaFrom), tone(to, alphaTo)], null, TileMode.Clamp));
      canvas.drawRect(Skia.XYWHRect(0, top, WIDTH, height), paint);
    },
    dot(x, y, radius, colour, alpha) {
      'worklet';
      ink.setColor(tone(colour, alpha));
      canvas.drawCircle(x, y, radius, ink);
    },
    streaks(ends, width, colour, alpha) {
      'worklet';
      if (!ends.length) return;
      const paint = Skia.Paint();
      paint.setAntiAlias(true);
      paint.setStyle(PaintStyle.Stroke);
      paint.setStrokeCap(StrokeCap.Round);
      paint.setStrokeWidth(width);
      paint.setColor(tone(colour, alpha));
      const points = [];
      for (let i = 0; i < ends.length; i += 2) points.push({ x: ends[i], y: ends[i + 1] });
      canvas.drawPoints(PointMode.Lines, points, paint);
    },
  };
}

export function overWhole(canvas: SkCanvas, width: number, height: number) {
  'worklet';
  canvas.clipRect(Skia.XYWHRect(0, 0, width, height), ClipOp.Intersect, false);
  const scale = Math.max(width / WIDTH, height / HEIGHT);
  canvas.translate((width - WIDTH * scale) / 2, (height - HEIGHT * scale) / 2);
  canvas.scale(scale, scale);
}

const GRAIN = 0.75;
export function grainOver(canvas: SkCanvas, paper: SkImage) {
  'worklet';
  const paint = Skia.Paint();
  paint.setBlendMode(BlendMode.SoftLight);
  paint.setAlphaf(GRAIN);
  paint.setShader(paper.makeShaderOptions(TileMode.Mirror, TileMode.Mirror, FilterMode.Linear, MipmapMode.None));
  canvas.drawRect(Skia.XYWHRect(0, 0, WIDTH, HEIGHT), paint);
}
