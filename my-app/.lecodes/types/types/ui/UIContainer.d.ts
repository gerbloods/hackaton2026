import { type ChildrenFn, type ContainerStyle, type DrawableStyle, type ElementStyle, type TextStyle, type UIChildArg, type UIContainerBase, type UINodeChild } from "./UINode";
/** A container's style: its box and layout, plus the text props (`color`, `fontSize`, `textWrap` …)
 *  the texts inside inherit from it. */
export type UIContainerStyle = ElementStyle & DrawableStyle & ContainerStyle & TextStyle;
/** A vertical flex container — children stack top to bottom. */
export interface UIColumn extends UIContainerBase<UIContainerStyle> {
    readonly type: "column";
}
export declare const __UIRow: (children: UINodeChild[] | ChildrenFn) => UIRow;
export declare const __UIBox: (children: UINodeChild[] | ChildrenFn) => UIBox;
/** Create a vertical flex container. Children are variadic — arrays flatten one level, falsy
 *  entries are skipped; a lone function makes the children reactive. */
export declare function UIColumn(...children: UIChildArg[]): UIColumn;
export declare function UIColumn(children: UINodeChild[] | ChildrenFn): UIColumn;
/** A horizontal flex container — children flow left to right. */
export interface UIRow extends UIContainerBase<UIContainerStyle> {
    readonly type: "row";
}
/** Create a horizontal flex container (same argument forms as `UIColumn`). */
export declare function UIRow(...children: UIChildArg[]): UIRow;
export declare function UIRow(children: UINodeChild[] | ChildrenFn): UIRow;
/** A centering container — `justifyContent`/`alignItems` default to center. */
export interface UIBox extends UIContainerBase<UIContainerStyle> {
    readonly type: "box";
}
/** Create a centering container — children are centered on both axes by default (icon badges,
 *  avatars, empty states). Same argument forms as `UIColumn`. */
export declare function UIBox(...children: UIChildArg[]): UIBox;
export declare function UIBox(children: UINodeChild[] | ChildrenFn): UIBox;
