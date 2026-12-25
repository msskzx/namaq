export type Camera = { s: number; x: number; y: number };
export type Size = { width: number; height: number };

export const MAX_SCALE = 3;
const MAX_FIT = 1.4;

export const fittedHeight = (content: Size, width: number) => Math.ceil(content.height * Math.min(MAX_FIT, width / content.width));

export function fitCamera(content: Size, view: Size): Camera {
  'worklet';
  const s = Math.min(MAX_FIT, view.width / content.width, view.height / content.height);
  return { s, x: (view.width - content.width * s) / 2, y: (view.height - content.height * s) / 2 };
}

export function scaleAbout(camera: Camera, s: number, fx: number, fy: number): Camera {
  'worklet';
  const k = s / camera.s;
  return { s, x: fx - (fx - camera.x) * k, y: fy - (fy - camera.y) * k };
}

export function zoomAt(camera: Camera, factor: number, fx: number, fy: number, min: number, max = MAX_SCALE): Camera {
  'worklet';
  return scaleAbout(camera, Math.min(max, Math.max(min * 0.6, camera.s * factor)), fx, fy);
}

export function coverScale(content: Size, view: Size): number {
  'worklet';
  return Math.max(view.width / content.width, view.height / content.height);
}

export function clampCamera(camera: Camera, content: Size, view: Size): Camera {
  'worklet';
  const axis = (offset: number, length: number, room: number) => {
    const drawn = length * camera.s;
    if (drawn <= room) return (room - drawn) / 2;
    return Math.min(0, Math.max(room - drawn, offset));
  };
  return { s: camera.s, x: axis(camera.x, content.width, view.width), y: axis(camera.y, content.height, view.height) };
}

export function coverCamera(camera: Camera, content: Size, view: Size, most: number, fx = view.width / 2, fy = view.height / 2): Camera {
  'worklet';
  const least = coverScale(content, view);
  const s = Math.min(Math.max(least, most), Math.max(least, camera.s));
  return clampCamera(s === camera.s ? camera : scaleAbout(camera, s, fx, fy), content, view);
}

export function mixCamera(from: Camera, to: Camera, at: number): Camera {
  'worklet';
  const mix = (a: number, b: number) => a + (b - a) * at;
  return { s: mix(from.s, to.s), x: mix(from.x, to.x), y: mix(from.y, to.y) };
}

export type Fingers = { count: number; scale: number; x: number; y: number };

export function pinchCamera(camera: Camera, was: Fingers, now: Fingers): Camera {
  'worklet';
  if (now.count !== was.count) return camera;
  const zoomed = scaleAbout(camera, (camera.s * now.scale) / was.scale, was.x, was.y);
  return { s: zoomed.s, x: zoomed.x + now.x - was.x, y: zoomed.y + now.y - was.y };
}

export function settleCamera(camera: Camera, content: Size, view: Size): Camera {
  'worklet';
  const fit = fitCamera(content, view);
  return camera.s <= fit.s * 1.02 ? fit : clampCamera(camera, content, view);
}

export const isZoomed = (camera: Camera, content: Size, view: Size) => {
  'worklet';
  return camera.s > fitCamera(content, view).s * 1.02;
};

export const DOWN_GAIN = 1.15;
export function pickDirection(side: Size, down: Size, view: Size): 'side' | 'down' {
  const fit = (size: Size) => Math.min(MAX_FIT, view.width / size.width, view.height / size.height);
  return fit(down) > fit(side) * DOWN_GAIN ? 'down' : 'side';
}

