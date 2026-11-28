import { type FetchResponse } from "../runtime/fetch";
import { Node } from "./Node";
import { Animator, type LodMode } from "./animation/Animator";
/** One polygon under a screen point — what `Model.pickTriangle` returns. `bones` are the vertex's raw
 *  JOINTS_0 / WEIGHTS_0 pairs (weight > 0; empty = unweighted), `bind` its position in mesh space,
 *  `world` its skinned position this frame. */
export interface TrianglePick {
    /** the Model's root entity, and the mesh node's own entity (0 when the host has no entity for it) */
    entity: number;
    node: number;
    nodeName: string;
    mesh: string;
    primitive: number;
    material: string;
    /** the primitive's index over its file's walked nodes' primitives: the lightmap bake's record `<key>@<ordinal>` */
    lightmapOrdinal: number;
    /** triangle index within the primitive (index-buffer order), and whether the ray came from behind */
    triangle: number;
    backface: boolean;
    distance: number;
    point: [number, number, number];
    bary: [number, number, number];
    /** the lightmap uv (TEXCOORD_1) at the hit, when the primitive carries one */
    uv1?: [number, number];
    skin: string;
    vertices: {
        index: number;
        bind: [number, number, number];
        world: [number, number, number];
        bones: {
            name: string;
            weight: number;
        }[];
    }[];
}
/** What a vegetation model is lit as (`Model.load`'s `foliage`): a CROWN or GROUND COVER; false = not foliage. */
export type FoliageKind = false | "tree" | "grass";
export declare class Model extends Node {
    /** The model's Animator — always present, its clip table = the GLB's embedded clips. Add to it
     *  with `model.anim.addClip(name, clip)` (external clips), `model.anim.addLayer()`; set its fields
     *  (`model.anim.speed = 1.5`) — never `model.aspect(Animator, …)`, which would build a fresh one. */
    readonly anim: Animator;
    constructor(internalId: number | Handle);
    /** Does this model cast a real-time shadow? Unlike Mesh (one renderable) a GLB is a whole
     *  hierarchy, so the flag goes to EVERY renderable of the instance. A first-person viewmodel —
     *  arms, weapon, attachments — sets it false: it lives in front of the camera and its shadow
     *  is never wanted. */
    get castShadows(): boolean;
    set castShadows(v: boolean);
    /** Is this model lit by other casters' shadows? Same instance-wide reach as castShadows. */
    get receiveShadows(): boolean;
    set receiveShadows(v: boolean);
    /** Frustum culling for the whole instance: a model the camera cannot see skips the draw and the
     *  shadow pass. ON by default where the host keeps a skinned mesh's bounds honest — the engine refits
     *  them to the joints every frame, so a walking, kneeling or ragdolled body is never culled while on
     *  screen (`_creator.skinnedCullingSupported`); OFF (always draw) on hosts without that, where
     *  Filament would cull an animated body by its bind-pose box. `false` = always draw (a skybox-sized
     *  mesh, a debugging aid); `true` forces it on regardless of the host. */
    get culling(): boolean;
    set culling(v: boolean);
    /** Level of detail (docs/lod-plan.md). `'auto'` (default): the engine shows the `_LOD<n>` mesh level
     *  that fits the model's size on screen (`lecodes assets doctor --lod` makes them) and scales the
     *  animation rate with it; a number 0–3 pins that level for both — `0` = always full detail (a hero,
     *  a showcase), `2`/`3` = always cheap (a crowd filler). `model.anim.lod = 'full'` keeps the animation
     *  exact while the mesh still switches. No-op on hosts without the LOD pass. */
    get lod(): LodMode;
    set lod(v: LodMode);
    /** A size, not a switch: the share of the viewport height under which this model is not drawn at all.
     *  Its bounding sphere smaller on screen than that, the model leaves the scene; it comes back once it is
     *  a quarter larger (no flicker at the edge). `0.01` = under 1 % of the screen's height; `0` = always
     *  drawn; `undefined` (default) = the scene's `setLodCulling`. Scaled by `scene.setLodBias`. For what
     *  cannot be hidden any other way: the furniture behind a far building's windows. No-op on hosts
     *  without the LOD pass. */
    get lodCulling(): number | undefined;
    set lodCulling(v: number | undefined);
    private static _cullDefault;
    /** DEBUG: the closest polygon of this model under a screen point (logical px — `Input.mouse.position`,
     *  a touch event's clientX/Y), tested against the CPU-skinned CURRENT pose, both faces. Names the
     *  triangle, its three vertices (bind + skinned positions) and their raw bone weights, so a stretched
     *  or misbound polygon can be traced to its binding. One full CPU skin of the model per call: click-rate
     *  only. null = miss, or a host without the pick (desktop today). */
    pickTriangle(screenX: number, screenY: number): TrianglePick | null;
    /** Duplicate this model — a deep copy of the GLB (meshes, skeleton, animation clips), attached to
     *  the same parent and scene and sharing this model's current transform. The clone has its own
     *  independent animation state (reach it via clone.anim). Mirrors this model's culling flag. */
    clone(): Model;
    /** Load a GLB model. Returns its root as a Model; play its baked clips via model.anim. */
    static load(source: string | FetchResponse, options?: {
        /** Frustum culling — see `culling` (default: on where the host refits skinned bounds, else off). */
        culling?: boolean;
        onProgress?: (p: {
            loaded: number;
            total?: number;
        }) => void;
        /** Baked lighting (engines/bake). `true` = a STATIC: loads through the lightmap material so
         *  `Lightmap.load` can bind its atlas rect (the GLB needs TEXCOORD_1 —
         *  `lecodes assets unwrap`, which `lightmap bake` runs itself on raw GLBs) and takes nothing from the real-time lights once the bake applies. Omitted / `false` =
         *  the standard shader, lit real-time (movers). Hosts without lightmap support ignore it. */
        lightmap?: boolean;
        /** Vegetation: load through the FOLIAGE tier (see `Foliage`) — wind, touch bending, distance fade,
         *  per-copy tint. `'tree'` (= `true`): a CROWN — a volume in the air, lit by the sky and the real-time sun
         *  through the shadow map. `'grass'`: GROUND COVER — grass, ferns, heath: the plant that is the ground's
         *  surface, lit by the terrain's baked light under it and tinted by its soil at the base. Hosts without the
         *  tier fall back to the standard shader. */
        foliage?: boolean | "tree" | "grass";
    }): Promise<Model>;
}
