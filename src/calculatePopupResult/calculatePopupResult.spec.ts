import { calculateIsOutOfBounds } from '../visibilityUtilities';
import { getAlignFromStrategies, getStrategies } from './strategies';
import { mergeStrategiesResults } from './mergeStrategiesResults';

describe('popup calculation happy path', () => {
  it('detects a fully visible in-bounds element', () => {
    expect(
      calculateIsOutOfBounds({
        top: 10,
        left: 10,
        right: 110,
        bottom: 110,
      } as DOMRect)
    ).toBe(false);
  });

  it('returns valid bottom-left strategies and merge metadata', () => {
    const strategies = getStrategies('bottomleft');
    expect(strategies).toHaveLength(2);

    expect(getAlignFromStrategies(['bottom', 'left'])).toBe('bottomleft');
    expect(mergeStrategiesResults([]).position).toEqual({});
  });
});
