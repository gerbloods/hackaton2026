export type StateGuard<C> = (ctx: C, t: number) => boolean;
export type StateHandler<C> = (ctx: C, ...args: any[]) => string | void;
export interface StateDef<C> {
    /** The child entered by default when this (compound) state is entered. */
    initial?: string;
    /** Child states — this becomes a compound state; only a leaf is ever "the" state. */
    states?: Record<string, StateDef<C>>;
    /** Entered (from = the previous leaf's path, '' at start). */
    enter?: (ctx: C, from: string) => void;
    /** Left (to = the next leaf's path). */
    exit?: (ctx: C, to: string) => void;
    /** Every step while active, outer states first; `t` = seconds in this state. Return a state name
     *  to transition. */
    update?: (ctx: C, dt: number, t: number) => string | void;
    /** Guarded transitions, tested every step before `update` — key = target, first true wins. */
    to?: Record<string, StateGuard<C>>;
    /** Leave for `target` after `seconds` in this state. */
    after?: [seconds: number, target: string];
    /** Event handlers for `send(name, …args)`: a target name, or a function returning one (or nothing). */
    on?: Record<string, string | StateHandler<C>>;
}
export interface StatesDef<C> {
    initial: string;
    states: Record<string, StateDef<C>>;
    /** Any-state guards — tested first, in every state. */
    to?: Record<string, StateGuard<C>>;
    /** Any-state event handlers — the fallback when no active state handles the event. */
    on?: Record<string, string | StateHandler<C>>;
    /** Any-state update, runs before the active states' own. */
    update?: (ctx: C, dt: number, t: number) => string | void;
}
export type StateMachineEvents = {
    /** After a transition completed (both are leaf paths; `from` = '' for the initial entry). */
    change: (to: string, from: string) => void;
};
/** Identity helper — names the context type once so every callback is typed. */
export declare const defineStates: <C>(def: StatesDef<C>) => StatesDef<C>;
export declare class StateMachine<C> {
    readonly ctx: C;
    private readonly root;
    private readonly byPath;
    /** the active branch, root's child (index 0) → leaf */
    private chain;
    private prev;
    private listeners;
    private changed;
    constructor(def: StatesDef<C>, ctx: C);
    /** The active leaf's path ('combat.shoot'). */
    get state(): string;
    /** The leaf we came from ('' before the first transition). */
    get previous(): string;
    /** Seconds in the active leaf. */
    get time(): number;
    /** Every active state's path, outermost first. */
    get branch(): string[];
    /** Is `name` (a state name or dotted path) active — as the leaf OR as one of its ancestors? */
    is(name: string): boolean;
    /** Seconds in the named active state (0 when it is not active). */
    timeIn(name: string): number;
    /** Force a transition (a spawn, a reset from outside the table). */
    go(name: string): void;
    /** Deliver an event. Innermost active state first, the root's `on` last. True if handled. */
    send(event: string, ...args: unknown[]): boolean;
    /** One tick: clocks, guards (outer first, chained), then updates (outer first). */
    step(dt: number): void;
    /** Listen for transitions. */
    on(event: "change", fn: StateMachineEvents["change"]): this;
    off(event: "change", fn: StateMachineEvents["change"]): this;
    private build;
    private link;
    private resolveStrict;
    /** Relative first (siblings of `from`, then of each ancestor), then a dotted path from the root. */
    private resolve;
    /** Guards never re-enter a state that is already active (a `dead` guard staying true does not
     *  re-enter `dead` every step) — only an explicit `go()` / event does that. */
    private findTransition;
    private active;
    private leafOf;
    private transition;
    private enterBranch;
}
