import { Texture } from "./Texture";
import { Node } from "./Node";
import type { Scene } from "./Scene";
/** The level's bake / load options: `bake()`'s second argument (an object literal, copied into the def as written). */
export type LightmapOptions = {
    /** A DEBUG multiplier on the atlas' lux (default 1): the atlas is physical, so this is a knob for looking,
     *  not a look. */
    lightScale?: number;
    /** FOR THE BAKE: the radiance in cd / m² of emission 1.0 on this level (emissive factor x strength x map) - every lit
     *  region of an emissive surface bakes as a rectangle lamp. An imported pack's emission is a LOOK, tuned for the eye;
     *  this is where the level says what its panels really give: a 1.3 m ceiling panel of ~8000 lm is ~1600 nits. Default:
     *  what the camera makes of 1.0 (`1.2 x 2^EV100`). 0 = emissive surfaces light nothing. The CLI's `--emissive-nits`
     *  wins over it. A `Material.lit` glow with `emissiveNits` of its own emits those instead. */
    emissiveNits?: number;
    /** `false` = the emissive surfaces light NOTHING in the bake - the level is lit by its lamps (a `kind: 'point'` light
     *  with a `bakeArea` next to every panel, the Unity packs' way) and the panels are decoration; `emissiveNits` then only
     *  says how bright their glow is DRAWN (scene-referred: nits through the camera's exposure). Default true. The
     *  OVERRIDE over every surface's own switch (`Material.lit`'s `emissiveBake`, a GLB material's extras
     *  `{"lecodes":{"emissiveBake":false}}`), which vetoes one material while the rest still light the level. */
    emissiveBake?: boolean;
    /** FOR THE BAKE: materials that let light THROUGH them, by their glTF name (`"name*"` = every name with that start):
     *  the share of a shadow ray that passes, tinted by the material's base colour x map - an awning's warm, patterned light
     *  on the sand. The surface itself stays opaque: baked, drawn as before, a real-time shadow caster.
     *  A number = the share that goes STRAIGHT through (the gaps of a weave: it draws the map's picture on the ground);
     *  `{ through, diffuse }` adds the share the fibres SCATTER - the cloth's underside glows like a matte panel and lights
     *  what is under it by the solid angle it fills, with no picture. Dense canvas: `{ through: 0.08, diffuse: 0.25 }`. */
    transmit?: Record<string, LightmapTransmit>;
    /** FOR THE BAKE: CUBES BY NAME — regular expressions (ECMAScript, case-sensitive) searched in every record's key
     *  (`<node key>@<ordinal>`: `"SM_pipe"` takes every pipe node, `"@1$"` the second node primitive of each): a record that matches
     *  leaves the atlas like a small or thin one — an occluder lit by ambient cubes baked where it stands — whatever its size
     *  or charts. Added to the CLI's `--cube` patterns (both apply). */
    cube?: string[];
};
/** one `transmit` entry (LightmapOptions.transmit): the straight share, or both shares */
export type LightmapTransmit = number | {
    through?: number;
    diffuse?: number;
};
export type LightmapInfo = {
    size: number;
    texel: number;
    /** Atlas pages the bake took (`light` / `aux` list them in order). */
    pages: number;
    /** keys applied / keys in the file / registered statics without a rect */
    applied: number;
    total: number;
    missing: string[];
};
/** The bake's files as `bake()` reads them off the `.bake` manifest at compile time — each one staged like an asset()
 *  (every name in the manifest is relative to the `.bake`'s folder). Written by the macro, never by hand. */
