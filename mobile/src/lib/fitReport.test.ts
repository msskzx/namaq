import { describe, expect, it } from 'vitest';
import { fitContent, fitFrame, type FitSizes, type OnFit } from './fitReport';

function card(start: number) {
  const asks: number[] = [];
  let height = start;
  const onFit: OnFit = overflow => { height += overflow; asks.push(height); return true; };
  return { asks, onFit, height: () => height, sizes: { frame: 0, content: 0, asked: null } as FitSizes };
}

describe('fitFrame and fitContent', () => {
  it('asks once for the content height, then waits for the frame to follow', () => {
    const fit = card(586);
    const onLayout = (height: number) => fitFrame(fit.sizes, height, fit.onFit);
    const onContentSizeChange = (_width: number, height: number) => fitContent(fit.sizes, height, fit.onFit);
    onLayout(586);
    onContentSizeChange(400, 300);
    onContentSizeChange(400, 300);
    expect(fit.asks).toEqual([300]);
    onLayout(300);
    expect(fit.asks).toEqual([300]);
  });

  it('a slow phone whose frame lags behind never shrinks the card below its content', () => {
    const fit = card(586);
    const onLayout = (height: number) => fitFrame(fit.sizes, height, fit.onFit);
    const onContentSizeChange = (_width: number, height: number) => fitContent(fit.sizes, height, fit.onFit);
    onLayout(586);
    onContentSizeChange(400, 300);
    onContentSizeChange(400, 320);
    onLayout(586);
    expect(fit.height()).toBe(320);
    onLayout(320);
    expect(fit.height()).toBe(320);
  });
});
