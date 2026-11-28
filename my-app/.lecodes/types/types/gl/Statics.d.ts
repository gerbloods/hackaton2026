import { type FetchResponse } from "../runtime/fetch";
import { Model, type FoliageKind } from "./Model";
import { Node } from "./Node";
import { Scene } from "./Scene";
import type { SceneDef, SceneNodeDef } from "../scene/defineScene";
import type { AspectEntry } from "../scene/grammar";
import type { BakeData } from "./Lightmap";
import { type Digest } from "./staticsFormat";
export { bakeDigest, type Digest } from "./staticsFormat";
/** `lecodes level build` runs the app with this on `globalThis.__lecodesStatic`: the project root the snapshot is written under. */
export type StaticsConfig = {
    root: string;
};
export declare const staticsConfig: () => StaticsConfig | null;
/** True under any of the CLI's tool runs that must see the level the slow, complete way (the bakes, the snapshot). */
export declare const toolRun: () => boolean;
export type CoveredRoot = {
    path: string;
    def: SceneNodeDef;
};
/** A passive aspect (Aspect.passive): data the engine does not need — attached to the placement's wrapper on the
 *  first hit (`attachPassive`), never built at load. */
export declare const isPassive: (e: AspectEntry<any>) => boolean;
/** Attach the passive aspects of `def` to `node` (props as written: a passive aspect is data, `ref()`s are not
 *  resolved). Who gets them: the entity a hit comes back with. A placement's clone, on the first hit, through
 *  `lazyPlacements` — a covered root with a model included, since its clone is what the ray strikes, not the plain
 *  JS node the clone hangs under. A root WITHOUT a model (a group tagged `Surface` over its walls) has no clone:
 *  its JS node takes them at load, and a hit on a wall under it finds them one `parent` up (a game's surface lookup
 *  walks `hit.node.parent`). */
export declare const attachPassive: (node: Node, def: SceneNodeDef) => void;
/** The maximal cacheable subtrees among `defs`, depth first: through `children`, and through a prefab's nodes
 *  (paths run through the prefab's path, as the bake's keys do). */
export declare const coveredRoots: (defs: Record<string, SceneNodeDef> | undefined, scene: SceneDef) => CoveredRoot[];
/** The live node at a full path: a top-level entry of the record, or a prefab internal reached through its
 *  wrapper's part rows (the record only keys the top level; internals live in the wrapper's `_prefabParts`). */
export declare const findNode: (nodes: Record<string, Node>, path: string) => Node | null;
/** The digest of the covered defs — what a snapshot's placements were made from. */
export declare const defsDigest: (roots: CoveredRoot[], scene: SceneDef) => Digest;
/** The snapshot of the covered roots' subtrees as they stand: the bytes `lecodes level build` writes. `bake` = the
 *  data the level is bound to (its records go in, joined by path), null = an unbaked level (placements and bodies
 *  only; the CLI stitches the records in after the bake). */
export declare const snapshot: (roots: {
    root: CoveredRoot;
    node: Node;
}[], scene: SceneDef, bake: BakeData | null, defs: Digest) => {
    bytes: Uint8Array;
    kinds: number;
    placements: number;
    records: number;
};
export type OpenedCache = {
    resp: FetchResponse;
    kinds: {
        url: string;
        lightmap: boolean;
        foliage: FoliageKind;
    }[];
    placements: number;
    roots: number;
};
/** Fetch the level's cache and check it against the digests; null = absent, not a cache, or stale (the why logged). */
export declare const open: (url: string, defs: Digest, bake: Digest) => Promise<OpenedCache | null>;
/** Build the opened cache under `roots` (the covered roots' JS nodes, in the snapshot's order) in `scene`: the
 *  templates load through `template` (one per kind, as the level's slow path would load them), the engine clones
 *  each at its placements as it resolves. `pages` = the bake's light/aux texture ids interleaved (empty = no bake
 *  bound). Resolves to the placements made. */
export declare const build: (opened: OpenedCache, scene: Scene, roots: Node[], pages: Uint32Array, template: (url: string, lightmap: boolean, foliage: FoliageKind) => Promise<Model>, covered: CoveredRoot[], def: SceneDef) => Promise<number>;