export type LightmapFiles = {
    /** The `.bake` (the manifest) — null until `lecodes lightmap bake` has written it: the level then runs unbaked. */
    data: string | null;
    /** Project-relative path of the `.bake`, always set: what the messages name, and where `lecodes lightmap bake` writes. */
    path: string;
    /** The irradiance atlas (`<stem>-light[_n].ktx2`), every page in order. */
    light: string[];
    /** The aux atlas (`<stem>-aux[_n].ktx2`: sun / sky visibility + light direction), pages like `light`. */
    aux: string[];
    /** DEBUG: the direct-light-only pages a `--split` bake wrote (`<stem>-direct[_n].ktx2`), for the "direct" view. */
    direct?: string[];
    /** DEBUG: the bounce-only pages of a `--split` bake (`<stem>-indirect[_n].ktx2`), for the "indirect" view. */
    indirect?: string[];
    /** The reflection probes (`<stem>-probes.ktx2`), when the bake placed some (`lecodes lightmap bake --probe-spacing`). */
    probes?: string;
    /** THE LIGHT GRID for movers (`<stem>.lgrid`, `lecodes lightmap bake --volume`): every node a Physics aspect or a
     *  CharacterController moves (and what code marks with `Lightmap.track`) takes its ambient light from the bake at the
     *  place it is at, whatever its shader. Absent = movers keep the scene's IBL. */
    volume?: string;
    /** THE PACKED LIGHTMAP UV1 (`<stem>-uv1.bin`): the bake packs every mesh's lightmap charts into a square of their own
     *  and its rects map that uv1 — the engine swaps it into the models' TEXCOORD_1 before the rects go on. */
    uv1?: string;
    /** THE STATIC LEVEL CACHE (`<stem>.static`, gl/Statics.ts): the snapshot `lecodes static` wrote beside the bake; the macro
     *  stages it when it exists, and `load()` rebuilds the level's statics from it when its digest still matches. */
    statics?: string;
};
/** What `bake('<path>.bake', options)` compiles to — the files of the bake and the level's options in one literal:
 *  `env.lightmap` in a scene file, `Lightmap.load`'s argument in a hand-built scene. */
export type LightmapDef = LightmapFiles & LightmapOptions;
/** The lightmap material's data views (`Lightmap.debug`); "direct" / "indirect" bind a `--split` bake's pages instead. */
export type LightmapDebugMode = "off" | "irradiance" | "albedo" | "normal" | "shadingNormal" | "share" | "skyVis" | "atlas" | "direction" | "lux" | "relief" | "direct" | "indirect" | "probe" | "probeMap" | "skyPath" | "probePath";
export type LightmapDebugParams = {
    /** `lux`: the false-colour ramp's log10 range (default 0..5, i.e. 1 lux .. 100 000). */
    luxRange?: [number, number];
};
/** What `Lightmap.probe` answers: the baked texel under a screen point. */
export type LightmapProbe = {
    /** the bake's record (`<key>@<ordinal>`) whose rect holds the texel; "" when none does */
    key: string;
    entity: number;
    node: string;
    material: string;
    page: number;
    /** The texel's column / row on its page. */
    texel: [number, number];
    uv1: [number, number];
    world: [number, number, number];
    distance: number;
};
/** `Lightmap.add`'s options */
export type LightmapAddOptions = {
    /** Bake it as AMBIENT CUBES instead of atlas texels: an occluder (its shadow and bounce stay in the atlas) whose own
     *  light is baked where it stands — the way the bake treats small and thin objects (`--min-texels`, `--thin-texels`),
     *  here by hand: a pipe run, a fence, a prop whose charts show their seams. A long one takes a slab of cubes per metre
     *  (`--object-slab`). Default false. */
    cube?: boolean;
};
/** a small static's light where it stands (creator-bake objects.h): its SLABS along `axis` (0 x, 1 y, 2 z; its bounds run
 *  from `from` to `to` along it) — one for a small one, round(length / objectSlab) for a long one — and per slab per side
 *  of its box (+x -x +y -y +z -z) the irradiance rgb in lux + the sky visibility; probes = a, b, a's weight (-1 = none,
 *  -2 = the sky) */
