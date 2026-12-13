import { NIB_MASK } from './palette';
import { NIB_CENTRE, NIB_RADIUS, nibOutlineSvg, nibSvg } from './nibMark';

const HALF = NIB_RADIUS - 35;
const VIEW = `${NIB_CENTRE.x - HALF} ${NIB_CENTRE.y - HALF} ${HALF * 2} ${HALF * 2}`;

const wrap = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="${VIEW}">${body}</svg>`;

export const logoSvg = (ink: string, id = 'nib') => wrap(nibSvg(NIB_MASK, ink, undefined, id));

export const logoOutlineSvg = (ink: string) => wrap(nibOutlineSvg(ink));

export const logoUrl = (ink: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(logoSvg(ink))}`;
