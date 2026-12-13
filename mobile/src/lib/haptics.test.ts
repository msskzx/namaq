import { beforeEach, describe, expect, it, vi } from 'vitest';

const felt = vi.hoisted(() => ({ notified: [] as string[], on: true }));
vi.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
vi.mock('./settings', () => ({ haptics: { get: () => felt.on } }));
vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
  NotificationFeedbackType: { Success: 'success', Error: 'error' },
  notificationAsync: (kind: string) => { felt.notified.push(kind); return Promise.resolve(); },
}));

const { feelAnswer } = await import('./haptics');

describe('feelAnswer', () => {
  beforeEach(() => { felt.notified = []; felt.on = true; });

  it('tells a right answer from a wrong one by feel', () => {
    feelAnswer(true);
    feelAnswer(false);
    expect(felt.notified).toEqual(['success', 'error']);
  });

  it('stays still when the reader turned haptics off in settings', () => {
    felt.on = false;
    feelAnswer(true);
    expect(felt.notified).toEqual([]);
  });
});
