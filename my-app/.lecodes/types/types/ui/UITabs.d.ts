import { type UIPager } from "./UIPager";
import { ScreenElement, UIScreen } from "./UIScreen";
import { type UIRow as UIRowType } from "./UIContainer";
import { type ImageSource } from "./UIImage";
import type { UIChildArg } from "./UINode";
import { UIGlassTabBarNode } from "../plugins/gen/native-ui/sdk/tabbar";
export type UITabDef = {
    label: string;
    /** Tab icon — typically `assetIcon("lucide:…")`. Tinted active/inactive by the bar. */
    icon?: ImageSource;
    /** The tab's root screen. Tabs are fixed at construction (like UIPager's). */
    screen: UIScreen;
};
/** The second argument of `UITabs(defs, options)`. */
export type UITabsOptions = {
    /** Which bar the tabs show. `"own"` (the default): the SDK's drawn bar, on every host — it takes
     *  layout space under the pager. `"system"`: the platform's own tab bar where the host draws one
     *  (`UIGlassTabBarNode.supported`: iOS 26+ today), floating over the pager, which then fills the
     *  screen; on the other hosts the drawn bar, as with `"own"` (the fallback is the declared
     *  behaviour, no warning). A tab's content needs nothing of its own for either: see
     *  {@link UITabs}. */
    bar?: "own" | "system";
};
/**
 * A bottom-tab app shell: swipeable tabs (a `UIPager`) plus a themed tab bar, as one
 * `UIScreen` — present it directly (`Router.init(tabs)`). Keys are tab ids, in tab order:
 *
 * ```ts
 * const tabs = UITabs({
 *   home:    { label: "Home",    icon: assetIcon("lucide:house"), screen: homeScreen },
 *   profile: { label: "Profile", icon: assetIcon("lucide:user"),  screen: profileScreen },
 * })
 * Router.init(tabs)
 * ```
 *
 * In-tab navigation stays the pager's: `UIPager.push(detail)` from any screen (bar stays);
 * `Router.push` opens above the shell (bar covered). The bar is colored by the theme's roles
 * (`accent`, `textMuted`, `surface`, `border`); `tabs.bar.theme({...})` overrides them for this
 * bar alone, the `bar` handle restyles its box; for a fully custom bar build on `UIPager`.
 *
 * `UITabs(defs, { bar: "system" })` shows the platform's own tab bar where the host draws one (iOS
 * 26+), floating over the content — see {@link UITabsOptions}.
 *
 * Inside a tab the bottom edge is the bar's: `safe-bottom` is what the bar covers (0 over the drawn
 * bar, which takes layout space of its own) and `comfort-bottom` is that plus the comfort knob. A
 * screen that ends its scrollable with `pb: "comfort-bottom"` is right as a tab, under either bar,
 * and on its own.
 *
 * `Bar` is the option's value: with `"system"` the `bar` handle is either bar (the drawn one where
 * the system's is not supported).
 */
