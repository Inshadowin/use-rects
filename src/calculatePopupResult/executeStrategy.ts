import type {
  SizeType,
  AlignStrategy,
  ResultPositionType,
  ElementPositionType,
  StrategyTypeParams,
  StrategyResultType,
} from '../types';

type CanApplyStrategyType = (
  anchorPosition: ElementPositionType,
  size: SizeType
) => boolean;

type ApplyStrategyType = (
  anchorPosition: ElementPositionType,
  size: SizeType
) => ResultPositionType;

type ExecutorType = (
  strategy: AlignStrategy,
  params: StrategyTypeParams
) => StrategyResultType;

const pessimisticStrategy: { [x in AlignStrategy]: ResultPositionType } = {
  left: { left: 0 },
  right: { left: 0 },
  top: { top: 0 },
  bottom: { top: 0 },
  center: { left: 0 },
};
const fallbackStrategy: { [x in AlignStrategy]: AlignStrategy } = {
  bottom: 'top',
  top: 'bottom',
  left: 'right',
  right: 'left',
  center: 'left',
};
const canApplyStrategy: { [x in AlignStrategy]: CanApplyStrategyType } = {
  top: (anchor, size) => anchor.top - (size.height || 0) > 0,
  left: (anchor, size) => anchor.left + (size.width || 0) < window.innerWidth,
  right: (anchor, size) => anchor.right - (size.width || 0) > 0,
  bottom: (anchor, size) =>
    anchor.bottom + (size.height || 0) < window.innerHeight,
  center: (anchor, size) => {
    const left =
      anchor.left + (anchor.width || 0) / 2 - (size.width || 0) / 2;
    return left >= 0 && left + (size.width || 0) < window.innerWidth;
  },
};
const applyStrategy: { [x in AlignStrategy]: ApplyStrategyType } = {
  top: (anchor, size) => ({ top: anchor.top - (size.height || 0) }),
  left: (anchor, _size) => ({ left: anchor.left }),
  right: (anchor, size) => ({ left: anchor.right - (size.width || 0) }),
  bottom: (anchor, _size) => ({ top: anchor.bottom }),
  center: (anchor, size) => ({
    left: anchor.left + (anchor.width || 0) / 2 - (size.width || 0) / 2,
  }),
};

export const executeStrategy: ExecutorType = (
  strategy,
  { anchorPosition, popupRect, flip, pessimistic }
) => {
  if (!flip || canApplyStrategy[strategy](anchorPosition, popupRect)) {
    return {
      meta: { flip: false, strategy: strategy },
      position: applyStrategy[strategy](anchorPosition, popupRect),
    };
  }

  const fallback = fallbackStrategy[strategy];
  if (!pessimistic || canApplyStrategy[fallback](anchorPosition, popupRect)) {
    return {
      meta: { flip: true, strategy: fallback },
      position: applyStrategy[fallback](anchorPosition, popupRect),
    };
  }

  return {
    meta: { pessimistic: true },
    position: pessimisticStrategy[strategy],
  };
};
