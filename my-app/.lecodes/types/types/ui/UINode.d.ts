import type { FetchResponse } from "../runtime/fetch";
import type { SvgSourceValue } from "../runtime/misc";
import type { ColorInput } from "../core/color";
import type { Animation } from "../animate/tween/Animation";
import { type TweenMeta } from "../animate/tween/spec";
import { type ThemeRoles, type ThemeScopeKeys } from "./theme";
import { type TreeElement } from "./tree";
export interface UINode {
    readonly type: string;
    /** Author-given semantic name (a stable selector for tests + AI review feedback). */
    name?: string;
    style: Style<this, any>;
    /** Style-class proxy — read/set/toggle/bind the `$`-classes declared in `.style()`. See {@link Classes}. */
    readonly class: Classes<this>;
}
/** A child slot value: a node, or falsy (conditional rendering — falsy entries are skipped). */
export type UINodeChild = UINode | null | undefined | false;
/** A factory child argument: a node (or falsy for conditionals), a string (an anonymous `UIText`
 *  with no style of its own), or an array of them — arrays are flattened one level at the argument
 *  position, so `UIColumn(header, items.map(row), footer)` needs no spread. */
export type UIChildArg = UINodeChild | string | (UINodeChild | string)[];
/** A color: any CSS color string (`"#1c1c1e"`, `"rgba(0,0,0,0.5)"`, `"green"`, `"hsl(210 50% 40%)"`),
 *  a theme reference (`"var(--accent)"`), an opaque `0xRRGGBB` number or `[r, g, b(, a)]` in
 *  0..1; `null` clears. A string is the core's to parse (an unknown one is transparent, as in
 *  CSS); a number or an array that is not a color throws at the write. */
