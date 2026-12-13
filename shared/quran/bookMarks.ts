const MARKS = /([،؛؟.:!?,;()«»]+)/;

export function bookMarkRuns(text: string): { text: string; mark: boolean }[] {
  return text.split(MARKS).filter(Boolean).map(part => ({ text: part, mark: MARKS.test(part) }));
}