export type BakeObjectLight = {
    at: number[];
    axis: number;
    from: number;
    to: number;
    cubes: number[][][];
    probes: number[];
};
/** a RECORD of the .bake: a registered node's key, or `<key>@<ordinal>` for one mesh of a model (creator-bake atlas.h) */
export type BakeInstance = {
    key: string;
    receiver: boolean;
    small?: boolean;
    light?: BakeObjectLight;
    page?: number;
    rect?: number[];
    st?: number[];
};
type BakeProbes = {
    file: string;
    size: number;
    levels: number;
    count: number;
    oct: number;
    tile: number[];
    perRow: number;
    atlas: number[];
    spacing: number;
    layout: "rooms" | "grid";
    /** the block size of the pages' probe maps (atlas texels) and the range their records decode with: lo xyz, size xyz */
    map: number;
    encode: number[];
    positions: number[][];
    boxes: number[][];
    /** per probe: its open share of the sphere (0 = a room, over 0.15 = under the sky) */
    sky: number[];
};
export type BakeData = {
    version: number;
    size: number;
    pages: number;
    texel: number;
    lightScale: number;
    texels?: number;
    light: string[];
    aux: string[];
    direct?: string[];
    indirect?: string[];
    probes?: BakeProbes | null;
    /** the light grid (creator-bake volume.h): its file and lattice */
    volume?: {
        file: string;
        n: number[];
        origin: number[];
        cell: number[];
        valid: number;
    } | null;
    /** the packed lightmap uv1 the rects map (creator-bake atlas.h), null = the models' own */
    uv1?: string | null;
    sun?: {
        direction: number[];
        color: number[];
        lux: number;
    } | null;
    sunMap?: boolean;
    sunMapLevels?: number;
    mips?: number;
    levelMap?: boolean;
    cutMap?: boolean;
    emissiveNits?: number;
    instances: BakeInstance[];
};
/** What `Lightmap.prepare` hands `apply`: the bake read and its pages loaded. */
export type LightmapPrepared = {
    def: LightmapDef;
    data: BakeData;
    n: number;
    light: Texture[];
    aux: Texture[];
    probes: number;
    probeAtlas?: Texture;
    t: number[];
};
export declare class Lightmap {
    /** True while `lecodes lightmap bake` runs the app — skip menus and build the scene straight away. */
    static get baking(): boolean;
    private static entries;
    private static ordinals;
    private static warned;
    /** The bake bound last (`load`): what `probe` reads rects from. */
    private static bound;
    /** Register static geometry — a Model, a Mesh, a Terrain's node, or any node whose subtree holds them. Statics are
     *  both receivers and occluders in the bake (a model without lightmap UVs, or with materials the lightmap shader
     *  declines — alpha cards — is an occluder alone; a terrain is ONE rect, built with `Material.terrainLightmap()`).
     *  `key` names the entry in the .bake (default: the node's name + a running number, `container#3`); pass one when
     *  names are not stable. `{ cube: true }` bakes it as ambient cubes instead of atlas texels (`LightmapAddOptions`). */
    static add(node: Node, key?: string, options?: LightmapAddOptions): Node;
    private static next;
    private static movers;
    private static volumeOn;
    /** A MOVER takes its ambient light from the level's baked LIGHT GRID (the bake's `.lgrid`) at the place it is at,
     *  every frame — whatever its shader: the standard glTF one or a custom lit material. Every Model / Mesh under `node`
     *  is marked (a character, a weapon with its parts). A scene file does this itself for every node a Physics aspect or
     *  a CharacterController moves; call it for what CODE spawns — an enemy, a pickup, a projectile. `on = false` hands
     *  the subtree back to the scene's IBL. Safe before the level's bake has loaded. */
    static track(node: Node, on?: boolean): void;
    private static loadVolume;
    /** THE PACKED UV1 the bake's rects map (the .bake's `uv1`), into the host BEFORE any rect is applied: the host swaps it
     *  into the models' TEXCOORD_1 as their rects go on. A bake without one clears the last (the models' own uv1 back).
     *  False = the bake needs it and it cannot be had - its rects would read the wrong texels. */
    private static loadUv1;
    /** Forget every registration (a scene rebuild). */
    static clear(): void;
    /** THE MOVERS' SUN SHADOWS ON THE BAKED STATICS (a bot, a barrel, the player's rifle darkening the ground under
     *  it): the lightmap shader reads the real-time shadow map and the bake's sun map for it, per pixel. Off, a baked
     *  surface takes no real-time shadow at all — the cheapest lighting tier (some 4 ms of a 16 ms 720p frame on an
     *  integrated GPU, the yard 2026-09-26); a mover still shades ITSELF and the other movers. Live: it rebinds the
     *  level's material instances at once. */
    static get moverShadows(): boolean;
    static set moverShadows(on: boolean);
    private static _moverShadows;
    /** The loaded bake's sun (TO the sun ×3, its illuminance rgb, the sun map's levels), null without a sun map. */
    private static sunArgs;
    private static applySun;
    /** Apply a bake — or, under `lecodes lightmap bake`, run it. `def` is what `bake('<path>.bake', options)` compiled
     *  to (a scene file's `env.lightmap`). Resolves to null when nothing was applied (no bake yet, a host without the
     *  feature, bake mode). */
    private static scene;
    /** `load` in two halves (the static level cache binds records as it clones, so the pages must be in BEFORE the
     *  statics build): `prepare` reads the bake, swaps the uv1 in, loads the pages / probes and sets the level-wide
     *  options; `apply` binds the rects of the statics the SDK registered, then the light grid. */
    static prepare(scene: Scene, def: LightmapDef): Promise<LightmapPrepared | null>;
    /** The bake's page texture ids, light / aux interleaved per page — what the static level cache binds with. */
    static pageIds(p: LightmapPrepared): Uint32Array;
    static apply(p: LightmapPrepared): Promise<LightmapInfo | null>;
    /** Bind a bake to the level: the statics registered so far take their rects, the movers the light grid. */
    static load(scene: Scene, def: LightmapDef): Promise<LightmapInfo | null>;
    /** The bake's `<key>@k` records by their node key: a model's meshes (k = the primitive's ordinal in its file). */
    private static recordsOf;
    /** Switch every lightmapped surface to a DATA view (or back with `"off"` / 0). Level-wide, instant —
     *  except "direct" / "indirect", which load that page set the first time (a bake made with `--split`). */
    static debug(mode: LightmapDebugMode | number, params?: LightmapDebugParams): void;
    /** Bind another page set of the bound bake to every surface (the "direct" / "indirect" views). */
    private static show;
    private static balls;
    /** DEBUG: a mirror ball at every reflection probe of the bound bake (`on`), or none (`off`) — a ball reflects the
     *  probes around its point unoccluded (at a probe's own position that is the probe itself), so a probe inside a
     *  wall, a black one or a leak across a wall shows at a glance. Metallic, roughness 0; view "probe" shows the
     *  probes alone. */
    static debugProbes(on: boolean, radius?: number): number;
    /** The view names in `lightmapDebug`'s order — for a knob that cycles them. */
    static get debugModes(): readonly LightmapDebugMode[];
    /** The baked texel under a screen point (logical px): its record key, page and texel column / row,
     *  so the value can be looked up in the bake's debug layers (`lecodes lightmap inspect`). null when
     *  nothing baked is under the point or the host has no triangle pick. */
    static probe(screenX: number, screenY: number): LightmapProbe | null;
    /** A material's colour uniform as "#rrggbbaa" (the float4 uniform path sets its alpha); white without one. */
    private static colorUniform;
    /** The lightmap material for a static Mesh, from whatever lit material it carried (colour, map, roughness, metallic)
     *  — and its GLOW, so a glowing Mesh looks the same before and after the bake applies: `emissive` (linear) becomes the
     *  lightmap material's `emissiveFactor` at strength 1; its own `emissiveNits` go over with `emissiveOwn` 1, which the
     *  level-wide write (`lightmapSetOptions`) leaves alone. A glow without nits takes the level's, like a GLB panel:
     *  screen-referred under a level of 0 nits, else emission x the level's nits through the exposure — the same as
     *  before the bake when the level's nits are the camera's (the default). */
    private static meshMaterial;
    private static bake;
}
export {};
