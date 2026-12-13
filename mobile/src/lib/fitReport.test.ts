import { describe, expect, it } from 'vitest';
import { fitHandlers, type OnFit } from './fitReport';

const layout = (height: number) => ({ nativeEvent: { layout: { x: 0, y: 0, width: 400, height } } });

function card(start: number) {
  const asks: number[] = [];
  let height = start;
  const onFit: OnFit = overflow => { height += overflow; asks.push(height); return true; };
  return { asks, onFit, height: () => height, sizes: { current: { frame: 0, content: 0, asked: null } } };
}

describe('fitHandlers', () => {
  it('asks once for the content height, then waits for the frame to follow', () => {
    const fit = card(586);
    const { onLayout, onContentSizeChange } = fitHandlers(fit.sizes, fit.onFit);
    onLayout(layout(586));
    onContentSizeChange(400, 300);
    onContentSizeChange(400, 300);
    expect(fit.asks).toEqual([300]);
    onLayout(layout(300));
    expect(fit.asks).toEqual([300]);
  });

  it('a slow phone whose frame lags behind never shrinks the card below its content', () => {
    const fit = card(586);
    const { onLayout, onContentSizeChange } = fitHandlers(fit.sizes, fit.onFit);
    onLayout(layout(586));
    onContentSizeChange(400, 300);
    onContentSizeChange(400, 320);
    onLayout(layout(586));
    expect(fit.height()).toBe(320);
    onLayout(layout(320));
    expect(fit.height()).toBe(320);
  });
});