export type Color = ColorInput | null;
/** Style props every element accepts. */
export type BaseStyle = {
    opacity?: number | `${number}`;
    /** A CSS-style list of `translate` / `scale` / `rotate`. A `%` in a translate is a percent of the
     *  element's own box (`translate(-50%, -50%)` centres it on its corner), kept as a percent: it
     *  follows the box through every layout. */
    transform?: string | null;
    /** Pivot of `transform` (CSS `transform-origin` subset): one or two values, each a keyword
     *  (`left`/`center`/`right`, `top`/`center`/`bottom`), a percentage of the box, or a px length
     *  (bare numbers are px). One value sets x, y stays `50%`. Default `"50% 50%"` = the centre. */
    transformOrigin?: string | null;
    /** The element's order among its SIBLINGS — what is drawn on top and what takes a touch first.
     *  A higher one is later (on top); equal ones keep the tree's order; negative goes under. Default
     *  0. It never lifts an element over its parent's siblings: an element's children stay inside
     *  its place in the order. No effect on layout. */
    zIndex?: number;
    backgroundColor?: Color | null;
    bgColor?: Color | null;
    /** Blur radius (logical px) of what lies BEHIND the element, under its own background (CSS
     *  `backdrop-filter: blur()`). 0 = none. iOS has no blur radius: any value draws the system
     *  `.regular` blur (about 24 px, lightly tinted); a platform that cannot blur draws nothing. Ignored where `glass` is drawn.
     *  The same blur in any `colorScheme`: it does not follow it on any platform. */
    backdropBlur?: number;
    /** The system glass material (iOS 26+ Liquid Glass), under the element's own background. Where
     *  it exists, `backgroundColor` becomes the glass tint and `backdropBlur` is ignored; a touch
     *  target's glass is interactive. Everywhere else it draws nothing, and the element's
     *  `backdropBlur` + `backgroundColor` are the fallback it declares itself. Light or dark glass:
     *  `colorScheme`. */
    glass?: "none" | "regular" | "clear";
    /** The light / dark look of what the PLATFORM draws for the element and everything under it
     *  (CSS `color-scheme`): iOS's `glass` and the system tab bar (`UIGlassTabBarNode`), Android's
     *  date and time picker dialogs (`type: "date" | "time"`), a browser's own controls on the web;
     *  `"system"` follows the device's setting. Inherited by the descendants; the app-wide default
     *  is the theme's role (`theme({ colorScheme })`, a subtree's `el.theme({ colorScheme })`, which
     *  also reaches its widgets and pages). Not set (`null` clears) = each platform's own default:
     *  iOS follows the device, Android's dialogs stay light. Nothing the app draws changes, and
     *  neither does `backdropBlur`, on any platform. */
    colorScheme?: "light" | "dark" | "system" | null;
    /** Shadows, CSS `box-shadow`: `"[inset] <x> <y> [blur] [spread] <color>"` (lengths in logical
     *  px — bare numbers, `px`, `em`, `vw`, `calc()`; the color first or last, any `Color` string incl.
     *  `var(--name)`; `inset` first or last), several comma-separated, the first listed on top:
     *  `"0 4px 16px rgba(0,0,0,.25)"`, `"0 1px 2px rgba(0,0,0,.3), 0 8px 24px rgba(0,0,0,.15)"`,
     *  `"inset 0 2px 6px rgba(0,0,0,.25)"`. A drop shadow is drawn outside the box only, following
     *  its `borderRadius` (grown by the spread), under the element's own background, not clipped by
     *  its own `overflow`; an `inset` one inside the box, above its background and below its
     *  children. No effect on layout or taps. `null` / `""` / `"none"` = none; an unreadable string
     *  warns and clears. */
    boxShadow?: string | null;
    overflow?: "visible" | "hidden";
    boxSizing?: "border-box" | "content-box";
};
/** Painted-box props: background, gradient, border, radius. */
export type DrawableStyle = {
    backgroundImage?: FetchResponse | File | SvgSourceValue | string | null;
    bgGradient?: string;
    backgroundGradient?: string;
    bgImage?: FetchResponse | File | SvgSourceValue | string | null;
    /** How the image fills the box. "tile": repeated at its own size from the top-left corner. */
    backgroundSize?: "cover" | "contain" | "fill" | "tile";
    bgSize?: "cover" | "contain" | "fill" | "tile";
    border?: string | number | null;
    borderWidth?: number;
    borderColor?: Color;
    borderLeft?: string | number | null;
    borderLeftWidth?: number;
    borderLeftColor?: Color;
    borderTop?: string | number | null;
    borderTopWidth?: number;
    borderTopColor?: Color;
    borderRight?: string | number | null;
    borderRightWidth?: number;
    borderRightColor?: Color;
    borderBottom?: string | number | null;
    borderBottomWidth?: number;
    borderBottomColor?: Color;
    borderRadius?: UIValue | string;
    borderTopLeftRadius?: UIValue;
    borderTopRightRadius?: UIValue;
    borderBottomLeftRadius?: UIValue;
    borderBottomRightRadius?: UIValue;
    pointerEvents?: "all" | "none";
};
/** Flex-layout props of a container (how it lays out its children). */
export type ContainerStyle = {
    flexDirection?: "row" | "column" | "row-reverse" | "column-reverse";
    justifyContent?: "flex-start" | "center" | "flex-end" | "space-between" | "space-evenly";
    alignItems?: "flex-start" | "center" | "flex-end" | "stretch";
    gap?: UIValue;
    flexWrap?: "nowrap" | "wrap" | "wrap-reverse";
};
/** A dimension: a number (logical px) or a CSS-style unit / function string. */
type UIValue = number | `${number}px` | `${number}vw` | `${number}vh` | `${number}vmin` | `${number}vmax` | `${number}em` | `calc(${string})` | `min(${string})` | `max(${string})` | `${string}%` | `clamp(${string})` | `var(--${string})`;
/** Padding, with `p`/`px`/`pl`… shorthands. `safe-*` insets by the device safe area,
 *  `comfort-*` by the theme's comfort knobs (max of both). */
