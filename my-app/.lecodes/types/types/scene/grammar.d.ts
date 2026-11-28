import type { Aspect, AspectCtor } from "../core/Aspect";
import type { Node } from "../gl/Node";
/** One aspect to attach, created by `use(Ctor, props)`. */
export type AspectEntry<A extends Aspect<any, any> = Aspect<any, any>> = {
    ctor: AspectCtor<A>;
    props?: Partial<A>;
};
/** Reference an aspect in a scene file: `aspects: [use(Physics, { motion: 'static' })]`. Props are
 *  typechecked against the aspect's fields, exactly like `node.aspect(Ctor, props)`. */
export declare const use: <A extends Aspect<any, any>>(ctor: AspectCtor<A>, props?: Partial<A>) => AspectEntry<A>;
/** A `make(fn, args)` source entry — see {@link make}. `N` is the node family the factory returns
 *  (3D `Node` by default; a `.scene2d.ts` file's factories return `Node2D`). */
export type MakeEntry<A extends Record<string, unknown> = Record<string, unknown>, N = Node> = {
    fn: (args: A) => N | Promise<N>;
    args?: A;
};
/**
 * A code-created source in a scene file: `tower: { make: make(buildTower, { floors: 5 }), … }`.
 * The factory runs after every scene node exists (so `ref()` args resolve, forward references
 * included) and its returned subtree mounts under the def node — the def's transform stays
 * editor-owned, so moving the node never re-calls the factory. Args must be literal data (same
 * grammar as aspect props); in the editor they edit as fields, and an arg change re-CALLS the
 * factory live — the code is already in the bundle, so no compile happens. Keep factories pure
 * builders: same args → same subtree, no side effects outside the returned nodes.
 */
export declare const make: <A extends Record<string, unknown>, N>(fn: (args: A) => N | Promise<N>, args?: A) => MakeEntry<A, N>;
/**
 * Reference another scene node by PATH in an aspect's props:
 * `use(Road, { from: ref('pointA'), to: ref('lane/pointB') })`. Resolves to the live node when
 * aspects attach — after EVERY node of the scene exists, so declaration order doesn't matter.
 * Resolution is scoped upward from the host node (like variable scoping): the host's own children
 * first, then its siblings, then each ancestor's scope up to the scene root. The FIRST segment
 * binds the scope; the remaining segments descend from there. Refs address def nodes only (no
 * `::`/`name[i]` asset-internal segments); an unknown path resolves to `null` (type your aspect
 * field `Node | null`). Scene files only — hand-written code passes nodes directly:
 * `node.aspect(Road, { from: nodes.pointA })`.
 */
export declare const ref: <T = Node>(path: string) => T;
export declare const isNodeRef: (v: unknown) => v is {
    $ref: string;
};
/** Resolve one ref string against a path-keyed nodes record, scoped upward from `hostPath` (own
 *  children → parent's scope (siblings + the host itself) → each ancestor scope → root, `""`).
 *  The ref's FIRST segment binds the scope — a match there is final even when the rest of the
 *  path doesn't exist (lexical shadowing). Returns the target's ABSOLUTE path, or null.
 *  `Object.hasOwn`, not indexing: a node named `constructor` must not resolve via the prototype. */
export declare const resolveRefPath: (nodes: Record<string, unknown>, hostPath: string, ref: string) => string | null;
/** Swap `ref()` markers in aspect props for the live nodes (top level + one array level deep),
 *  resolved scoped-upward from `hostPath` ("" = root scope only — the 2D flat-map case). */
export declare const resolveRefs: <N>(props: Record<string, unknown> | undefined, nodes: Record<string, N>, hostPath?: string) => Record<string, unknown> | undefined;
/** ABSOLUTE paths of the nodes a props record's ref() values resolve to (editor dep tracking).
 *  An unresolved ref contributes no dep — the handle re-derives deps after structural changes. */
export declare const collectRefDeps: (props: Record<string, unknown>, nodes: Record<string, unknown>, hostPath: string) => Set<string>;
/** The edit-mode flag an editor host sets before running the bundle (shared by both formats). */
export declare const EDIT_FLAG = "__lecodesSceneEdit";
export declare const isEditMode: () => boolean;
