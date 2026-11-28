/** Collides with everything. */
export declare const ALL_GROUPS = 4294967295;
export declare class PhysicsGroup2D {
    /** The single category bit this group owns. */
    readonly bit: number;
    /** Optional debug label, so an inspector says "bullets" rather than "group #3". */
    readonly label: string;
    private _ignored;
    /**
     * Stop colliding with these groups — symmetric, so naming it on one side is enough. Safe to call
     * after bodies exist: their filters are re-pushed.
     */
    ignore(...groups: PhysicsGroup2D[]): this;
    /** Members of this group don't collide with EACH OTHER — bullets, debris, a ragdoll's own bones. */
    ignoreSelf(): this;
}
