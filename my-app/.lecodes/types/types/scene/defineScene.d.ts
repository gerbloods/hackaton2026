import { use, ref, make, type AspectEntry, type MakeEntry as SharedMakeEntry } from "./grammar";
import type { Vec3Like } from "../math/vec";
import { Scene, type SceneOptions } from "../gl/Scene";
import { Node } from "../gl/Node";
import { Mesh } from "../gl/Mesh";
import { Model } from "../gl/Model";
import { type LightmapDef } from "../gl/Lightmap";
import { type FoliageOptions } from "../gl/Foliage";
import { type TerrainLayer, type TerrainRegion, type TerrainOptions } from "../gl/terrain/Terrain";
import { Light, type PointOptions, type SpotOptions, type SunOptions } from "../gl/Light";
import { type MaterialDef } from "./material";
import type { CapsuleOptions, CylinderOptions, PlaneOptions, SphereOptions } from "../gl/Geometry";
import { GizmoBuffer } from "./gizmos";
export type MeshDef = {
    kind: "box";
    size?: Vec3Like | number;
} | ({
    kind: "sphere";
} & SphereOptions) | ({
    kind: "cylinder";
} & CylinderOptions) | ({
    kind: "capsule";
} & CapsuleOptions) | ({
    kind: "plane";
} & PlaneOptions);
/** The `light: {}` source block, by `kind` — `Light.sun` / `Light.point` / `Light.spot` with the node's transform: a
 *  point light's `bakeArea` panel lies in the node's local XZ plane and emits along its local -Y, so `eulerAngles`
 *  tilts it; a spot shines along the node's -Z (`direction` aims it, as a sun's does). */
export type LightDef = ({
    kind: "sun";
} & SunOptions) | ({
    kind: "point";
} & PointOptions) | ({
    kind: "spot";
} & SpotOptions);
/** A stamp: the terrain conforms to another node of this file (a road) at load — see Terrain.conform. */
export type TerrainStampDef = {
    /** Path of the node (a Mesh, a Model, or a node holding them) the ground hugs. */
    node: string;
    offset?: number;
    falloff?: number;
    mode?: "both" | "lower" | "raise";
};
/** The `terrain: {}` source block (docs/terrain-plan.md §3.3): a `.terrain` file OR a flat grid to
 *  generate from, its layers, and the stamps / holes applied at load (in order, after every node of the
 *  file exists — a road built by `make()` is a valid target). Add `Shape { heightfield: true }` +
 *  `Physics { motion: 'static' }` in `aspects` for collision. */
export type TerrainNodeDef = {
    /** `asset('./assets/terrain/valley.terrain')` — heights / holes / control from a file. */
    data?: string;
    size?: number;
    sizeX?: number;
    sizeZ?: number;
    cellSize?: number;
    chunk?: number;
    layers?: TerrainLayer[];
    normals?: TerrainOptions["normals"];
    tint?: TerrainOptions["tint"];
    stamps?: TerrainStampDef[];
    holes?: TerrainRegion[];
};
export type { MaterialDef };
export { use, ref, make };
export type { AspectEntry };
/** A `make(fn, args)` source entry whose factory returns a 3D {@link Node}. */
export type MakeEntry<A extends Record<string, unknown> = Record<string, unknown>> = SharedMakeEntry<A, Node>;
/** Transform overrides for one INTERNAL node of a GLB model or a prefab instance
 *  (`overrides` on a model/prefab node, keyed by part path). */
export type ModelOverrideDef = {
    position?: Vec3Like;
    eulerAngles?: Vec3Like;
    scale?: Vec3Like | number;
    visible?: boolean;
    /** Materials by primitive SLOT of this part (`0` for a single-material mesh; the editor lists
     *  the slots with their glTF material names): a material asset, an inline def, or a custom
     *  shader. Slots left out keep the glTF material. */
    materials?: Record<number | string, MaterialDef>;
};
/** Camera projection settings, shared by the `camera:` source block and the top-level `camera:`
 *  block. All optional — an omitted key keeps the host default (60° / 0.01 / 1000). */
