// Every card stops at the card cap and fades (owner, 2026-12-18). A `CardWithRow` drawn whole says why in `uncapped`
// (mobile/src/ui/Card.tsx), which its DOM id starts with; `short` promises that the card never grows past the cap, so it
// is held to it. The screens below hold a long plain `Card`, with the reason: `home`, the screen is the content's one
// home, or `later`, a list in one box that waits for a design of its own (docs/release-plan.md).
const DRAWN_WHOLE = ['home-', 'task-', 'opened-', 'later-'];

export const LONG_PLAIN_CARDS = new Map([
  ['الأدوات والأذكار', 'later'],
  ['كل التراجم', 'later'],
  ['ترتيب السور', 'later'],
  ['المصادر والتراخيص', 'home'],
]);

/** The outer cards in the shown page that are taller than `cap` inside and give no reason, each as the first words it holds. */
export const tallCards = (page, cap) => page.evaluate(({ most, whole }) => {
  const CARD = '[data-testid="card"], [data-testid="feed-card"]';
  return [...document.querySelectorAll(CARD)]
    .filter(card => !card.closest('[aria-hidden="true"]') && !card.parentElement.closest(CARD) && !whole.some(reason => card.id.startsWith(reason)))
    .filter(card => {
      const style = getComputedStyle(card);
      const edges = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce((sum, edge) => sum + parseFloat(style[edge]), 0);
      return card.getBoundingClientRect().height - edges > most + 1;
    })
    .map(card => ({ plain: card.dataset.testid === 'card', words: card.innerText.replace(/\s+/g, ' ').trim().slice(0, 60) }));
}, { most: cap, whole: DRAWN_WHOLE });
