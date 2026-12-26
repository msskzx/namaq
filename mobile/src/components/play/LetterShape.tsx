import Svg, { Path } from 'react-native-svg';
import { shapeOf, type LetterId } from '@shared/play/letters';
import { PLAY_ART } from '@/lib/theme';
import { DRAWN } from './pictures';

export default function LetterShape({ id }: { id: LetterId }) {
  const { body, dots } = shapeOf(id);
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${DRAWN.width} ${DRAWN.height}`} accessible={false}>
      <Path d={body} fill={PLAY_ART.letter} />
      {dots.map(dot => <Path key={dot.outline} d={dot.outline} fill={PLAY_ART.letter} />)}
    </Svg>
  );
}
