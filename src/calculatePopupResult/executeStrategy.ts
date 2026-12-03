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

type ExecutionResultType = {
  result: StrategyResultType;
  success: boolean;
};
type TryExecuteStrategyType = (
  strategy: AlignStrategy,
  params: StrategyTypeParams
) => ExecutionResultType;

const pessimisticStrategy: { [x in AlignStrategy]: ResultPositionType } = {
  left: { left: 0 },
  right: { left: 0 },
  top: { top: 0 },
  bottom: { top: 0 },
  center: { left: 0 },
};
const fallbackStrategy: {
  [x in AlignStrategy]: AlignStrategy | AlignStrategy[];
} = {
  bottom: 'top',
  top: 'bottom',
  left: 'right',
  right: 'left',
  center: ['left', 'right'],
};
const canApplyStrategy: { [x in AlignStrategy]: CanApplyStrategyType } = {
  top: (anchor, size) => anchor.top - (size.height || 0) > 0,
  left: (anchor, size) => anchor.left + (size.width || 0) < window.innerWidth,
  right: (anchor, size) => anchor.right - (size.width || 0) > 0,
  bottom: (anchor, size) =>
    anchor.bottom + (size.height || 0) < window.innerHeight,
  center: (anchor, size) => {
    const left = anchor.left + (anchor.width || 0) / 2 - (size.width || 0) / 2;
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

const tryExecuteStrategy: TryExecuteStrategyType = (
  strategy,
  { anchorPosition, popupRect, flip }
) => {
  return {
    success: canApplyStrategy[strategy](anchorPosition, popupRect),
    result: {
      meta: { flip, strategy: strategy },
      position: applyStrategy[strategy](anchorPosition, popupRect),
    },
  };
};

const tryExecuteStrategies = (
  strategies: AlignStrategy[],
  params: StrategyTypeParams
) => {
  const results: ExecutionResultType[] = [];

  for (const strategy of strategies) {
    const execution = tryExecuteStrategy(strategy, params);
    results.push(execution);

    if (execution.success) return execution;
  }

  return results[0];
};

export const executeStrategy: ExecutorType = (strategy, params) => {
  const { flip, pessimistic } = params;

  const nonFlipParams = { ...params, flip: false };
  const strategyExecution = tryExecuteStrategy(strategy, nonFlipParams);
  if (strategyExecution.success || !flip) return strategyExecution.result;

  const fallback = fallbackStrategy[strategy];
  const fallbacks = Array.isArray(fallback) ? fallback : [fallback];
  const fallbackParams = { ...params, flip: true };
  const fallbackResult = tryExecuteStrategies(fallbacks, fallbackParams);
  if (fallbackResult.success || !pessimistic) return fallbackResult.result;

  return {
    meta: { pessimistic: true },
    position: pessimisticStrategy[strategy],
  };
};