export type CameraProjectionDef = {
    /** Vertical field of view in degrees (default 60) — smaller is a longer lens. */
    fov?: number;
    /** Near clip distance (default 0.01). */
    near?: number;
    /** Far clip distance = view range (default 1000); geometry past it is culled. */
    far?: number;
};
/** The `camera: {}` source block — projection settings for the node that drives the view. */
export type CameraNodeDef = CameraProjectionDef;
export type SceneNodeDef = {
    mesh?: MeshDef;
    /** GLB url — `asset('./hero.glb')`. */
    model?: string;
    light?: LightDef;
    /** A heightmap ground — see {@link TerrainNodeDef}. */
    terrain?: TerrainNodeDef;
    /** The scene camera as a NODE: in play mode `scene.camera` follows this node's world transform
     *  every frame (so movement aspects on it are camera flythroughs); the editor shows a frustum
     *  marker and refuses to delete the last camera node. The first camera node in file order wins;
     *  cameras inside prefabs are ignored (like a prefab's `camera:` block). */
    camera?: CameraNodeDef;
    /** A code-built subtree — `make(factoryFn, { ...literal args })`. */
    make?: MakeEntry<any>;
    /** Another scene file used as a reusable composition — the imported handle:
     *  `import streetlamp from './streetlamp.scene'` … `lamp: { prefab: streetlamp }`. Its nodes
     *  instantiate under this node per instance (env/camera are the instancing file's business and
     *  are ignored); `ref()`s inside the prefab resolve file-locally, per instance. */
    prefab?: SceneHandle<any>;
    /** Material for a `mesh` source. */
    material?: MaterialDef;
    /** Model/prefab sources: transform overrides for the INTERNAL nodes, keyed by part path
     *  (see the part-path grammar above `modelPartRows`). Unresolved paths are ignored. */
    overrides?: Record<string, ModelOverrideDef>;
    /** On a CHILD of a model/prefab node: parent this node to that INTERNAL part of the parent's
     *  asset at build time (part path — the same grammar `overrides` keys use), e.g. a flashlight
     *  in a hand. The transform stays local to the part. A stale path (asset changed) falls back
     *  to the parent root with a console warning. */
    mount?: string;
    position?: Vec3Like;
    eulerAngles?: Vec3Like;
    scale?: Vec3Like | number;
    visible?: boolean;
    /** Editor-only: viewport manipulation won't target this node (fields still edit). No runtime effect. */
    locked?: boolean;
    /** Editor-only, `model` nodes: the POSE the scene editor shows — a clip looped while editing
     *  (`time` freezes it at that second instead), so attachments / sight lines / a first-person eye
     *  are placed against the animated pose, not the rest pose. Never applied when the scene runs. */
    editor?: {
        clip?: string;
        time?: number;
    };
    /** `mesh` / `model` nodes: real-time shadow flags. On a `model` they reach every renderable of
     *  the GLB instance, so `castShadows: false` on a first-person viewmodel covers the whole gun. */
    castShadows?: boolean;
    receiveShadows?: boolean;
    /** `model` nodes: LOD culling — the share of the viewport height under which the model is not
     *  drawn at all (`0.01` = under 1 % of the screen's height, `0` = always drawn; unset = the scene's
     *  `setLodCulling`). See `Model.lodCulling`. */
    lodCulling?: number;
    /** Is this node STATIC — part of the level that never moves once loaded? A static is what the bake sees (a
     *  receiver and an occluder, real-time shadow casting off once the bake applies) and what the level cache
     *  snapshots after the first load. Default: static unless a `Physics` aspect moves the node (`dynamic` —
     *  Physics' default — or `kinematic`). `false` = built live, lit in real time, never cached. Set it only to
     *  override that rule; prefab subtrees inherit the verdict. */
    static?: boolean;
    /** `'cube'` = a static whose every mesh bakes as AMBIENT CUBES instead of atlas texels — an occluder (its shadow and
     *  bounce stay in the bake) lit where it stands, the way the bake treats small and thin props on its own: a pipe run, a
     *  fence, a prop whose lightmap seams show. A prefab marked `'cube'` bakes its statics that way too. By name for a whole
     *  kit: the `cube` option of `env.lightmap`'s `bake()`. */
    lightmap?: "cube";
    /** `model` nodes: vegetation — load through the FOLIAGE tier (wind, touch bending, per-copy tint; see
     *  `Foliage`). `'tree'` (= `true`): a crown, lit by the sky and the real-time sun; `'grass'`: ground cover, lit by
     *  the terrain's baked light under it (`Model.load`'s `foliage`). The object form names the kind and may add
     *  `fade: [start, end]`: the cards thin out over that distance range (m) and the copy drops past `end` — for
     *  ground cover. The fade is per ASSET: every node of the same GLB shares it. */
    foliage?: boolean | "tree" | "grass" | {
        kind?: "tree" | "grass";
        fade?: [number, number];
    };
    /** Navigation (a scene with `env.navmesh`, see navmesh.md): every STATIC body is walkable by
     *  default. `false` leaves this one out of the bake; `'unwalkable'` cuts its footprint out
     *  (nobody stands on or crosses it). */
    nav?: false | "unwalkable";
    /** The named navmesh area this static body's surface belongs to (a key of `env.navmesh.areas`). */
    navArea?: string;
    aspects?: readonly AspectEntry<any>[];
    children?: Record<string, SceneNodeDef>;
};
export type SceneCameraDef = CameraProjectionDef & {
    position?: Vec3Like;
    /** Point the camera looks at. */
    target?: Vec3Like;
};
/** `env.navmesh` — the level's navigation mesh (see navmesh.md): the file `lecodes navmesh bake`
 *  writes, the agent size it is built for, and the named areas. Absent = no navigation. */
