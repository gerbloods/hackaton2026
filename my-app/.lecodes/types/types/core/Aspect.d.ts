import type { Scene } from "../gl/Scene";
import { Emitter, type EventMap } from "./events";
import type { InspectorUI } from "./InspectorUI";
import type { Node } from "../gl/Node";
/** The class object of an aspect — accepted even when its constructor is protected/abstract. */
export type AspectCtor<A extends Aspect<any, any, any>> = abstract new () => A;
/** The accessor name carried in the aspect's generic. */
export type KeyOf<A> = A extends Aspect<infer K, any, any> ? K : never;
/** The node kind an aspect targets (the scene kind for a System). */
export type TargetOf<A> = A extends Aspect<any, infer P, any> ? P : never;
/** `{ name: Aspect }` — the field an aspect contributes to its node. */
export type FieldOf<A extends Aspect<any, any, any>> = {
    [P in KeyOf<A>]: A;
};
type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends (k: infer I) => void ? I : never;
/**
 * A variable typed as a node KNOWN to carry the given aspect(s). Union, not a tuple — reads as
 * English and mirrors the runtime guard `node.has(Health)`:
 *   let boss: With<Sprite, Health | Physics>
 */
export type With<N, A extends Aspect<any, any, any>> = N & UnionToIntersection<A extends any ? FieldOf<A> : never>;
/**
 * Base for anything that can carry aspects. Extends Emitter, so node kinds get events too. Provides
 * the four verbs; the named accessor (node.physics, node.health, …) is set as an own property at
 * attach time, keyed by the aspect class's runtime `aspect` name.
 */
export declare abstract class AspectHost<E extends EventMap = EventMap> extends Emitter<E> {
    /** Attach an aspect built from `opts` (a class already on the node is detached first and REBUILT
     *  from exactly these options — a structural change; a live value is a property write on
     *  `node.<accessor>`). Returns the node typed as now-having that aspect (so no guard/`?.` is
     *  needed afterwards). Rejects a wrong target node. */
    aspect<Self extends TargetOf<A>, A extends Aspect<any, any, any>>(this: Self, ctor: AspectCtor<A>, opts?: Partial<A>): Self & FieldOf<A>;
    /** Safe access — undefined if the aspect isn't attached. */
    get<A extends Aspect<any, any, any>>(ctor: AspectCtor<A>): A | undefined;
    /** Existence check AND type guard: inside `if (node.has(Physics))`, `node.physics` is present. */
    has<A extends Aspect<any, any, any>>(ctor: AspectCtor<A>): this is this & FieldOf<A>;
    /** Detach an aspect (runs its onDetach). Named `removeAspect` so it never collides with the
     *  child-management `add`/`remove` semantics some node kinds expose. */
    removeAspect<A extends Aspect<any, any, any>>(ctor: AspectCtor<A>): this;
}
/** What a scene needs to carry systems: Scene and Scene2D implement it over the helpers below. Public
 *  (never stripped from the public types: the `System` type names it). */
export type SystemHost = {
    readonly _systems: Map<Function, Aspect<any, any, any>>;
};
/**
 * Base for everything you attach. `K` = accessor name (extracted by chisel for the runtime). `P` =
 * the target node kind: `this.node` is typed to it, AND attaching to a wrong node is a compile error.
 * `E` = the events this aspect emits (`{ explode: (b: Barrel) => void }`): `this.emit('explode', …)`
 * inside, `node.barrel.on('explode', fn)` outside.
 * Initialize in `onAttach` (the node is set by then) — not a constructor; aspects are created by the
 * engine via `node.aspect()`, never `new`.
 */
