import { Mat4, type Mat4Like } from "../math/mat4";
import { type QuatLike } from "../math/quat";
import { type Vec3Like } from "../math/vec";
import type { Geometry } from "./Geometry";
import { Material } from "./Material";
import type { MeshOptions } from "./Mesh";
import { Node } from "./Node";
/** One instance's placement, local to the InstancedMesh node. Omitted fields mean identity. */
export type InstanceTransform = {
    position?: Vec3Like;
    /** Quaternion; wins over `eulerAngles`. */
    rotation?: QuatLike;
    /** Degrees (YXZ), like `Node.eulerAngles`. */
    eulerAngles?: Vec3Like;
    scale?: Vec3Like | number;
};
export declare class InstancedMesh extends Node {
    /** Instance capacity, fixed at construction. Unset instances are hidden. */
    readonly count: number;
    private _geometry;
    private _material;
    private _data;
    private _lo;
    private _hi;
    constructor(geometry: Geometry, count: number, options?: MeshOptions);
    get geometry(): Geometry;
    get material(): Material;
    set material(m: Material);
    /** Shadow flags for all instances (both at once — the engine sets them per draw). */
    setShadows(cast: boolean, receive?: boolean): this;
    private _touch;
    /** Place instance `i`. Pending until `commit()`. */
    setAt(i: number, t: InstanceTransform): this;
    /** Place instance `i` from a 4×4 column-major matrix (local to this node). */
    setMatrixAt(i: number, m: Mat4Like): this;
    /** Hide instance `i` (a zero matrix — no geometry is emitted for it). */
    hideAt(i: number): this;
    /** Bulk write: `matrices` holds 16 floats per instance, starting at instance `offset`. */
    setMatrices(matrices: ArrayLike<number>, offset?: number): this;
    /** The 4×4 of instance `i` as stored (a copy). */
    matrixAt(i: number): Mat4;
    /** Upload every change since the last commit (one bridge call covering the dirty range). */
    commit(): this;
    /** Whether edits are waiting for `commit()`. */
    get dirty(): boolean;
}
