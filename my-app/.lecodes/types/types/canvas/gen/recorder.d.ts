export type FillRuleName = "nonzero" | "evenodd";
export type LineJoinName = "miter" | "round" | "bevel";
export type LineCapName = "butt" | "round" | "square";
export type TextAlignName = "left" | "center" | "right" | "start" | "end";
export type TextBaselineName = "alphabetic" | "top" | "middle" | "bottom" | "hanging" | "ideographic";
/** A gradient built by createLinearGradient / createRadialGradient; assign it to fillStyle / strokeStyle. */
export declare class Gradient {
    readonly stops: {
        offset: number;
        color: string;
    }[];
    readonly kind: number;
    readonly coords: [number, number, number, number, number, number];
    addColorStop(offset: number, color: string): this;
}
/** The recorded stream: the f32 words and the string table the core reads. */
export interface Stream {
    cmd: Float32Array;
    refs: string[];
}
/** A surface with its device size, for the short drawImage forms. */
export interface ImageRef {
    surface: number;
    width: number;
    height: number;
}
export declare class Recorder {
    private cmd;
    private refs;
    private refIndex;
    private _globalAlpha;
    private _fillStyle;
    private _strokeStyle;
    private _lineWidth;
    private _lineJoin;
    private _lineCap;
    private _miterLimit;
    private _lineDash;
    private _lineDashOffset;
    private _font;
    private _textAlign;
    private _textBaseline;
    private _letterSpacing;
    private _saved;
    /** The words recorded so far (a copy) + the string table. */
    stream(): Stream;
    /** Plain arrays, for a JSON file (the golden tests' input). */
    toJSON(): {
        cmd: number[];
        refs: string[];
    };
    /** The number of words recorded. */
    get length(): number;
    /** Discard the recording; the shadowed state is reset too (a fresh replay starts from defaults). */
    reset(): this;
    private ref;
    private push;
    save(): this;
    restore(): this;
    translate(x: number, y: number): this;
    scale(sx: number, sy: number): this;
    rotate(rad: number): this;
    transform(a: number, b: number, c: number, d: number, e: number, f: number): this;
    setTransform(a: number, b: number, c: number, d: number, e: number, f: number): this;
    resetTransform(): this;
    get globalAlpha(): number;
    set globalAlpha(a: number);
    get fillStyle(): string | Gradient;
    set fillStyle(v: string | Gradient);
    get strokeStyle(): string | Gradient;
    set strokeStyle(v: string | Gradient);
    private style;
    createLinearGradient(x0: number, y0: number, x1: number, y1: number): Gradient;
    createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number): Gradient;
    get lineWidth(): number;
    set lineWidth(w: number);
    get lineJoin(): LineJoinName;
    set lineJoin(j: LineJoinName);
    get lineCap(): LineCapName;
    set lineCap(c: LineCapName);
    get miterLimit(): number;
    set miterLimit(m: number);
    setLineDash(segments: number[]): this;
    getLineDash(): number[];
    get lineDashOffset(): number;
    set lineDashOffset(o: number);
    get font(): string;
    set font(f: string);
    get textAlign(): TextAlignName;
    set textAlign(a: TextAlignName);
    get textBaseline(): TextBaselineName;
    set textBaseline(b: TextBaselineName);
    get letterSpacing(): number;
    set letterSpacing(px: number);
    beginPath(): this;
    closePath(): this;
    moveTo(x: number, y: number): this;
    lineTo(x: number, y: number): this;
    quadraticCurveTo(cx: number, cy: number, x: number, y: number): this;
    bezierCurveTo(c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number): this;
    arc(x: number, y: number, r: number, a0: number, a1: number, ccw?: boolean): this;
    arcTo(x1: number, y1: number, x2: number, y2: number, r: number): this;
    ellipse(x: number, y: number, rx: number, ry: number, rotation: number, a0: number, a1: number, ccw?: boolean): this;
    rect(x: number, y: number, w: number, h: number): this;
    roundRect(x: number, y: number, w: number, h: number, r: number): this;
    fill(rule?: FillRuleName): this;
    stroke(): this;
    clip(rule?: FillRuleName): this;
    fillRect(x: number, y: number, w: number, h: number): this;
    strokeRect(x: number, y: number, w: number, h: number): this;
    clearRect(x: number, y: number, w: number, h: number): this;
    fillText(text: string, x: number, y: number, maxWidth?: number): this;
    strokeText(text: string, x: number, y: number, maxWidth?: number): this;
    /** Blit a surface. Three browser-style forms; the source rect is in the surface's device px. */
    drawImage(img: ImageRef, dx: number, dy: number): this;
    drawImage(img: ImageRef, dx: number, dy: number, dw: number, dh: number): this;
    drawImage(img: ImageRef, sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number): this;
}