export interface UITabs<Bar extends "own" | "system" = "own"> extends UIScreen {
    /** The active tab id. */
    readonly tab: string;
    /** Switch tabs (instant, the tab-bar convention; `animated: true` slides). */
    select(id: string, animated?: boolean): this;
    /** Fires when the active tab changes and has settled — a bar tap, swipe, or `select()`. */
    onSelect(callback: (id: string, index: number) => void): this;
    /** Show a badge on a tab: `true` = dot, a number/string = count pill, `false`/`null`/`0` clears. */
    badge(id: string, value: number | string | boolean | null): this;
    /** The pager under the bar — in-tab stacks (`push`/`pop`/`depth`). */
    readonly pager: UIPager;
    /** The bar, named "tabbar". The drawn bar is a row: `bar.theme({ accent, textMuted, surface,
     *  border })` for this bar's own colors, `bar.style({...})` for its box. The system bar
     *  (`bar: "system"` where supported) is the `UIGlassTabBarNode`: `bar.style({...})` restyles its
     *  box and its colors (`tintColor` = the selected tab, `color` = the others); `theme()` is the
     *  drawn bar's. */
    readonly bar: Bar extends "system" ? UIRowType | UIGlassTabBarNode : UIRowType;
}
export declare class TabsElement extends ScreenElement {
    private readonly ids;
    private readonly _pagerEl;
    private readonly _bar;
    /** The system bar (`bar: "system"` on a host that draws it), or null: the drawn bar's members
     *  below are empty then. */
    private readonly _node;
    /** The last laid-out boxes of the pager and the system bar (parent-relative: both are the
     *  screen's children), and the pager's `safe-bottom` measured from them. */
    private _pagerBox;
    private _nodeBox;
    private _covered;
    private readonly _icons;
    private readonly _labels;
    private readonly _badges;
    private readonly _badgeTexts;
    private readonly _buttons;
    private readonly _selectListeners;
    constructor(defs: Record<string, UITabDef>, options?: UITabsOptions);
    /** The system bar floats over the pager: the pager's `safe-bottom` is what it covers — from the
     *  bar's top to the pager's bottom. Until both are laid out the pages read the device's inset. */
    private _applyCovered;
    /** The drawn bar's highlight (the system bar shows its own selection). */
    private _applyActive;
    get tab(): string;
    get pager(): any;
    get bar(): any;
    select(id: string, animated?: boolean): this;
    onSelect(callback: (id: string, index: number) => void): this;
    badge(id: string, value: number | string | boolean | null | undefined): this;
}
export interface UITabsConstructor {
    /** Create the standard bottom-tab shell — see {@link UITabs}. Keys are tab ids in tab order;
     *  each tab needs a `label` and its root `screen` (plus an optional `icon`). `options.bar`:
     *  `"own"` (the default) = the drawn bar, `"system"` = the platform's own where supported — see
     *  {@link UITabsOptions}. */
    (tabs: Record<string, UITabDef>, options?: UITabsOptions & {
        bar?: "own";
    }): UITabs;
    (tabs: Record<string, UITabDef>, options: UITabsOptions): UITabs<"own" | "system">;
    /** The tabs whose page is currently visible, or `null` when the visible screen is not a tab
     *  of any — the twin of `UIPager.current`, so a screen switches tabs with no reference
     *  threading: `UITabs.current?.select("services")`. With tabs nested inside a tab's page,
     *  resolves to the innermost. */
    readonly current: UITabs<"own" | "system"> | null;
    /** `UITabs.current.select(id)` — switch the visible tabs to `id`; a console warning and no-op
     *  when no tabs are on screen. */
    select(id: string, animated?: boolean): void;
}
/** Create the standard bottom-tab shell — see {@link UITabs}; `UITabs.current` / `UITabs.select(id)`
 *  reach the visible tabs from anywhere. */
export declare const UITabs: UITabsConstructor;
/** A `defineTabs` tab: `label` + optional `icon` (an `assetIcon("lucide:…")` call — never a
 *  hand-written source object). `UITabDef` is this plus the tab's root `screen`. */
export type TabDef = Omit<UITabDef, "screen">;
/** What `defineTabs` returns: the bar (mount it yourself when the screen owns its whole layout)
 *  and the standard screen shell around it. `active` must be a declared tab id, as a literal. */
export type TabsHandle<T extends Record<string, TabDef>> = {
    /** Tab ids in declaration order. */
    ids: (keyof T & string)[];
    /** The bar alone — one button per tab, the `active` one highlighted. */
    bar(active: keyof T & string): UIRowType;
    /** A screen sitting ON the bar: `[ padded content column, bar ]`. */
    screen(active: keyof T & string, ...children: UIChildArg[]): UIScreen;
};
/**
 * Declare a tab bar WITHOUT screens — the design-stage twin of {@link UITabs} (same keys, same
 * `tab-<id>` button names, same theme variables), for mockups where every screen is its own file
 * and mounts the bar with a literal tab id:
 *
 * ```ts
 * export const mainTabs = defineTabs({
 *   home:    { label: "Home",    icon: assetIcon("lucide:house") },
 *   profile: { label: "Profile", icon: assetIcon("lucide:user") },
 * })
 * // in a screen file:
 * export default () => mainTabs.screen("home", [ ...content ])
 * ```
 *
 * The bar reads the theme's roles (`accent`, `textMuted`, `surface`, `border`), the screen its
 * `bg` — one `theme({...})` colors every bar at once. The built app passes the same keys (plus
 * each tab's root screen) to `UITabs`, which renders the identical bar interactively.
 */
export declare function defineTabs<T extends Record<string, TabDef>>(tabs: T): TabsHandle<T>;
