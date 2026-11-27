import { getStrategies } from './strategies';
import { mergeStrategiesResults } from './mergeStrategiesResults';
import type { AlignType, CalculatePopupResult } from '../types';
import type { StrategyTypeParams, UsePopupPositionParams } from '../types';

export const calculatePopupResult = (
  align: AlignType,
  trackOutOfBounds: UsePopupPositionParams['trackOutOfBounds'],

  params: StrategyTypeParams
): CalculatePopupResult => {
  const results = getStrategies(align).map(s => s(params));
  const { position, meta } = mergeStrategiesResults(results);

  const { anchorPosition, popupRect } = params;
  const { isVisible, isOutOfBounds } = anchorPosition;

  const notShown = !isVisible || (trackOutOfBounds && isOutOfBounds);
  if (notShown && !meta?.pessimistic) {
    return { style: { display: 'none', position: 'fixed' } };
  }

  if (popupRect.height === null || popupRect.width === null) {
    return { style: { opacity: 0, position: 'fixed' } };
  }

  return {
    style: {
      opacity: 1,
      position: 'fixed',
      ...position,
    },

    meta: {
      ...meta,
      anchorWidth: anchorPosition.width ?? undefined,
    },
  };
};