export type PaddingStyle = {
    paddingLeft?: UIValue | "safe-left" | "comfort-left";
    paddingTop?: UIValue | "safe-top" | "comfort-top";
    paddingRight?: UIValue | "safe-right" | "comfort-right";
    paddingBottom?: UIValue | "safe-bottom" | "comfort-bottom";
    padding?: UIValue | "safe-all" | "comfort-all";
    paddingHorizontal?: UIValue | "comfort-x";
    paddingVertical?: UIValue | "comfort-y";
    pl?: UIValue | "safe-left" | "comfort-left";
    pt?: UIValue | "safe-top" | "comfort-top";
    pr?: UIValue | "safe-right" | "comfort-right";
    pb?: UIValue | "safe-bottom" | "comfort-bottom";
    p?: UIValue | "safe-all" | "comfort-all";
    px?: UIValue | "comfort-x";
    py?: UIValue | "comfort-y";
};
/** Margin, with `m`/`mx`/`ml`… shorthands; `"auto"` centers/pushes like CSS. */
export type MarginStyle = {
    marginLeft?: UIValue | "auto" | "safe-left" | "comfort-left";
    marginTop?: UIValue | "auto" | "safe-top" | "comfort-top";
    marginRight?: UIValue | "auto" | "safe-right" | "comfort-right";
    marginBottom?: UIValue | "auto" | "safe-bottom" | "comfort-bottom";
    margin?: UIValue | "auto" | "safe-all" | "comfort-all";
    marginHorizontal?: UIValue | "auto" | "comfort-x";
    marginVertical?: UIValue | "auto" | "comfort-y";
    ml?: UIValue | "auto" | "safe-left" | "comfort-left";
    mt?: UIValue | "auto" | "safe-top" | "comfort-top";
    mr?: UIValue | "auto" | "safe-right" | "comfort-right";
    mb?: UIValue | "auto" | "safe-bottom" | "comfort-bottom";
    m?: UIValue | "auto" | "safe-all" | "comfort-all";
    mx?: UIValue | "auto" | "comfort-x";
    my?: UIValue | "auto" | "comfort-y";
};
/** Box position (for `position: "absolute"`) and size constraints. */
export type PositionStyle = {
    top?: UIValue | `${number}%` | 'safe-top' | 'comfort-top';
    left?: UIValue | `${number}%` | 'safe-left' | 'comfort-left';
    bottom?: UIValue | `${number}%` | 'safe-bottom' | 'comfort-bottom';
    right?: UIValue | `${number}%` | 'safe-right' | 'comfort-right';
    /** Shorthand for all four edges at one value. A longhand (`top`, `left`, …) overrides it. */
    inset?: UIValue | `${number}%` | "auto";
    width?: UIValue | `${number}%` | "auto";
    height?: UIValue | `${number}%` | "auto";
    maxWidth?: UIValue | `${number}%` | "auto" | "none";
    maxHeight?: UIValue | `${number}%` | "auto" | "none";
    minWidth?: UIValue | `${number}%` | "auto";
    minHeight?: UIValue | `${number}%` | "auto";
};
/** The base style of every element: box + flex-child props. */
export type ElementStyle = PaddingStyle & MarginStyle & BaseStyle & PositionStyle & {
    position?: "absolute" | "relative";
    aspectRatio?: number;
    flex?: number | string;
    flexGrow?: number;
    flexShrink?: number;
    flexBasis?: UIValue | `${number}%` | "auto";
    alignSelf?: "flex-start" | "center" | "flex-end" | "stretch";
    display?: "none" | "flex";
};
/** Typography props. */
export type TextStyle = {
    textAlign?: "start" | "center" | "end" | "left" | "right";
    fontFamily?: string;
    fontSize?: UIValue;
    lineHeight?: UIValue | "normal";
    fontWeight?: number | `${number}` | "normal" | "bold";
    fontStyle?: "normal" | "italic";
    color?: Color;
    textDecoration?: "underline" | "line-through" | "none";
    letterSpacing?: UIValue;
    /** Cap the text at N lines; the box is measured to the clamped height. 0 / omitted = unbounded. */
    lineClamp?: number;
    /** How a clamped line ends. Only meaningful together with `lineClamp`. Default "ellipsis". */
    textOverflow?: "ellipsis" | "clip";
    /**
     * How a paragraph breaks into lines (CSS `text-wrap`; a `\n` stays a hard break in every mode).
     * "wrap" (default) = greedy; "nowrap" = never at a space — the box is measured to the whole line and
     * a line wider than the box it gets is ended per `textOverflow`; "balance" = the lines are made even
     * (the narrowest width that keeps the line count, paragraphs of 2–10 lines); "pretty" = no single
     * word alone on the last line. Inherited.
     */
    textWrap?: "wrap" | "nowrap" | "balance" | "pretty";
};
/** Reactive style input: every primitive-valued prop also accepts a `() => value` binding that
 *  re-applies when a signal it read changes. Nested `$class` blocks stay static — bindings are
 *  extracted at the top level only. */
export type Reactive<T> = {
    [K in keyof T]: NonNullable<T[K]> extends object ? T[K] : T[K] | (() => T[K]);
};
/** The curve of a `$class` block's swap (with a `duration`): a curve name (`outCubic`,
 *  `inOutSine`, `smoothstep` — the default — …), `cubic-bezier(x1,y1,x2,y2)` or `steps(n)`. A
 *  function cannot ride a style block; use `animateTo` for those. */
