import { Children, cloneElement, isValidElement, type ReactNode } from 'react';
import type { TextStyle } from 'react-native';
import { Text } from '@/ui/Text';
import { QURAN_FONT, UI_FONT } from '@/lib/theme';
import { bookMarkRuns } from '@shared/quran/bookMarks';

const inBookFont = (node: ReactNode): ReactNode => {
  if (typeof node === 'string') {
    const runs = bookMarkRuns(node);
    return runs.length === 1 && !runs[0].mark ? node : runs.map((run, i) => (run.mark ? <Text key={i} style={{ fontFamily: UI_FONT }}>{run.text}</Text> : run.text));
  }
  if (Array.isArray(node)) return Children.map(node, inBookFont);
  if (isValidElement<{ children?: ReactNode }>(node) && node.props.children !== undefined) return cloneElement(node, undefined, inBookFont(node.props.children));
  return node;
};

export default function QuranWords({ children, style }: { children: ReactNode; style?: TextStyle }) {
  return <Text style={{ ...style, fontFamily: QURAN_FONT }}>{inBookFont(children)}</Text>;
}
