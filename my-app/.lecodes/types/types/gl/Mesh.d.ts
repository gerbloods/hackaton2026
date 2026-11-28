import { type Vec3Like } from "../math/vec";
import { Geometry, type CapsuleOptions, type CylinderOptions, type PlaneOptions, type SphereOptions } from "./Geometry";
import { Material } from "./Material";
import { Node } from "./Node";
/** Common transform/render options every primitive factory accepts. */
export type MeshOptions = {
    material?: Material;
    position?: Vec3Like;
    eulerAngles?: Vec3Like;
    scale?: Vec3Like | number;
    name?: string;
    castShadows?: boolean;
    receiveShadows?: boolean;
    /** Coarse draw order, 0 (first) … 7 (last); default 4. See `Mesh.renderPriority`. */
    renderPriority?: number;
};
export declare class Mesh extends Node {
    private _geometry?;
    constructor(geometry?: Geometry, material?: Material);
    get geometry(): Geometry | undefined;
    /** Replace the geometry in place — the node, its transform and its material stay, the vertex and
     *  index buffers are rebuilt. What an editor overlay or a debug drawer redraws with. */
    setGeometry(geometry: Geometry): this;
    private _renderPriority?;
    private _culling?;
    private _castShadows?;
    private _receiveShadows?;
    /** A Mesh always carries a material (slot 0) — see Node.setMaterial for the slot API. */
    get material(): Material;
    set material(m: Material);
    set culling(v: boolean);
    /** Coarse draw order within the frame: 0 draws first, 7 last, 4 is the default (Filament's
     *  renderable priority; within one priority opaque draws sort front-to-back, blended back-to-front).
     *  Something drawn over the scene with `Material.depthTest = false` goes in 7, so nothing drawn
     *  after it can cover it. Write-only; a host that predates the call ignores it. */
    set renderPriority(v: number);
    private static _warnedPriority;
    set castShadows(v: boolean);
    set receiveShadows(v: boolean);
    static box(options?: MeshOptions & {
        size?: Vec3Like | number;
    }): Mesh;
    static sphere(options?: MeshOptions & SphereOptions): Mesh;
    static cylinder(options?: MeshOptions & CylinderOptions): Mesh;
    /** A capsule along Y (`radius`, `length` between the cap centres) — a character's or a collider's shape in one mesh. */
    static capsule(options?: MeshOptions & CapsuleOptions): Mesh;
    static plane(options?: MeshOptions & PlaneOptions): Mesh;
    /** Wrap a custom Geometry. */
    static from(geometry: Geometry, options?: MeshOptions): Mesh;
}
