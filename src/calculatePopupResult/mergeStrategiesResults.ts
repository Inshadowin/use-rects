import type { AlignType, AlignStrategy } from '../types';
import type { StrategyResultType, MergedStrategyResultType } from '../types';

type MergeResultsType = (
  strategiesResults: StrategyResultType[]
) => MergedStrategyResultType;

export const getAlignFromStrategies = (
  strategies: Array<AlignStrategy>
): AlignType => {
  const vertical = strategies.includes('top') ? 'top' : 'bottom';
  const horizontal = strategies.includes('right')
    ? 'right'
    : strategies.includes('center')
      ? 'center'
      : 'left';

  return `${vertical}${horizontal}`;
};

export const mergeStrategiesResults: MergeResultsType = results => {
  const strategies = results
    .map(result => result.meta?.strategy)
    .filter(Boolean) as AlignStrategy[];

  return {
    position: results.reduce((acc, curr) => ({ ...acc, ...curr.position }), {}),

    meta: {
      strategies,
      flip: results.some(r => r.meta?.flip),
      align: getAlignFromStrategies(strategies),
      pessimistic: results.some(r => r.meta?.pessimistic),
    },
  };
};
