export declare const SPEC_VERSION = 1;
export declare const LineJoin: {
    readonly MITER: 0;
    readonly ROUND: 1;
    readonly BEVEL: 2;
};
export type LineJoin = (typeof LineJoin)[keyof typeof LineJoin];
export declare const LineJoinName: readonly string[];
export declare const LineCap: {
    readonly BUTT: 0;
    readonly ROUND: 1;
    readonly SQUARE: 2;
};
export type LineCap = (typeof LineCap)[keyof typeof LineCap];
export declare const LineCapName: readonly string[];
export declare const TextAlign: {
    readonly LEFT: 0;
    readonly CENTER: 1;
    readonly RIGHT: 2;
    readonly START: 3;
    readonly END: 4;
};
export type TextAlign = (typeof TextAlign)[keyof typeof TextAlign];
export declare const TextAlignName: readonly string[];
export declare const TextBaseline: {
    readonly ALPHABETIC: 0;
    readonly TOP: 1;
    readonly MIDDLE: 2;
    readonly BOTTOM: 3;
    readonly HANGING: 4;
    readonly IDEOGRAPHIC: 5;
};
export type TextBaseline = (typeof TextBaseline)[keyof typeof TextBaseline];
export declare const TextBaselineName: readonly string[];
export declare const FillRule: {
    readonly NONZERO: 0;
    readonly EVENODD: 1;
};
export type FillRule = (typeof FillRule)[keyof typeof FillRule];
export declare const FillRuleName: readonly string[];
export declare const Spread: {
    readonly PAD: 0;
    readonly REFLECT: 1;
    readonly REPEAT: 2;
};
export type Spread = (typeof Spread)[keyof typeof Spread];
export declare const SpreadName: readonly string[];
export declare const Gradient: {
    readonly LINEAR: 0;
    readonly RADIAL: 1;
};
export type Gradient = (typeof Gradient)[keyof typeof Gradient];
export declare const GradientName: readonly string[];
export declare const Paint: {
    readonly COLOR: 0;
    readonly LINEAR: 1;
    readonly RADIAL: 2;
};
export type Paint = (typeof Paint)[keyof typeof Paint];
export declare const PaintName: readonly string[];
export declare const PathVerb: {
    readonly MOVE: 0;
    readonly LINE: 1;
    readonly QUAD: 2;
    readonly CUBIC: 3;
    readonly CLOSE: 4;
};
export type PathVerb = (typeof PathVerb)[keyof typeof PathVerb];
export declare const PathVerbName: readonly string[];
export declare const ImageFormat: {
    readonly PNG: 0;
    readonly JPEG: 1;
};
export type ImageFormat = (typeof ImageFormat)[keyof typeof ImageFormat];
export declare const ImageFormatName: readonly string[];
/** The opcode stream: op id → the word after it. */
export declare const OP: {
    readonly SAVE: 0;
    readonly RESTORE: 1;
    readonly TRANSLATE: 2;
    readonly SCALE: 3;
    readonly ROTATE: 4;
    readonly TRANSFORM: 5;
    readonly SET_TRANSFORM: 6;
    readonly RESET_TRANSFORM: 7;
    readonly GLOBAL_ALPHA: 8;
    readonly FILL_STYLE: 9;
    readonly STROKE_STYLE: 10;
    readonly FILL_GRADIENT: 11;
    readonly STROKE_GRADIENT: 12;
    readonly LINE_WIDTH: 13;
    readonly LINE_JOIN: 14;
    readonly LINE_CAP: 15;
    readonly MITER_LIMIT: 16;
    readonly LINE_DASH: 17;
    readonly LINE_DASH_OFFSET: 18;
    readonly FONT: 19;
    readonly TEXT_ALIGN: 20;
    readonly TEXT_BASELINE: 21;
    readonly LETTER_SPACING: 22;
    readonly PATH_BEGIN: 23;
    readonly PATH_CLOSE: 24;
    readonly MOVE_TO: 25;
    readonly LINE_TO: 26;
    readonly QUADRATIC_TO: 27;
    readonly BEZIER_TO: 28;
    readonly ARC: 29;
    readonly ARC_TO: 30;
    readonly ELLIPSE: 31;
    readonly RECT: 32;
    readonly ROUND_RECT: 33;
    readonly FILL: 34;
    readonly STROKE: 35;
    readonly CLIP: 36;
    readonly FILL_RECT: 37;
    readonly STROKE_RECT: 38;
    readonly CLEAR_RECT: 39;
    readonly FILL_TEXT: 40;
    readonly STROKE_TEXT: 41;
    readonly DRAW_IMAGE: 42;
};
export type OP = (typeof OP)[keyof typeof OP];
/** Operand layout per op: `args` is one letter per fixed word (f float, i int, r string ref);
 *  `repeat` is the group that follows the trailing count. */
export declare const OP_ARGS: Record<number, {
    args: string;
    repeat: string;
}>;
export declare const OP_NAME: readonly string[];
/** The draw list: command id → the word after it. */
export declare const DRAW: {
    readonly SET_TRANSFORM: 0;
    readonly SAVE: 1;
    readonly RESTORE: 2;
    readonly CLIP: 3;
    readonly FILL_PATH: 4;
    readonly STROKE_PATH: 5;
    readonly FILL_TEXT: 6;
    readonly STROKE_TEXT: 7;
    readonly DRAW_IMAGE: 8;
    readonly CLEAR_RECT: 9;
};
export type DRAW = (typeof DRAW)[keyof typeof DRAW];
export declare const DRAW_NAME: readonly string[];
