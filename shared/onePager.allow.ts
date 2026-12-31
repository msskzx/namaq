export type Patterns = Partial<Record<'pagingEnabled' | 'snapToInterval' | 'snapToOffsets' | 'Gesture.Pan(' | 'Gesture.Fling(' | 'PanResponder.create'
  | 'PanGestureHandler' | 'FlingGestureHandler' | 'onMoveShouldSetResponder' | 'onResponderMove' | 'onResponderRelease' | 'onTouchMove' | 'onTouchEnd', number>>;
export type Allowed = { counts: Patterns; reason: string };

export const PAGER = 'mobile/src/ui/Pager.tsx';

export const TO_MOVE: Record<string, Allowed> = {
  'mobile/src/components/ComparePager.tsx': { counts: { pagingEnabled: 1, onTouchMove: 1 }, reason: 'its own copy of the paging list for compare visits' },
  'mobile/src/screens/stories.tsx': { counts: { pagingEnabled: 1 }, reason: 'its own copy of the paging list for the year pages' },
  'mobile/src/screens/utilities.tsx': { counts: { pagingEnabled: 1, onTouchMove: 1 }, reason: 'its own copy of the paging list for the tools' },
  'mobile/src/components/ShareSheet.tsx': { counts: { pagingEnabled: 1 }, reason: 'a paging ScrollView for the pictures to share' },
};

export const STAYS: Record<string, Allowed> = {
  [PAGER]: { counts: { pagingEnabled: 1, snapToInterval: 1, onTouchMove: 1, onTouchEnd: 1 }, reason: 'the one entry for a page-to-page swipe, with `peek` for cards that show the next one\'s edge; a part that swipes itself holds it while touched' },
  'mobile/src/ui/TabSwipe.tsx': { counts: { 'Gesture.Pan(': 1 }, reason: 'slides the five main tabs from their first pages; the tabs are the navigator\'s screens, not a list of pages' },
  'mobile/src/components/RahmanScene.tsx': { counts: { pagingEnabled: 1 }, reason: 'vertical scene steps, not a sideways page turn; Pager is horizontal' },
  'mobile/src/components/ReaderPager.tsx': { counts: { 'Gesture.Pan(': 3 }, reason: 'the mushaf: page turn with pinch, zoom and the pull for the index in one gesture set (R0058)' },
  'mobile/src/components/UmarScene.tsx': { counts: { snapToOffsets: 1 }, reason: 'the Umar scene scrolls down one step per name or phrase and settles on a step; no sideways page turn' },
  'mobile/src/components/CaliphScene.tsx': { counts: { snapToOffsets: 1 }, reason: 'the scenes of Abu Bakr, Uthman and Ali scroll down one step per name or phrase, as Umar\'s does; no sideways page turn' },
  'mobile/src/components/TreeCard.tsx': { counts: { 'Gesture.Pan(': 2, onResponderRelease: 1 }, reason: 'pans a zoomed tree, and a tap on its empty part clears the pick; its lane swipe serves TreePager only (see LANE)' },
  'mobile/src/components/MatrixCard.tsx': { counts: { 'Gesture.Pan(': 1 }, reason: 'slides a matrix\'s columns; its lane swipe serves TreePager only (see LANE)' },
  'mobile/src/components/DarkSea.tsx': { counts: { snapToOffsets: 1 }, reason: 'the an-Nur sea scene scrolls down through its stops of darkness, each a full screen; not a sideways page turn' },
  'mobile/src/components/DrawnScene.tsx': { counts: { snapToOffsets: 1, 'Gesture.Pan(': 1 }, reason: 'a drawn scene scrolls down through its ayat, each a full screen, and a sideways drag moves the picture of the page back and forth; neither is a sideways page turn' },
  'mobile/src/ui/Sheet.tsx': { counts: { 'Gesture.Pan(': 3 }, reason: 'a swipe down closes the sheet, a pull on a half sheet sizes it, a swipe up on the page above it marks the ayah' },
  'mobile/src/ui/FloatingBar.tsx': { counts: { 'Gesture.Pan(': 1 }, reason: 'drags a floating bar to where the reader wants it' },
  'mobile/src/components/recite/ReciteBar.tsx': { counts: { onTouchEnd: 1 }, reason: 'a finger on the open recite bar keeps it from folding while the voice listens; it reads no movement, so it is not a swipe' },
  'mobile/src/ui/OrderTray.tsx': { counts: { 'Gesture.Pan(': 3 }, reason: 'drags a surah to its place: at once in a list that fits, after a hold or from its grip in a list that scrolls' },
  'mobile/src/ui/AyahMenuPress.tsx': { counts: { 'Gesture.Pan(': 1 }, reason: 'a long press then a drag selects ayat or words' },
  'mobile/src/components/play/LetterTrace.tsx': { counts: { 'Gesture.Pan(': 1 }, reason: 'a child follows a letter with a finger; not a page turn' },
  'mobile/src/components/play/PlantGame.tsx': { counts: { 'Gesture.Pan(': 1 }, reason: 'a child digs, drags the date stone and covers it with a finger; not a page turn' },
  'mobile/src/ui/BarStrip.tsx': { counts: { onMoveShouldSetResponder: 1, onResponderMove: 1, onResponderRelease: 1 }, reason: 'a slide along the bars picks one bar, not a page turn' },
  'mobile/src/ui/FilmBar.tsx': { counts: { onMoveShouldSetResponder: 1, onResponderMove: 1 }, reason: 'a slide along the bar moves the film back and forth, as in a video player; not a page turn' },
  'mobile/src/ui/ZoomPan.tsx': { counts: { 'Gesture.Pan(': 1 }, reason: 'moves a zoomed map with one finger, as in a maps app; not a page turn' },
  'mobile/src/components/battles/usePlaceRise.ts': { counts: { 'Gesture.Pan(': 3 }, reason: 'a place\'s page rises from the bottom of the map and goes back down under the finger, and a swipe from its edge goes back to the map; not a page turn' },
};

export const HAND_PAGERS: Record<string, { importers: string[] }> = {
  'components/ComparePager': { importers: ['mobile/src/screens/compare.tsx'] },
  'components/TreePager': { importers: ['mobile/src/components/TreePost.tsx', 'mobile/src/screens/branches.tsx'] },
  'components/ReaderPager': { importers: ['mobile/src/components/Reader.tsx', 'mobile/src/screens/book.tsx'] },
};

export const LANE_USERS = ['mobile/src/components/MatrixCard.tsx', 'mobile/src/components/TreePager.tsx'];