export type LayerEasing = string;
/** Style states: any `$`-prefixed key in `.style()` declares a state block; `duration`/`delay`/
 *  `easing` animate its swap. User classes (`$checked`, `$selected`, …) are toggled from code via the
 *  `el.class` proxy and INHERIT down the tree (CSS-`.dark`-on-body style): a class set on a node also
 *  activates same-name `$` blocks on all descendants within the same root (sdk/docs/ui/classes.md).
 *
 *  Five classes are reserved — the system toggles them, `el.class` cannot:
 *  - `$hovered` / `$pressed` / `$focused` — the host's hover (mouse only) / press / focus. They
 *    cascade from the node the host toggled and STOP at the nearest interactive descendant (a
 *    button inside a pressed card is not pressed; it has its own scope).
 *  - `$landscape` / `$portrait` — the display orientation, GLOBAL: active on every node at once.
 *
 *  Precedence on the same prop: base < `$landscape`/`$portrait` < user `$classes` (later-declared
 *  beats earlier) < `$hovered` < `$pressed` < `$focused`.
 *
 *  Instantiated with the node's FULL style `T` — a class block accepts everything the node's
 *  `.style()` does. Narrowing it wrongly rejects valid props such as `$active: { color }`; guarded
 *  by tests/ui/types.test.ts. */
export type ClassStyles<T> = {
    [key: `$${string}`]: T & {
        duration?: number;
        delay?: number;
        easing?: LayerEasing;
    };
};
/** Value accepted by a `el.class` write: a boolean sets the class, a `() => boolean` binds it —
 *  the class then tracks the signals the function reads (re-evaluated on change). Reads through
 *  the proxy always return a plain boolean, never the bound function. */
export type ClassValue = boolean | (() => boolean);
/** The `el.class` proxy — the runtime switch for `$`-class blocks declared in `.style()`
 *  (see {@link ClassStyles}). One surface, mirroring `el.style`:
 *
 *  ```ts
 *  el.class.checked                    // read: is it active on THIS element? → boolean
 *  el.class.checked = true             // activate (false deactivates)
 *  el.class.open = !el.class.open      // toggle
 *  el.class.done = () => todo.done.value          // reactive binding (signals)
 *  el.class({ checked: true, done: () => … })     // batch form — returns the element, chainable
 *  ```
 *
 *  Class names are accepted with or without the declaration-site `$` prefix. A write of a reserved
 *  class (`hovered` `pressed` `focused` `landscape` `portrait`) throws — the system toggles those.
 *  `R` is the concrete node type, so the batch form chains like `.style()`.
 *
 *  Typing note: property access is `any` because an index signature can't give reads (`boolean`)
 *  and writes ({@link ClassValue}) different types — the batch form is the fully typed path;
 *  single-key writes are runtime-coerced with `!!`. */
export type Classes<R> = ((classes: Record<string, ClassValue>) => R) & {
    [key: string]: any;
};
/** Members every UI element shares — element interfaces extend this so docs and types live in one
 *  place. `S` is the element's style object; `A` is the subset `animateTo` accepts (defaults to `S`). */
