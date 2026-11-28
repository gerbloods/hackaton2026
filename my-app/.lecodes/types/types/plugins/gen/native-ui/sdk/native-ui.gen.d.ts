import { HostNodeElement, type Color, type ElementStyle, type Listener } from "../../../../plugin";
import type { TabBarEvents, TabBarProps, TabItem } from "../contract";
/** What the halves register under: the node's kind. */
export declare const NAME = "tabbar";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** The node's styles: its box's, and the ones its host reads (the contract's `styles`). */
export type GlassTabBarNodeStyle = ElementStyle & {
    tintColor?: Color;
    color?: Color;
};
/** The platform's tab bar. Its box is laid out like any node's; its height is the bar's own (the
 *  host measures it); the system draws its glass, so `backgroundColor` and the backdrop are not
 *  painted. Colors: `tintColor` = the selected tab, `color` = the others. */
export declare class GlassTabBarNode extends HostNodeElement<GlassTabBarNodeStyle> {
    /** What the halves register under: the node's kind. */
    static readonly NAME = "tabbar";
    /** The contract's version. */
    static readonly VERSION = 1;
    /** The host answers the node's size: the node is created with the measure flag. */
    static readonly measure = true;
    /** Whether this host registered the node "tabbar". Read at run time, on every access. */
    static get supported(): boolean;
    /** What the app set last, prop by prop: what a getter answers (nothing is read from the host). */
    private readonly _values;
    /** The props are set in the contract's order: one that names others (a selection among
     *  items) is declared after them. */
    constructor(props?: Partial<TabBarProps>);
    /** The tabs, in order. */
    get items(): TabItem[] | undefined;
    set items(value: TabItem[]);
    /** The id of the selected tab. Writing it reports nothing. */
    get selected(): string | undefined;
    set selected(value: string);
    /** The user tapped another tab than the selected one: its id and index. */
    onSelect(callback: Listener<TabBarEvents, "select">): this;
}
