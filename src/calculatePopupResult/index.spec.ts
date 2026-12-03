import { calculatePopupResult } from './index';
import { executeStrategy } from './executeStrategy';
import {
  getAlignFromStrategies,
  mergeStrategiesResults,
} from './mergeStrategiesResults';
import { getStrategies } from './strategies';
import type { AlignStrategy, StrategyTypeParams } from '../types';

const defaultParams: StrategyTypeParams = {
  flip: false,
  pessimistic: false,
  popupRect: { height: 20, width: 30 },
  anchorPosition: {
    height: 100,
    width: 80,
    top: 100,
    left: 100,
    right: 180,
    bottom: 200,
    marginTop: 0,
    marginBottom: 0,
    marginLeft: 0,
    marginRight: 0,
    isVisible: true,
    isOutOfBounds: false,
  },
};

type ParamsOverrides = Omit<
  Partial<StrategyTypeParams>,
  'anchorPosition' | 'popupRect'
> & {
  anchorPosition?: Partial<StrategyTypeParams['anchorPosition']>;
  popupRect?: Partial<StrategyTypeParams['popupRect']>;
};

const createParams = (overrides: ParamsOverrides = {}): StrategyTypeParams => ({
  ...defaultParams,
  ...overrides,
  popupRect: { ...defaultParams.popupRect, ...overrides.popupRect },
  anchorPosition: {
    ...defaultParams.anchorPosition,
    ...overrides.anchorPosition,
  },
});

describe('calculatePopupResult', () => {
  it('returns a visible popup with its selected position and metadata', () => {
    expect(calculatePopupResult('bottomleft', true, createParams())).toEqual({
      style: {
        opacity: 1,
        position: 'fixed',
        top: 200,
        left: 100,
      },
      meta: {
        strategies: ['bottom', 'left'],
        flip: false,
        align: 'bottomleft',
        pessimistic: false,
        anchorWidth: 80,
      },
    });
  });

  it('returns a popup centered horizontally against the anchor', () => {
    expect(
      calculatePopupResult(
        'bottomcenter',
        true,
        createParams({ flip: false })
      )
    ).toEqual({
      style: {
        opacity: 1,
        position: 'fixed',
        top: 200,
        left: 125,
      },
      meta: {
        strategies: ['bottom', 'center'],
        flip: false,
        align: 'bottomcenter',
        pessimistic: false,
        anchorWidth: 80,
      },
    });
  });

  it.each([
    ['not visible', { isVisible: false, isOutOfBounds: false }, true],
    [
      'out of bounds and tracked',
      { isVisible: true, isOutOfBounds: true },
      true,
    ],
    [
      'out of bounds but not tracked',
      { isVisible: true, isOutOfBounds: true },
      false,
    ],
  ])('handles an anchor that is %s', (_condition, anchor, trackOutOfBounds) => {
    const result = calculatePopupResult(
      'bottomleft',
      trackOutOfBounds,
      createParams({ anchorPosition: anchor })
    );

    if (_condition === 'out of bounds but not tracked') {
      expect(result.style.display).toBeUndefined();
      expect(result.style.opacity).toBe(1);
    } else {
      expect(result).toEqual({ style: { display: 'none', position: 'fixed' } });
    }
  });

  it('shows a pessimistic position when the anchor is not visible', () => {
    const result = calculatePopupResult(
      'bottomleft',
      true,
      createParams({
        flip: true,
        pessimistic: true,
        anchorPosition: { isVisible: false },
        popupRect: { height: 1000, width: 2000 },
      })
    );

    expect(result.style).toEqual({
      opacity: 1,
      position: 'fixed',
      top: 0,
      left: 0,
    });
    expect(result.meta?.pessimistic).toBe(true);
  });

  it.each([[{ height: null, width: 30 }], [{ height: 20, width: null }]])(
    'hides an unmeasured popup',
    popupRect => {
      expect(
        calculatePopupResult('bottomleft', true, createParams({ popupRect }))
      ).toEqual({ style: { opacity: 0, position: 'fixed' } });
    }
  );

  it('sets anchorWidth to undefined when the anchor width is unavailable', () => {
    const result = calculatePopupResult(
      'bottomleft',
      true,
      createParams({ anchorPosition: { width: null } })
    );

    expect(result.meta?.anchorWidth).toBeUndefined();
  });
});

describe('getStrategies', () => {
  it.each([
    ['topleft', ['top', 'left']],
    ['topcenter', ['top', 'center']],
    ['topright', ['top', 'right']],
    ['bottomleft', ['bottom', 'left']],
    ['bottomcenter', ['bottom', 'center']],
    ['bottomright', ['bottom', 'right']],
    ['unknown', ['bottom', 'left']],
  ])('selects strategies for %s alignment', (align, expected) => {
    expect(
      getStrategies(align as Parameters<typeof getStrategies>[0])
    ).toHaveLength(2);
    const [first, second] = getStrategies(
      align as Parameters<typeof getStrategies>[0]
    );
    expect([
      first(createParams()).meta?.strategy,
      second(createParams()).meta?.strategy,
    ]).toEqual(expected);
  });
});

describe('getAlignFromStrategies', () => {
  it.each([
    [['top', 'left'], 'topleft'],
    [['top', 'center'], 'topcenter'],
    [['top', 'right'], 'topright'],
    [['bottom', 'left'], 'bottomleft'],
    [['bottom', 'center'], 'bottomcenter'],
    [['bottom', 'right'], 'bottomright'],
  ])('converts %s strategies into an alignment', (strategies, align) => {
    expect(getAlignFromStrategies(strategies as AlignStrategy[])).toBe(align);
  });
});