export type SceneNavmeshDef = {
    /** `asset('./assets/nav/<scene>.navmesh')` */
    data: string;
    /** The agent the mesh is built for (radius 0.4 · height 1.8 · climb 0.4 · slope 50 by default). */
    agent?: {
        radius?: number;
        height?: number;
        climb?: number;
        slope?: number;
    };
    /** Named areas → traversal cost (1 = plain ground); nodes join one with `navArea`. */
    areas?: Record<string, number>;
};
export type SceneDef = {
    /** `lightmap` = the level's baked lighting (engines/bake): `bake('./assets/lightmap/level.bake', { …options })`, the
     *  macro that reads the bake's manifest at compile time (`LightmapDef`). Absent = real-time only. */
    env?: SceneOptions & {
        lightmap?: LightmapDef;
        navmesh?: SceneNavmeshDef;
        foliage?: FoliageOptions;
    };
    camera?: SceneCameraDef;
    nodes?: Record<string, SceneNodeDef>;
};
type SourceNodeOf<N extends SceneNodeDef> = N extends {
    model: string;
} ? Model : N extends {
    mesh: MeshDef;
} ? Mesh : N extends {
    light: LightDef;
} ? Light : Node;
type AspectsOf<N extends SceneNodeDef> = N extends {
    aspects: readonly AspectEntry<infer A>[];
} ? A : never;
type NodeOf<N extends SceneNodeDef> = [
    AspectsOf<N>
] extends [never] ? SourceNodeOf<N> : With<SourceNodeOf<N>, AspectsOf<N>>;
type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends (k: infer I) => void ? I : never;
type ChildMapsOf<T extends Record<string, SceneNodeDef>, P extends string> = {
    [K in keyof T & string]: T[K] extends {
        children: infer C extends Record<string, SceneNodeDef>;
    } ? NodesOf<C, `${P}${K}/`> : never;
}[keyof T & string];
type NodesOf<T extends Record<string, SceneNodeDef>, P extends string = ""> = {
    [K in keyof T & string as `${P}${K}`]: NodeOf<T[K]>;
} & ([ChildMapsOf<T, P>] extends [never] ? unknown : UnionToIntersection<ChildMapsOf<T, P>>);
export type SceneNodes<D extends SceneDef> = D["nodes"] extends Record<string, SceneNodeDef> ? NodesOf<D["nodes"]> : Record<string, Node>;
export type LoadedScene<D extends SceneDef> = {
    scene: Scene;
    nodes: SceneNodes<D>;
    /** Path lookup — typed for this scene's literal paths, `Node | null` for arbitrary strings. */
    get: {
        <P extends keyof SceneNodes<D> & string>(path: P): SceneNodes<D>[P];
        (path: string): Node | null;
    };
};
/** One instance of a scene file built as a subtree (`handle.instantiate`). */
export type SceneInstance<D extends SceneDef> = {
    /** The wrapper node the file's nodes build under — position it, parent it, hide it. */
    root: Node;
    nodes: SceneNodes<D>;
    /** Anchor the instance on one of its own nodes: `root`'s local transform is set so that
     *  `inner` coincides with the frame `root` is parented to (its origin and axes). One-shot,
     *  from the CURRENT pose of `inner` — a rig's attachment frame (the eye place of a
     *  first-person arms scene, the grip of a held prop). */
    alignTo(inner: Node): void;
    get: LoadedScene<D>["get"];
    /** Remove the subtree from the scene and destroy it. */
    dispose(): void;
};
/** One INTERNAL node of a loaded GLB (editor introspection). */
export type ModelPartRow = {
    path: string;
    name: string;
    depth: number;
    node: Node;
};
/** Flatten a model's (or prefab instance's) internal hierarchy to rows (depth-first, the root
 *  excluded). `__generated` containers are derived output, and def-built nodes (`_sceneDef` —
 *  plain or `mount`ed children of the model) are addressed by their own def paths — both are
 *  not parts, skipped. Filtering BEFORE segment math keeps `name[i]` indices stable no matter
 *  what defs are parented in. */
export declare const modelPartRows: (root: Node) => ModelPartRow[];
/** Where a def node attaches: its `mount` part when it resolves, else the parent itself. */
export declare const attachHost: (parent: Node, def: SceneNodeDef, path: string) => Node;
/** The static verdict for one node def (the editor's "Static" switch shows the same rule). Children of a
 *  mover are movers too — buildNodes carries that down, this is the node's own verdict. */
