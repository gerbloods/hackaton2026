import { Aspect } from "../core/Aspect";
import type { Mesh2D } from "./Mesh2D";
import type { Node2D } from "./Node2D";
/** A rest pose: 6 numbers per bone [a, b, c, d, e, f] — one flat array, or one array of 6 per bone (how
 *  a rig file stores it). Read back, it is always the flat Float32Array. */
export type Bind2DPose = ArrayLike<number> | readonly ArrayLike<number>[];
/** The engine's debug overlay of a skin: `true` = the wire + the bones, `false` = off, or the layers.
 *  Drawn over the mesh in this order: weights, distortion, wire, bones. */
export type Skin2DDebug = boolean | {
    /** Every triangle edge, a thin line. */
    wire?: boolean;
    /** Each bone: a mark at its origin and a line along its +X to the end of its vertices — the rest pose
     *  dim (where the bind put it under the mesh node), the current pose bright, a hue per bone. */
    bones?: boolean;
    /** The triangles tinted by weight: `"main"` = each vertex's strongest bone (the bones' hues), a number =
     *  THAT bone's weight (an index into `bones`) as a heat map, 0 dark blue … 1 red; a vertex it does not
     *  move stays faint. */
    weights?: "main" | number;
    /** The triangles stretched against their bind shape: past 1.4 : 1 yellow, past 2 : 1 orange; red =
     *  turned over against the rest of the mesh (a mirrored character turns them all — not an error). */
    distortion?: boolean;
};
export declare class Skin2D extends Aspect<"skin", Mesh2D> {
    static readonly aspect = "skin";
    private _bones;
    private _given;
    private _bind;
    private _debug;
    /** The bone nodes; the geometry's `bones` index this list. A write on an attached skin binds again at
     *  once — an explicit `bindPose` of as many bones is kept, otherwise the pose is captured from where
     *  the bones stand (write `bindPose` after it to give one). */
    get bones(): readonly Node2D[];
    set bones(v: readonly Node2D[]);
    /** The rest pose: 6 numbers per bone [a, b, c, d, e, f], the bone's matrix in the MESH's local frame
     *  (x' = a·x + c·y + e, y' = b·x + d·y + f). Unset = the bones' pose at attach. Reads the pose in
     *  effect (given or captured); a write binds again at once, `undefined` = capture now. */
    get bindPose(): Bind2DPose | undefined;
    set bindPose(v: Bind2DPose | undefined);
    /** Make the bones' CURRENT pose the rest pose (captured relative to the mesh) and bind again. */
    bind(): this;
    /** The engine's debug overlay over this mesh: `true` = the wire + the bones, an object picks the layers
     *  ({@link Skin2DDebug}: wire, bones, weights "main" | bone index, distortion), `false` = off. Live: a
     *  write shows on the next frame; detaching the skin clears it. */
    get debug(): Skin2DDebug;
    set debug(v: Skin2DDebug);
    protected onAttach(): void;
    protected onDetach(): void;
    private _send;
    private _capture;
}