export interface UIElementBase<S extends object, A extends object = S> {
    /** Style: `.style({...})` merges (chainable); `el.style.key = v` writes one prop, a `() => v`
     *  value binds it to signals — see {@link Style}. */
    style: Style<this, S>;
    /** Author-given semantic name — a stable selector for tests and for marking elements in the AI
     *  code-review feedback loop; surfaced in the renderer's serialized output. Set it with `.named()`
     *  (chainable) or assign it. */
    name?: string;
    /** Set the semantic name (chainable). */
    named(name: string): this;
    /** Theme variables for THIS element's subtree (chainable): the same keys as the app-wide
     *  `theme()`, read by everything under the element — and by the kit components there — before
     *  the app's table. `null` takes a key out of the scope. Reaches the element's descendants in
     *  the tree (a pager's pages and a list's items included); a screen pushed over it and a widget
     *  are roots of their own. Re-calling restyles the live subtree. A scope also declares the
     *  insets of its own area (`safe-bottom` …, {@link ThemeScopeKeys}): what `safe-*` / `comfort-*`
     *  mean under it.
     *  ```ts
     *  promo.theme({ accent: "#FF3B30" })            // one card in another accent
     *  sheet.theme({ bg: "#000", text: "#FFF" })     // a dark screen in a light app
     *  content.theme({ "safe-bottom": 72 })          // a 72 px bar floats over the content's bottom
     *  ``` */
    theme(values: ThemeRoles & ThemeScopeKeys & Record<string, string | number | null>): this;
    /** Tween to the target style — meta keys `duration`/`delay`/`loop`/…, see {@link AnimateStyle}. */
    animateTo: AnimateStyle<this, A>;
    /** Tween from the given style to the current one (entrance animations). */
    animateFrom: AnimateStyle<this, A>;
    /** Fires after every layout pass with the parent-relative box. */
    onLayout(onLayout: OnLayoutCallback): this;
    /** Absolute rect in device space, read live (includes scroll); `null` before layout. */
    getBoundingClientRect(): BoundingClientRect | null;
    /** The parent element, or `null` for a root (a screen, a widget, an unmounted subtree's top). */
    readonly parent: UINode | null;
    /** Free this element's subtree now (views, layout, native state). Only for a DETACHED subtree —
     *  remove / hide / close it first; an attached one is left alone. After it the element is dead. */
    destroy(): void;
    /** Style-class proxy — read `el.class.checked`, set `el.class.checked = true`, toggle with
     *  `!el.class.checked`, bind `el.class.done = () => sig.value`, batch/chain `el.class({ … })`.
     *  Classes cascade to descendants. See {@link Classes}. */
    readonly class: Classes<this>;
}
/** {@link UIElementBase} plus the child-management surface every container shares. */
export interface UIContainerBase<S extends object, A extends object = S> extends UIElementBase<S, A> {
    /** Append children. */
    append(...nodes: UINodeChild[]): this;
    /** Insert children at `index`. */
    insert(index: number, ...nodes: UINodeChild[]): this;
    /** Remove (unmount) the given children. */
    remove(...nodes: UINodeChild[]): this;
    /** Replace all children — an array, or a function for reactive children. */
    setContent(nodes: UINodeChild[] | ChildrenFn): this;
    /** The children — a SNAPSHOT read from the runtime; mutate via `append`/`insert`/`remove`/`setContent`. */
    readonly children: UINode[];
}
export type StyleFn<R, T extends object> = ((style: Reactive<T> & ClassStyles<T>) => R);
/** The `el.style` surface: callable — `.style({...})` merges and returns the element for
 *  chaining — and per-key readable/writable (`el.style.opacity = 0.5`; a `() => value` write
 *  installs a reactive binding). Reads answer what the app set. */
export type Style<R, T extends object> = StyleFn<R, T> & T & ClassStyles<T>;
/** Style props of an animate bag: a single value (tween from the current value) or an array of
 *  KEYFRAMES (`opacity: [1, 0.3, 1]`, offsets via `times`). */
export type AnimateProps<T extends object> = {
    [K in keyof T]?: T[K] | T[K][];
};
/** The `animateTo`/`animateFrom` surface: target style props (single values or keyframe arrays) plus
 *  the flat meta keys — `duration` / `delay` / `easing` / `times` / `loop` / `loopMode` / `commit` /
 *  `clock`, see {@link TweenMeta}. Returns the {@link Animation} handle (seek, rate, `finished`). */
export type AnimateStyle<R, T extends object> = ((style: AnimateProps<T> & TweenMeta) => Animation);
export type AppearStyle<R, T> = (arg: {
    from: T;
    duration?: number;
    delay?: number;
}) => R;
export type DisappearStyle<R, T> = (arg: {
    to: T;
    duration?: number;
    delay?: number;
}) => R;
/** `onLayout` payload — the node's box in PARENT-relative coordinates. */
export type OnLayoutCallback = (layout: {
    left: number;
    top: number;
    width: number;
    height: number;
}) => void;
/** Web-DOMRect shape on purpose (getBoundingClientRect priors must hold): all eight fields, with
 *  right/bottom/x/y derived SDK-side — hosts only report [left, top, width, height]. */