export declare const isStatic: (def: SceneNodeDef) => boolean;
/** Edit mode: play the preview pose on a model node (`editor: { clip, time }`) — idempotent, the
 *  harness re-applies it on inspector edits. No clip = back to the rest pose. */
export declare const applyEditorPose: (node: Node, pose: {
    clip?: string;
    time?: number;
} | undefined) => void;
/** Edit mode: otherwise-invisible nodes (empties, `camera:` nodes) get an ANCHORED gizmo marker —
 *  an axis cross / a frustum in the node's local frame (scene/gizmos.ts) — so they show and pick
 *  in the viewport. Never scene content: nothing renders in Filament, nothing outlines, and the
 *  engine follows the node live, so the buffer is filled once and lives on the node
 *  (`_editorMarker`) — `sceneEditor.gizmos()` reads it off the handle's own def nodes, so a removed
 *  node's marker goes with its record and prefab / instance internals (not selectable) draw none. */
export declare const addEditorMarker: (node: Node, def: SceneNodeDef) => void;
/** fov / near / far from a camera block onto the live camera. The build path leaves an empty block
 *  alone (a host may run with its own configured fov); `reset` — the editor's live patch — fills
 *  omitted keys with the defaults instead, so clearing a field in the inspector takes effect. */
export declare const applyCameraProjection: (scene: Scene, def: CameraProjectionDef, reset?: boolean) => void;
export declare const foreignRuns: Map<Node, EditorRun[]>;
/** One live editor-run aspect instance (edit mode only). */
export type EditorRun = {
    /** Absolute path of the host def node (re-keyed on rename/reparent). */
    hostPath: string;
    node: Node;
    /** Index within the def's `aspects` array — the doc's aspect index addresses it. */
    index: number;
    inst: {
        rebuild?(): void | Promise<void>;
    };
    /** Async rebuild() supersession counter (see safeRebuild). */
    generation: number;
    /** Mutable props snapshot — `sceneEditor.setProp` updates it and re-derives `deps`. Holds the
     *  DOC-LITERAL `$ref` strings (never resolved paths): the inspector's doc-sync compares these
     *  against the file's props, so rewriting them would re-fire on every render. */
    props: Record<string, unknown>;
    /** ABSOLUTE paths the ref() props resolved to — a change to any of them (or anything inside
     *  their subtrees) re-runs rebuild(). Re-derived after every structural change. */
    deps: Set<string>;
    /** Editor lines drawn by the last rebuild() (`Gizmos.*` calls — see scene/gizmos.ts). */
    gizmos: GizmoBuffer;
};
/** Re-assign every ref-carrying prop from the CURRENT nodes map — a live patch replaces node
 *  instances, so a generator's resolved fields would otherwise point at destroyed nodes. */
export declare const assignRefProps: (run: EditorRun, nodes: Record<string, Node>) => void;
/** EditorRun.index for a node's make() run (aspect runs use their array index, always >= 0). */
export declare const MAKE_INDEX = -1;
export declare class SceneHandle<D extends SceneDef = SceneDef> {
    readonly def: D;
    private _loading?;
    constructor(def: D);
    /** Instantiate the scene (idempotent — subsequent calls return the same instance). Does not open. */
    load(): Promise<LoadedScene<D>>;
    /** Load and make active. */
    open(): Promise<LoadedScene<D>>;
    /**
     * Build this scene file as a reusable SUBTREE inside an existing scene — a weapon under a hand
     * bone, a streetlamp per street corner — as many times as you like (unlike `load()`, which is
     * the one-instance "scene as a level" path). The nodes build under a fresh wrapper node (`root`)
     * parented to `parent` (or left unparented); `env` / `camera` are ignored like a prefab's. The
     * file's transforms are local to the wrapper, so author it with the wrapper as the attachment
     * point. `ref()`s resolve per instance; aspects attach per instance. `dispose()` removes the
     * subtree from the scene and destroys it.
     */
    instantiate(opts: {
        scene: Scene;
        parent?: Node | null;
        name?: string;
    }): Promise<SceneInstance<D>>;
}
/**
 * Define a scene as data — the default export of a `.scene.ts` file. Returns a typed handle:
 * `const { scene, nodes, get } = await handle.open()` gives `nodes[path]` typed by its source
 * block (Mesh / Model / Light / Node) with its `use(...)`d aspects attached — root nodes read as
 * plain properties (`nodes.hero`), nested ones by path (`nodes['hero/halo']` / `get('hero/halo')`).
 */
export declare const defineScene: <const D extends SceneDef>(def: D) => SceneHandle<D>;
