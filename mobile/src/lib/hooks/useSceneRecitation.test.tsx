import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { beforeEach, expect, it, vi } from 'vitest';
import { useSceneRecitation } from './useSceneRecitation';

const phone = vi.hoisted(() => ({ now: null as { range: { from: string; to: string } } | null }));
vi.mock('../listen', () => ({ readListening: () => phone.now, useListening: () => phone.now, stopListening: () => { phone.now = null; } }));
vi.mock('expo-router', () => ({ useIsFocused: () => true }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Scene() { useSceneRecitation(); return null; }

function visit(inside: () => void) {
  const root = createRoot(document.createElement('div'));
  act(() => root.render(<Scene />));
  inside();
  act(() => root.render(<Scene />));
  act(() => root.unmount());
}
const recite = () => { phone.now = { range: { from: '93:1', to: '93:11' } }; };

beforeEach(() => { phone.now = null; });

it('closing a scene stops the recitation started in it', () => {
  visit(recite);
  expect(phone.now).toBeNull();
});

it('closing a scene leaves a recitation started before it', () => {
  recite();
  visit(() => {});
  expect(phone.now).not.toBeNull();
});