describe('mergeStrategiesResults', () => {
  it('merges strategy positions and metadata', () => {
    expect(
      mergeStrategiesResults([
        {
          position: { top: 10 },
          meta: { strategy: 'top', flip: true },
        },
        {
          position: { left: 20 },
          meta: { strategy: 'right', pessimistic: true },
        },
        { position: { bottom: 30 } },
      ])
    ).toEqual({
      position: { top: 10, left: 20, bottom: 30 },
      meta: {
        strategies: ['top', 'right'],
        flip: true,
        align: 'topright',
        pessimistic: true,
      },
    });
  });
});

describe('executeStrategy', () => {
  it.each([
    ['top', { top: 80 }],
    ['left', { left: 100 }],
    ['right', { left: 150 }],
    ['bottom', { top: 200 }],
  ])('applies the %s strategy without flipping', (strategy, position) => {
    expect(
      executeStrategy(strategy as AlignStrategy, createParams({ flip: false }))
        .position
    ).toEqual(position);
  });

  it.each([
    ['top', { top: 100 }],
    ['left', { left: 100 }],
    ['right', { left: 180 }],
    ['bottom', { top: 200 }],
  ])(
    'handles a zero-sized popup with the %s strategy',
    (strategy, position) => {
      expect(
        executeStrategy(
          strategy as AlignStrategy,
          createParams({
            flip: true,
            popupRect: { height: 0, width: 0 },
          })
        ).position
      ).toEqual(position);
    }
  );

  it.each([
    ['top', { top: 80 }],
    ['left', { left: 100 }],
    ['right', { left: 150 }],
    ['bottom', { top: 200 }],
  ])('keeps the %s strategy when it fits', (strategy, position) => {
    expect(
      executeStrategy(strategy as AlignStrategy, createParams({ flip: true }))
        .position
    ).toEqual(position);
  });

  it('centers the popup against the anchor', () => {
    expect(
      executeStrategy('center', createParams({ flip: false })).position
    ).toEqual({ left: 125 });
  });

  it('keeps the centered position when it fits and flipping is enabled', () => {
    expect(
      executeStrategy('center', createParams({ flip: true }))
    ).toEqual({
      meta: { flip: false, strategy: 'center' },
      position: { left: 125 },
    });
  });

  it('falls back from center to left when the centered position does not fit', () => {
    expect(
      executeStrategy(
        'center',
        createParams({
          flip: true,
          anchorPosition: { left: 0, width: 20 },
          popupRect: { width: 100 },
        })
      )
    ).toEqual({
      meta: { flip: true, strategy: 'left' },
      position: { left: 0 },
    });
  });

  it('falls back from center to right when the left alignment does not fit', () => {
    const left = window.innerWidth - 20;

    expect(
      executeStrategy(
        'center',
        createParams({
          flip: true,
          anchorPosition: { left, right: left + 20, width: 20 },
          popupRect: { width: 100 },
        })
      )
    ).toEqual({
      meta: { flip: true, strategy: 'right' },
      position: { left: window.innerWidth - 100 },
    });
  });

  it('uses the first fallback when neither center fallback fits and pessimistic mode is off', () => {
    const width = window.innerWidth + 100;

    expect(
      executeStrategy(
        'center',
        createParams({
          flip: true,
          anchorPosition: { left: 0, right: 20, width: 20 },
          popupRect: { width },
        })
      )
    ).toEqual({
      meta: { flip: true, strategy: 'left' },
      position: { left: 0 },
    });
  });

  it('uses a pessimistic position when neither center fallback fits', () => {
    const width = window.innerWidth + 100;

    expect(
      executeStrategy(
        'center',
        createParams({
          flip: true,
          pessimistic: true,
          anchorPosition: { left: 0, right: 20, width: 20 },
          popupRect: { width },
        })
      )
    ).toEqual({
      meta: { pessimistic: true },
      position: { left: 0 },
    });
  });

  it.each([
    ['top', 'bottom', { top: 100 }],
    ['left', 'right', { left: 990 }],
    ['right', 'left', { left: 5 }],
    ['bottom', 'top', { top: 680 }],
  ])(
    'flips %s to %s when the original placement does not fit',
    (strategy, fallback, position) => {
      const anchorPosition: Partial<StrategyTypeParams['anchorPosition']> = {
        top: 10,
        left: 100,
        right: 180,
        bottom: 100,
      };
      if (strategy === 'left') {
        anchorPosition.left = 1000;
        anchorPosition.right = 1020;
      } else if (strategy === 'right') {
        anchorPosition.left = 5;
        anchorPosition.right = 10;
      } else if (strategy === 'bottom') {
        anchorPosition.top = 700;
        anchorPosition.bottom = 750;
      }

      const result = executeStrategy(
        strategy as AlignStrategy,
        createParams({
          flip: true,
          pessimistic: true,
          anchorPosition,
        })
      );

      expect(result.position).toEqual(position);
      expect(result.meta).toEqual({ flip: true, strategy: fallback });
    }
  );

  it('uses a pessimistic position when neither placement fits', () => {
    expect(
      executeStrategy(
        'top',
        createParams({
          flip: true,
          pessimistic: true,
          anchorPosition: { top: 0, bottom: 750 },
        })
      )
    ).toEqual({
      meta: { pessimistic: true },
      position: { top: 0 },
    });
  });
});
