import { type HostNodeElement, type ImageSource } from "../../../../plugin";
import { type GlassTabBarNodeStyle } from "./native-ui.gen";
/** One tab: its label and an optional icon (`assetIcon("lucide:…")`, an image URL / asset). */
export interface UIGlassTab {
    label: string;
    icon?: ImageSource;
}
export type UIGlassTabBarNodeStyle = GlassTabBarNodeStyle;
/**
 * The platform's own tab bar as a node. Keys are tab ids, in tab order:
 *
 * ```ts
 * const bar = UIGlassTabBarNode({
 *   home:    { label: "Home",    icon: assetIcon("lucide:house") },
 *   profile: { label: "Profile", icon: assetIcon("lucide:user") },
 * }).style({ position: "absolute", left: 16, right: 16, bottom: 24 })
 *   .onSelect((id, index) => pager.select(index))
 * ```
 *
 * Only the bar: placing it, the content inset under it (read its box: `onLayout`) and what a tab
 * shows are the app's. Branch on `UIGlassTabBarNode.supported`: where it is `false` (everywhere but
 * iOS 26+ today) the node is an empty box — draw your own bar there. The box takes the layout keys;
 * its height is the bar's own (the host measures it), its width the box's. The system draws its glass,
 * so `backgroundColor` and the backdrop are not painted on it. Colors: `tintColor` (the selected tab;
 * default the theme's `accent`) and `color` (the others; default `textMuted`).
 */
export interface UIGlassTabBarNode extends HostNodeElement<GlassTabBarNodeStyle> {
    /** The selected tab id — the first key until a tap or `select()`. */
    readonly selected: string;
    /** Select a tab from code: the bar follows, `onSelect` does not fire. An unknown id warns. */
    select(id: string): this;
    /** Fires when the user taps another tab: its id and index. */
    onSelect(callback: (id: string, index: number) => void): this;
    /** A tab's badge: a number / a string = the text badge, `true` = a dot; `false` / `null` / `0` /
     *  `""` clears. An unknown id warns. */
    badge(id: string, value: number | string | boolean | null): this;
}
/**
 * Create the system tab bar — see {@link UIGlassTabBarNode}. Keys are tab ids in tab order; each tab
 * has a `label` and an optional `icon`. Default style `alignSelf: "stretch"`, `tintColor` / `color`
 * from the theme's `accent` / `textMuted`.
 */
export declare const UIGlassTabBarNode: {
    (tabs: Record<string, UIGlassTab>): UIGlassTabBarNode;
    /** Does this host draw the system tab bar (iOS 26+ today)? Read at run time, on every access. */
    readonly supported: boolean;
};
