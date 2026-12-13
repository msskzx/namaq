export type OnFit = (overflow: number) => boolean;

export type FitSizes = { frame: number; content: number; asked: number | null };

export function fitHandlers(sizes: { current: FitSizes }, onFit: OnFit) {
  const report = () => {
    const { frame, content, asked } = sizes.current;
    if (!frame || !content) return;
    const base = asked ?? frame;
    const overflow = Math.round(content - base);
    if (Math.abs(overflow) > 1 && onFit(overflow)) sizes.current.asked = base + overflow;
  };
  return {
    onLayout: (event: { nativeEvent: { layout: { height: number } } }) => {
      const { height } = event.nativeEvent.layout;
      if (height === sizes.current.frame) return;
      sizes.current.frame = height;
      sizes.current.asked = null;
      report();
    },
    onContentSizeChange: (_width: number, height: number) => { sizes.current.content = height; report(); },
  };
}
