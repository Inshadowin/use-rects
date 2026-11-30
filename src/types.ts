export type Params = {
  delay?: number;
  enable?: boolean;
  trackVisible?: boolean;
  trackMutations?: boolean;
  trackOutOfBounds?: boolean;
};

export type SizeType = { height: number | null; width: number | null };
export type ResultPositionType = {
  top?: number;
  bottom?: number;

  left?: number;
  right?: number;
};
export type FixedPositionType = {
  marginTop: number;
  marginBottom: number;

  marginLeft: number;
  marginRight: number;
};
export type VisibilityType = { isVisible: boolean; isOutOfBounds: boolean };
export type ElementPositionType = SizeType &
  Required<ResultPositionType> &
  FixedPositionType &
  VisibilityType;

type HorizontalStrategy = 'left' | 'right' | 'center';
type VerticalStrategy = 'top' | 'bottom';

export type AlignStrategy = HorizontalStrategy | VerticalStrategy;
export type AlignType = `${VerticalStrategy}${HorizontalStrategy}`;

export type PopupStyle = ResultPositionType & {
  opacity?: 1 | 0;
  position?: 'fixed';
  display?: 'none' | undefined;
};

export type CalculatePopupResult = {
  style: PopupStyle;
  meta?: { pessimistic?: boolean; flip?: boolean; anchorWidth?: number };
};

export type StrategyResultType = {
  position: ResultPositionType;
  meta?: { pessimistic?: boolean; flip?: boolean; strategy?: AlignStrategy };
};

export type MergedStrategyResultType = {
  position: ResultPositionType;
  meta?: {
    pessimistic?: boolean;
    flip?: boolean;
    align?: AlignType;
    strategies?: AlignStrategy[];
  };
};

export type UsePopupPositionParams = Params & {
  align?: AlignType;
  flip?: boolean;
  pessimistic?: boolean;
};

export type StrategyTypeParams = {
  flip: boolean;
  popupRect: SizeType;
  pessimistic: boolean;
  anchorPosition: ElementPositionType;
};

export type StrategyType = (params: StrategyTypeParams) => StrategyResultType;
