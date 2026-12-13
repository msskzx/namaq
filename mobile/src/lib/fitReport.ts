export type OnFit = (overflow: number) => boolean;

export type FitSizes = { frame: number; content: number; asked: number | null };

function report(sizes: FitSizes, onFit: OnFit) {
  const { frame, content, asked } = sizes;
  if (!frame || !content) return;
  const base = asked ?? frame;
  const overflow = Math.round(content - base);
  if (Math.abs(overflow) > 1 && onFit(overflow)) sizes.asked = base + overflow;
}

export function fitFrame(sizes: FitSizes, height: number, onFit: OnFit) {
  if (height === sizes.frame) return;
  sizes.frame = height;
  sizes.asked = null;
  report(sizes, onFit);
}

export function fitContent(sizes: FitSizes, height: number, onFit: OnFit) {
  sizes.content = height;
  report(sizes, onFit);
}
