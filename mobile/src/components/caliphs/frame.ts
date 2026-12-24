export type CaliphFrame = { W: number; H: number; art: number; k: number; lift: number; left: number; right: number; top: number; titleTop: number; bottom: number; text: number; title: number; isnad: number;
  whole: number; wholeLift: number; big: number; name: number; film: boolean };

const DRAWN_W = 440;
const DRAWN_H = 528;
const DRAWN_WHOLE = 956;
const KEPT_LOW = 0.8;
const FILM = { top: 86, bottom: 556, right: 72, art: 372, titleTop: 306 } as const;

export function caliphFrame(W: number, H: number, film: boolean, above: number, below: number): CaliphFrame {
  const k = W / DRAWN_W;
  const art = film ? FILM.art : Math.round(Math.min(DRAWN_H * k, H * 0.55));
  const whole = Math.max(k, H / DRAWN_WHOLE);
  const tall = H >= 860;
  const small = H < 720;
  return { W, H, k, art, lift: Math.max(0, DRAWN_H * k - art) * (film ? 1 : KEPT_LOW), left: 20, right: film ? FILM.right : 20, top: film ? FILM.top : above + 64, titleTop: film ? FILM.titleTop : art - 46,
    bottom: film ? FILM.bottom : H - below - 14, text: film ? 18 : tall ? 27 : small ? 18 : 22, title: film ? 27 : tall ? 38 : small ? 26 : 32, isnad: film || small ? 11 : tall ? 14 : 13,
    whole, wholeLift: Math.max(0, DRAWN_WHOLE * whole - H), big: film ? 60 : 76, name: film ? 21 : 26, film };
}
