import { useMemo } from 'react';

import { useContainer } from './useContainer';
import { useContainerSize } from './useContainerSize';
import { useElementPosition } from './useElementPosition';
import { calculatePopupResult } from './calculatePopupResult';
import type { UsePopupPositionParams, CalculatePopupResult } from './types';

export const usePopupPosition = ({
  delay,
  flip = true,
  enable = true,
  pessimistic = false,
  trackVisible = false,
  trackMutations = true,
  trackOutOfBounds = true,
  align = 'bottomleft',
  ...params
}: UsePopupPositionParams = {}) => {
  const {
    ref: popupRef,
    container: popup,
    containerRef: popupContainerRef,
  } = useContainer();

  const [anchorRef, anchorPosition] = useElementPosition({
    delay,
    enable,
    trackVisible,
    trackMutations,
    ...params,
  });
  const popupRect = useContainerSize({
    delay: delay,
    enable: !!popup && enable,
    containerRef: popupContainerRef,
  });

  const popupPosition = useMemo<CalculatePopupResult>(() => {
    return calculatePopupResult(align, trackOutOfBounds, {
      anchorPosition,
      popupRect,
      flip,
      pessimistic,
    });
  }, [align, anchorPosition, popupRect, flip, pessimistic, trackOutOfBounds]);

  return {
    popupRef,
    anchorRef,

    popupPosition,
    anchorPosition,
  };
};