export type BoundingClientRect = {
    x: number;
    y: number;
    left: number;
    top: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
};
export declare class Element<T extends string> implements TreeElement {
    readonly type: T;
    private _name?;
    protected _styleProxy: any;
    constructor(type: T, style: any, measure?: boolean);
    get name(): string | undefined;
    set name(value: string | undefined);
    named(name: string): this;
    theme(values: Record<string, string | number | null>): this;
    get style(): any;
    /** Tween to the target style and commit it (unless `commit: false` or looping — a loop is an
     *  effect, not a state change). A prop value may be an array of keyframes; meta keys
     *  `duration`/`delay`/`easing`/`times`/`loop`/… — see {@link AnimateStyle}. Returns the
     *  {@link Animation} handle. */
    animateTo(style: any): Animation;
    /** Tween FROM the given style to the element's current one (entrance animations): the element's
     *  own style is the implicit last keyframe. Never modifies the stored style. */
    animateFrom(style: any): Animation;
    protected _classProxy?: any;
    /** Style-class control — flips the `$`-class blocks declared in `.style()`. One proxy, same
     *  contract as `el.style`:
     *
     *  - `el.class.checked` — read: is the class active on THIS element? → `boolean`
     *  - `el.class.checked = true` / `= false` — activate / deactivate
     *  - `el.class.open = !el.class.open` — toggle
     *  - `el.class.done = () => todo.done.value` — reactive: the class tracks the signals the
     *    function reads; a later write to the same class (plain or function) replaces the binding
     *  - `el.class({ checked: true, done: () => … })` — batch form, returns the element (chainable)
     *
     *  Names are accepted with or without the leading `$`. A class set on an element CASCADES: it is
     *  also active on every descendant (their same-name `$` blocks light up), until the subtree's
     *  root — hosted screens/widgets don't inherit. Reads reflect only this element's own classes;
     *  there is no opt-out below an active ancestor. `Object.keys(el.class)` lists the active names.
     *  The reserved classes (`$hovered` `$pressed` `$focused` `$landscape` `$portrait`) are the
     *  system's: writing one throws. */
    get class(): any;
    protected ll?: OnLayoutCallback[];
    /** Observe layout: fires after every host layout pass with the parent-relative box. */
    onLayout(onLayout: OnLayoutCallback): this;
    /** Absolute rect in device space — the space `UIWidget` positions in and touch events report
     *  `clientX`/`clientY` in — including scroll offsets, read live at call time (unlike `onLayout`,
     *  whose coordinates are parent-relative and go stale when an ancestor scrolls). `null` before
     *  the element is laid out and on hosts without the read. Anchor popovers position-once
     *  at open; don't poll per frame. */
    getBoundingClientRect(): BoundingClientRect | null;
    /** The parent element, or `null`. Resolves while the parent is itself attached (mounted under a
     *  presented / router-held screen, a shown widget, a pager page …); a loose subtree's root is
     *  held only by its handle and is not findable from its children. */
    get parent(): any;
    destroy(): void;
}
/** Reactive children: re-runs when a signal it read changes; the result is reconciled against
 *  the mounted children (kept nodes stay mounted, state intact). */
export type ChildrenFn = () => UINodeChild[];
/**
 * Compiler-emitted memoized map for reactive children. The chisel `reactiveUi` pass rewrites
 * `list.map(fn)` inside a children binding to `__uiMap(list, fn, "<file>:<offset>")`, so unchanged
 * items keep their element identity across re-runs (the reconciler then leaves them mounted).
 * Cache: per (binding owner, call-site slot), keyed by item reference; duplicate items consume
 * cached nodes in order. Outside a children binding, for non-array inputs, or for non-element
 * results it behaves exactly like Array.prototype.map — a wrong rewrite can't change behavior.
 */
export declare function __uiMap(list: any, render: (item: any, index: number) => any, slot: string): any[];
/** A widget slot of `widgets(...)` takes a widget (falsy = conditional, skipped silently);
 *  anything else is reported and skipped. */
export declare const acceptWidget: (owner: {
    type: string;
}, node: any) => boolean;
export declare class ContainerElement<T extends string> extends Element<T> {
    constructor(type: T, style: any, children: any[] | ChildrenFn);
    /** The children — a snapshot read from the runtime (falsy entries were never mounted). */
    get children(): any[];
    _rebuilds: number;
    /** Append children (falsy entries are skipped, a string is an anonymous text). */
    append(...nodes: UINodeChild[]): this;
    /** Insert children at `index`. */
    insert(index: number, ...nodes: UINodeChild[]): this;
    /** Remove (unmount) the given children. The removed subtrees stay valid (re-appendable) as long
     *  as you hold them; dropped ones are freed. */
    remove(...nodesToDelete: UINodeChild[]): this;
    /** Replace all children — a plain array, or a function for reactive children. */
    setContent(children: UINodeChild[] | ChildrenFn): this;
}
export {};
