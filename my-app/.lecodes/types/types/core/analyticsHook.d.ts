/**
 * The slot the UI's event dispatch (ui/tree.ts) reports to, empty unless the app's compile turned
 * analytics on (runtime/analytics.ts fills it from `__analyticsStart`). A module of its own, with no
 * imports, so the dispatch never pulls the analytics code into a bundle that does not use it.
 */
export interface AnalyticsHook {
    /** A tap the runtime routed to `el`, at a point of the device space (the space of `clientX`). */
    press(el: any, x: number, y: number): void;
    submit(el: any): void;
    /** A destination (a screen, a modal, a pager's page) opened / closed. */
    open(dest: any): void;
    close(dest: any): void;
    /** The project's backend said whose session answered a call (runtime/rpc.ts): the id of the
     *  signed-in user in the project's user model, null for a guest. */
    user(id: number | null): void;
}
export declare const analyticsSlot: {
    hook: AnalyticsHook | null;
};
