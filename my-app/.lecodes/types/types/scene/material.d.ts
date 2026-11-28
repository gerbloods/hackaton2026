import type { ColorInput } from "../core/color";
import { Material, type LitMaterialOptions, type UnlitMaterialOptions } from "../gl/Material";
import type { Node } from "../gl/Node";
/** A shader parameter value as scene files write it: number, boolean, `#colour`, texture URL
 *  (`asset('./x.png')`), or a numeric vector. */
export type MaterialParamValue = number | boolean | string | number[];
type WithMapUrl<T> = Omit<T, "map"> & {
    /** Base-colour texture — a `Texture`, a `Canvas`, or `asset('./x.png')` (a URL string). */
    map?: LitMaterialOptions["map"] | string;
};
export type LitMaterialDef = WithMapUrl<LitMaterialOptions>;
export type UnlitMaterialDef = WithMapUrl<UnlitMaterialOptions>;
/** A custom Filament shader (`asset('./x.mat')` — compiled by the platform / `lecodes shaders`)
 *  plus its parameter values. */
export type ShaderMaterialDef = {
    shader: string;
    params?: Record<string, MaterialParamValue>;
};
export type MaterialDef = {
    lit: LitMaterialDef;
} | {
    unlit: UnlitMaterialDef;
} | {
    shadow: ColorInput;
} | ShaderMaterialDef
/** A material asset (`import m from './x.material'`) — one shared instance. */
 | MaterialHandle
/** A code-level Material instance — valid at runtime; the editor shows it read-only. */
 | Material;
/** The data forms of MaterialDef (everything but a live instance / handle). */
export type MaterialData = Exclude<MaterialDef, MaterialHandle | Material>;
/** Push one parameter into a live material. Textures load asynchronously — the returned promise
 *  settles once the value is applied (immediately for scalars). */
export declare const applyMaterialParam: (material: Material, name: string, value: MaterialParamValue | null) => Promise<void>;
/** Build a live Material from a data def. Resolves once every texture it names has loaded. */
export declare const createMaterialFromData: (def: MaterialData) => Promise<Material>;
/**
 * A material asset: the default export of a `*.material.ts` file. `load()` yields ONE shared
 * `Material` (cached); scene files hand the handle to `material:` and the loader resolves it.
 * The editor edits the asset live through `setParam` / `reset` — every node the handle was
 * applied to follows (`_users`).
 */
export declare class MaterialHandle {
    def: MaterialData;
    private _instance;
    private _loading;
    /** Every (node, slot) this handle was applied to through a scene — the editor re-assigns them
     *  when the asset's shader changes. */
    readonly _users: Set<{
        node: Node;
        slot: number;
    }>;
    constructor(def: MaterialData);
    /** The shared material instance (built on first use). */
    load(): Promise<Material>;
    /** The live instance, if built yet. */
    get material(): Material | null;
    /** Editor: assign this material to `node`'s `slot`, remembering the user. */
    _applyTo(node: Node, slot: number): Promise<Material>;
    /** Editor: one parameter value, applied live to the shared instance (a texture loads in). */
    setParam(name: string, value: MaterialParamValue | null): void;
    /** Editor: replace the whole definition (a shader/kind switch) — rebuilds the instance and
     *  re-assigns every user. */
    reset(def: MaterialData): Promise<Material>;
}
/** Resolve any `material:` value to a live Material (a handle's shared instance, a data def's
 *  fresh one, a code instance as is). */
export declare const resolveMaterialDef: (def: MaterialDef) => Promise<Material>;
/** Resolve and assign a `material:` value to one slot of a node (tracking handle users). */
export declare const assignMaterialDef: (node: Node, slot: number, def: MaterialDef) => Promise<Material>;
/**
 * Define a material as data — the default export of a `*.material.ts` file. Import it into scene
 * files (`material: handle`) or code (`const m = await handle.load()`).
 */
export declare const defineMaterial: (def: MaterialData) => MaterialHandle;
export {};
