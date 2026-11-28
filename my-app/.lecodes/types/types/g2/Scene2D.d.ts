import { type ColorInput } from "../core/color";
import { type Aspect, type AspectCtor, type FieldOf, type TargetOf } from "../core/Aspect";
import { Presentable, type DismissOptions, type PresentOptions } from "../ui/presentable";
import { type WidgetSet } from "../ui/UILayer";
import { type Vec2Like } from "../math/vec";
import type { ClickEvent, SurfaceTouchStartEvent } from "../runtime/touch";
import { Camera2D } from "./Camera2D";
import { type Node2D } from "./Node2D";
export type Scene2DOptions = {
    /** Background color — '#10131a', 0x10131a, or [r,g,b]/[r,g,b,a] in 0..1. */
    background?: ColorInput;
    /** The renderer's DEFAULT texture sampling: `'nearest'` (crisp pixel art — the engine default) or
     *  `'linear'` (smooth — hi-res / non-pixel-art assets). A node's `Material2D` `filter` overrides it
     *  per sprite / tilemap; this is what a material without one samples with. A GLOBAL renderer
     *  setting, so it is reasserted when the scene is opened (switching scenes restores the active
     *  scene's choice). Omit to leave the current setting. */
    filter?: 'nearest' | 'linear';
    /** Top-down depth: among nodes of one renderPriority and one z, the one lower on screen (smaller
     *  world Y) draws on top. See {@link Scene2D.ySort}. */
    ySort?: boolean;
};
export declare class Scene2D implements Presentable {
    /** Native scene handle. */
    readonly id: number;
    readonly camera: Camera2D;
    private static _active;
    static get active(): Scene2D | null;
    /** Whether this host has the 2D engine. False in a 3d / core engine variant of an app built with
     *  `lecodes app`; there `new Scene2D()` throws. Every stock host has it, Web Lite included. */
    static get supported(): boolean;
    readonly _touchStartListeners: Array<(ev: SurfaceTouchStartEvent<Node2D | null>) => void>;
    /** Default texture filter to (re)assert on open(); the setting is global, so each scene reclaims it. */
    private readonly _filter?;
    private _ySort;
    constructor(options?: Scene2DOptions);
    set background(color: ColorInput);
    /** Top-down depth sorting, one flag for the scene: among nodes of one `renderPriority` and one `z`,
     *  the one lower on screen (smaller world Y) draws on top — give characters and props a feet anchor
     *  (`[0.5, 1]`). Draw order is renderPriority, then z, then this. Default off. */
    get ySort(): boolean;
    set ySort(v: boolean);
    /** Topmost visible sprite whose world bounds contain the world point, or null. Body-free
     *  hit-test for tap/click picking — pair with camera.screenToWorld(). */
    pick(worldPoint: Vec2Like): Node2D | null;
    /** Scene-level pointer events. The handler fires for every tap/press in the scene, with
     *  `ev.target` = the hit Physics2D node (or null). On 'touchstart' you can ev.track(...) a drag. */
    addEventListener(channel: "click", callback: (ev: ClickEvent<Node2D | null>) => void): void;
    addEventListener(channel: "touchstart", callback: (ev: SurfaceTouchStartEvent<Node2D | null>) => void): void;
    removeEventListener(channel: "click" | "touchstart", callback: (ev: any) => void): void;
    /** Draw these nodes, each with its subtree: a group's children draw with it, and a node parented
     *  under one in the scene later joins it too (they stay held by their parent, Node2D.setParent). */
    add(...nodes: Node2D[]): this;
    /** Stop drawing these nodes and their subtrees. */
    remove(...nodes: Node2D[]): this;
    /** The nodes `add` pinned, so `destroy` can release them as `remove` does. */
    private readonly _roots;
    /** class → instance, the authoritative store (named accessors mirror this). Kept in the public
     *  types: it is what makes a Scene2D a `SystemHost` there. */
    readonly _systems: Map<Function, Aspect<any, any, any>>;
    /** Build a system from `opts` (a class already on the scene is detached and built afresh). Returns the scene typed
     *  as now-having it (`scene.system(Hud).hud`). A 3D `System<'x'>` (target Scene) is rejected here. */
    system<Self extends TargetOf<A>, A extends Aspect<any, any, any>>(this: Self, ctor: AspectCtor<A>, opts?: Partial<A>): Self & FieldOf<A>;
    /** Safe access — undefined if the system isn't attached. */
    get<A extends Aspect<any, any, any>>(ctor: AspectCtor<A>): A | undefined;
    /** Existence check AND type guard: inside `if (scene.has(Hud))`, `scene.hud` is present. */
    has<A extends Aspect<any, any, any>>(ctor: AspectCtor<A>): this is this & FieldOf<A>;
    /** Detach a system (runs its onDetach). Chainable. */
    removeSystem<A extends Aspect<any, any, any>>(ctor: AspectCtor<A>): this;
    readonly cl: (() => void)[];
    _backButtonCallback?: () => void;
    private _vd?;
    /** Fires when the scene becomes the visible destination (incl. a pop revealing it). */
    onOpen(callback: () => void): this;
    /** Fires when the scene stops being visible (closed, replaced, or covered by a push). */
    onClose(callback: () => void): this;
    /** Hardware/system back while the scene is current. */
    onBack(callback: () => void): this;
    /** @deprecated Renamed `onBack` (2026-09-26). An alias for the projects compiled before the
     *  rename; removed with the release that recompiles them. */
    onBackPressed(callback: () => void): this;
    /** The widgets over the scene while it is presented — a HUD, a dialog, a sheet: `scene.widgets(hud)`
     *  sets them, `widgets.append` / `.remove` manage them, `widgets.list` reads them. Laid out
     *  over it. A touch the UI claims (a button, a scrollable, a scrim, an editable) stays the widget's;
     *  one on a widget's plain text or beside it reaches the scene. */
    get widgets(): WidgetSet<this>;
    /** Make this the active scene — shows it as the current destination (replaces a screen /
     *  another scene; only the active scene renders). */
    open(options?: PresentOptions): this;
    close(options?: DismissOptions): this;
    destroy(): void;
}