export declare abstract class Aspect<K extends string, P = Node, E extends EventMap = {}> {
    /**
     * Opt this aspect class into EDITOR-RUN mode (generators): while a scene is edited, the scene
     * loader constructs the instance (refs resolved, `node`/`generated` set — never `onAttach`) and
     * calls `rebuild()` — again on inspector prop edits and when a `ref()`-referenced node moves.
     * `static editor = { rebuild: true }`.
     */
    static editor?: {
        rebuild?: boolean;
    };
    /**
     * Custom inspector card for this aspect in the scene editor (immediate-mode — see
     * core/InspectorUI.ts): re-runs on every edit/event and emits a widget list. Without it, the
     * editor shows the inferred fields; `ui.auto()` emits those same fields, so a custom inspector
     * usually starts with `ui.auto()` and appends status lines / buttons / dynamic dropdowns:
     *
     *   static inspector(ui: InspectorUI, self: MyAspect) {
     *     ui.auto()
     *     if (ui.button('Randomize')) self.rebuild()
     *   }
     */
    static inspector?: (ui: InspectorUI, aspect: any) => void;
    /** Tick AFTER these classes within the same phase (`static after = [Controls]`). A constraint
     *  always beats the numeric `updateOrder`. Classes absent from the phase are ignored. */
    static after?: Function[];
    /** Tick BEFORE these classes within the same phase (`static before = [Camera]`). */
    static before?: Function[];
    /** DATA ONLY. A `use(...)` of this aspect in a scene file leaves its node STATIC for the level cache (gl/Statics.ts):
     *  the engine builds the node without a JS object, and the aspect is attached the first time a hit, a contact or
     *  a pick reaches the node — `hit.node.get(Surface)` answers then. So: fields and the methods the game calls on a
     *  hit (a tag like `Surface { kind }`, a breakable's hit points), no `update()` (`use()` refuses one) and nothing in
     *  `onAttach()` the level needs from its first frame. Without it a custom aspect keeps its node on the JS path,
     *  built at load like any mover. */
    static passive?: boolean;
    /** Every live instance of an aspect/system class, in attach order — the registry a game used to
     *  hand-roll as `static all[]`. Live, read-only: copy it (`[...Aspect.all(Barrel)]`) before a loop
     *  that detaches. Empty in the scene editor (aspects are inert data there). */
    static all<A extends Aspect<any, any, any>>(ctor: AspectCtor<A>): readonly A[];
    /** The node this aspect is attached to (set at attach time). For a System: the scene. */
    readonly node: P;
    /**
     * GENERATOR aspects (`static editor = { rebuild: true }`, attached through a scene file): a
     * scene-added container child for the aspect's generated output — `rebuild()` clears and refills
     * it. Provided by the scene loader before `onAttach`/`rebuild` run; nodes `add()`ed to it join
     * the scene's draw set automatically (membership is separate from parenting). Undefined for
     * aspects attached by hand outside scene files. See docs/3d/scene-files.md.
     */
    readonly generated: Node & {
        clear(): void;
        readonly version: number;
    };
    /**
     * GENERATOR aspects attached through a scene file: the `Scene` the host node was built into —
     * what `handle.instantiate({ scene })` / `scene.add()` need inside `rebuild()`. Set by the scene
     * loader (edit AND play mode); undefined for aspects attached by hand. 3D only (2D aspects own
     * their `scene` field). For a System: always set — the scene it is attached to.
     */
    readonly scene: P extends Node ? Scene : P extends SystemHost ? P : unknown;
    protected readonly __key__?: K;
    protected readonly __events__?: E;
    private _listeners?;
    /** The node (or scene) is set — initialize here, not in a constructor. */
    protected onAttach?(): void;
    /** Release what onAttach acquired. */
    protected onDetach?(): void;
    /**
     * LIVE PROPERTIES. A value the engine must hear about is a get/set pair whose setter stores it and
     * calls `this.dirty()`; `flush()` then runs ONCE before the next physics step — at the start of
     * the early phase for a write made since the last frame, right after the early updaters for one
     * made in an `updateBefore` — however many properties changed, one send. `node.aspect(Ctor, opts)`
     * and the scene file write the same setters. Before attach a setter only stores (onAttach sends
     * everything); after detach nothing flushes. A value with a bridge call of its own, or one whose
     * result the caller reads back at once (a Shape's dimensions: `controller.resizing`), skips the
     * batch and pushes from its setter.
     *
     *   get radius(): number { return this._radius }
     *   set radius(v: number) { this._radius = v; this.dirty() }
     *   protected flush(): void { _creator.thingSetTuning(this._id, this._settings()) }
     */
    protected dirty(): void;
    /** Send what the setters changed — see `dirty()`. */
    protected flush?(): void;
    /**
     * A nested config object as a LIVE VIEW: every key of `defaults` becomes an accessor whose setter
     * stores and calls `this.dirty()`, so `wheel.suspension.stiffness = 2` reaches the engine like any
     * live property. `value` is taken WHOLE: a key it leaves out is the default, nothing of a previous
     * object survives (`wheel.suspension = { stiffness: 2 }` is stiffness 2 and the default travel and
     * damping). Writing `undefined` to a key restores its default. One level deep: a value that is
     * itself an object is replaced, not watched.
     *
     *   private _suspension = this.live(SUSPENSION_DEFAULTS)
     *   get suspension(): WheelSuspension { return this._suspension }
     *   set suspension(v: WheelSuspension) { this._suspension = this.live(SUSPENSION_DEFAULTS, v); this.dirty() }
     */
    protected live<T extends object>(defaults: T, value?: Partial<T>): T;
    /**
     * GENERATOR aspects: (re)build the derived output under `this.generated` — must be idempotent
     * (clear, then create). Call it from `onAttach()` for play mode; a class opting in with
     * `static editor = { rebuild: true }` ALSO runs it while a scene is being edited: once at load,
     * and again whenever an inspector prop changes or a `ref()`-referenced node moves.
     */
    rebuild?(): void;
    /**
     * LATE phase — every frame while attached, after the physics step + transform sync + animators,
     * right before the frame draws: reads of `node.worldPosition` are the final drawn position
     * (cameras/followers have no 1-frame lag) and what you write to a plain node is what this frame
     * shows. The default home for game logic. `dt` = GAME seconds since the last frame (`Time.scale`
     * applied; 0 while paused — see `updateWhilePaused`).
     */
    protected update?(dt: number): void;
    /**
     * EARLY phase — every frame BEFORE the physics step, so what you feed the simulation (velocity,
     * `controller.move()`, forces, kinematic transforms) is consumed by this same frame's step: zero
     * input latency. Use it only when you FEED the simulation. Reads here see last frame's settled
     * state. A class rarely needs both phases — that is two aspects on one node.
     */
    protected updateBefore?(dt: number): void;
    /**
     * FIXED phase - once per physics substep, BEFORE that substep's Jolt step, with `dt = Time.fixedDt`
     * (1/60) exactly, on every machine: under `Time.scale` the NUMBER of steps per frame changes, never
     * the dt (0-4 calls per frame). The home of simulation that must match another machine's - a
     * multiplayer player sim, dt-dependent motion that may not drift with the frame rate. `controller.move()`
     * / velocity writes here feed the same step; between steps the world is consistent, so `Physics.raycast`
     * is fine. Anything that looks at the screen (cameras, HUD, FX) stays in `updateBefore` / `update`.
     */
    protected updateFixed?(dt: number): void;
    /** Tick order within a phase and rank — ascending; default 0, ties keep attach order. A declared
     *  `static after` / `static before` constraint always beats this number. Read once, at attach —
     *  set it as a class field. */
    protected updateOrder: number;
    /** Keep ticking while `Time.paused` (a HUD fade, the pause menu). `dt` is still 0 then — read
     *  `Time.unscaledDt` for wall-clock motion. Checked every frame; may be toggled at any time. */
    protected updateWhilePaused: boolean;
    /** Opt-in: only run update(dt) while the node is on-screen. NOOP for now — visibility culling isn't
     *  wired yet, so every updater ticks regardless; declared so aspects can opt in ahead of it. */
    protected updateWhenVisible: boolean;
    /** Listen to one of this aspect's events. Chainable. Cleared on detach. */
    on<C extends keyof E & string>(channel: C, callback: E[C]): this;
    /** Remove a listener added with `on` (same function reference). */
    off<C extends keyof E & string>(channel: C, callback: E[C]): this;
    /** Fire one of this aspect's events. Protected: only the aspect itself emits. */
    protected emit<C extends keyof E & string>(channel: C, ...args: Parameters<E[C]>): void;
}
/**
 * An aspect of a SCENE: game logic with no single node to live on — input mapping, the FX pools, the
 * HUD, the game mode. Same lifecycle (`onAttach`/`onDetach`), same phases (`updateFixed` / `updateBefore` /
 * `update`), same ordering (`updateOrder`, `static after`) and events as a node aspect; `this.scene` is the
 * scene it was attached to. `S` = the scene kind (`Scene` by default, `Scene2D` for 2D games).
 *
 *   class Hud extends System<'hud'> {
 *     static after = [Player]
 *     update(dt: number) { … }
 *   }
 *   scene.system(Hud)      // attach
 *   scene.hud              // the typed accessor
 */
export declare abstract class System<K extends string, S extends SystemHost = Scene, E extends EventMap = {}> extends Aspect<K, S, E> {
}
export {};
