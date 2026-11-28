import { type ColorInput } from "../core/color";
import { type FetchResponse } from "../runtime/fetch";
import { Texture } from "./Texture";
import type { Canvas } from "../canvas/Canvas";
type UniformValue = string | Texture | number | boolean | number[] | Float32Array | null;
export type MaterialColorOptions = {
    color?: ColorInput;
    map?: Texture | Canvas | null;
};
/** How a stencil test / write on a material compares and what it writes. `test` runs against the
 *  scene's stencil buffer (`Scene.stencil` must be on); the ops say what the buffer gets when the
 *  fragment passes / fails the stencil test / fails the depth test (`replace` writes `ref`). */
export type StencilTest = "always" | "never" | "less" | "lessEqual" | "greater" | "greaterEqual" | "equal" | "notEqual";
export type StencilOp = "keep" | "zero" | "replace" | "increment" | "decrement" | "invert";
export type MaterialStencil = {
    /** Write the stencil buffer at all. Default `false`. */
    write?: boolean;
    /** The reference value, 0..255. Default 0. */
    ref?: number;
    /** Default `"always"`. */
    test?: StencilTest;
    onPass?: StencilOp;
    onFail?: StencilOp;
    onDepthFail?: StencilOp;
    readMask?: number;
    writeMask?: number;
};
/** Render state a material instance can override at run time (Filament keeps the defaults in the
 *  shader package; these are per-instance overrides on top). */
export type MaterialStateOptions = {
    /** Test against the scene's depth buffer. `false` draws over everything already drawn — an
     *  editor gizmo, a marker that must never hide behind a wall. Pair it with a high
     *  `Mesh.renderPriority` so nothing drawn later covers it. Default `true`. */
    depthTest?: boolean;
    /** Write to the depth buffer. Leave it on for something drawn over the scene whose own parts must
     *  still occlude each other (a gizmo's cone in front of its shaft). Unset = the shader's default
     *  (on for opaque, off for a blended one). */
    depthWrite?: boolean;
    /** Draw both faces (no back-face culling): a plane seen from behind, a ribbon, cloth, a flat
     *  marker. Default `false` = the shader's culling (back faces dropped). */
    doubleSided?: boolean;
    /** A stencil test / write for this material — see `MaterialStencil`. The selection-outline
     *  recipe: the object writes `{ write: true, ref: 1, onPass: "replace" }`, and a slightly larger
     *  copy of it draws with `{ test: "notEqual", ref: 1 }` + `depthTest: false` in `renderPriority` 7. */
    stencil?: MaterialStencil;
};
/** @deprecated the name before doubleSided / stencil joined it — the same type */
export type MaterialDepthOptions = MaterialStateOptions;
/** `Material.unlit` options. */
export type UnlitMaterialOptions = MaterialColorOptions & MaterialStateOptions & {
    /** Alpha-blend this material instead of drawing it opaque. Opaque is the default: a blended draw
     *  writes no depth, is sorted back-to-front and casts no shadow, which is rarely what a flat
     *  colour wants. Turn it on for anything that must show what is behind it — a glass pane, a
     *  fading marker, a sprite whose texture has cut-out alpha. Only then does `color`'s own alpha
     *  (`"#ffffff80"`) mean anything; the opaque material has no alpha channel at all. */
    transparent?: boolean;
};
/** `Material.decal` options — the projected-decal material a `DecalSet` draws with. */
export type DecalMaterialOptions = {
    /** The atlas (a `DecalSet`'s `sheet` cuts it into cells). */
    map?: Texture;
    /** A tangent-space normal atlas (same cell grid; +X = the image's right, +Y = its top; LINEAR —
     *  `Texture.fromPixels(…, { srgb: false })`). Turns the decal into a RELIEF decal: instead of
     *  painting a colour it bends the surface's lighting, so a footprint or a dent shows on any
     *  surface without a colour of its own. With `map` too, the colour multiplies in (a crater
     *  darkens by the map's alpha). The sun term applies in shadow as well (no shadow read). */
    normalMap?: Texture;
    /** Relief strength — the normal map's xy scale. Default 1. */
    bump?: number;
    /** Soft fraction (0..1) of the box's half depth at both ends. Default 0.3. */
    edge?: number;
    /** Cosine of the surface angle past which the decal fades (0.3 ≈ 72°); 0 = project onto
     *  anything. Default 0.3. */
    angleFade?: number;
    /** HDR boost of the image (0 = none). */
    emissive?: number;
};
/** `Material.particles` options — the default point-sprite material for particle systems. */
export type ParticlesMaterialOptions = {
    /** Sprite texture — a single image or a flipbook sheet of frames. Unset = soft round dot. */
    map?: Texture | null;
    /** Flipbook grid: `N` = an N×N sheet, `[cols, rows]` = a non-square one. Frames run
     *  left-to-right, top-to-bottom; drive the index via `particles.frame`. Default 1. */
    sheet?: number | [number, number];
    /** Extra brightness multiplier for a glow look (0 = off). */
    emissive?: number;
    /** (`render` quad / stretch) a second sheet on the same grid, ADDED as `emissiveMap × emissiveColor`
     *  — keyed by `map`'s alpha, not tinted by the particle colour. A fireball = a smoke `map` whose
     *  colour curve goes dark + a fire `emissiveMap` that keeps glowing while alpha lasts. */
    emissiveMap?: Texture | null;
    /** Multiplier for `emissiveMap`; an `[r, g, b]` array may exceed 1 (HDR glow). Default 0 (off). */
    emissiveColor?: ColorInput;
    /** (`render` quad / stretch) crossfade each flipbook frame into the next by the fractional frame
     *  index instead of snapping — smooth sheet playback at any frame rate. Default false. */
    frameBlend?: boolean;
    /** Compositing: `"alpha"` (default — smoke, dust) or `"add"` (fire, sparks, magic). */
    blend?: "alpha" | "add";
    /** Soft radial falloff toward the sprite edge. Defaults to true without a map, false with one. */
    soft?: boolean;
    /** Soft particles: fade each sprite out over this many metres as it cuts into the scene geometry
     *  behind it (Unity's "Soft Particles Factor"), so smoke and dust no longer slice through the
     *  ground and walls with a hard edge. 0 = off (default). Reads the scene's depth buffer, which the
     *  engine keeps bound while any soft system is on screen — the extra depth pass is only paid then.
     *  Filament hosts (desktop / web / Android / Apple); web-lite draws such sprites unfaded. */
    depthFade?: number;
    /** How each particle is drawn: `'point'` (default — GPU point sprites, cheapest), `'quad'`
     *  (real camera-facing quads — no driver size cap, geometric rotation), or `'stretch'`
     *  (quads stretched along velocity — sparks, rain, speed streaks). `'ribbon'` is what `Trail`
     *  uses internally. */
    render?: "point" | "quad" | "stretch" | "ribbon";
    /** (`render: 'stretch'`) extra sprite length in world units per unit of speed:
     *  length = size + stretch·|velocity|. Default 0.05. */
    stretch?: number;
};
/** `Material.lit` options — PBR scalars on top of the color/map pair, and the surface's own glow. */
export type LitMaterialOptions = MaterialColorOptions & MaterialStateOptions & {
    /** Perceptual roughness, 0 (mirror) … 1 (matte). Unset = the shader's default. */
    roughness?: number;
    /** Metallic factor, 0 (dielectric) … 1 (metal). Unset = the shader's default. */
    metallic?: number;
    /** The surface's GLOW, added on top of its lit colour: a ceiling panel, a screen, a sign. Any colour (sRGB, like
     *  `color`); an `[r, g, b]` array may go past 1 — an HDR colour, its hue in sRGB and the excess a linear multiplier
     *  (`[4, 3.6, 3]` = `[1, 0.9, 0.75]` four times as bright). Unset = no glow. */
    emissive?: ColorInput;
    /** The glow's luminance in cd / m² (nits) for `emissive` 1.0 — `#ffffff` at 1600 is a typical ceiling panel. Set,
     *  the glow is drawn SCENE-referred: through the camera's exposure, as bright as the light it gives the room in a
     *  bake. Unset (or 0) = SCREEN-referred: the colour is drawn as it is whatever the exposure, and a bake counts it at
     *  the level's `emissiveNits` (what the camera makes of 1.0 unless the level says otherwise). */
    emissiveNits?: number;
    /** `false` = decoration: the glow is drawn, but a lightmap bake does not light the level with it (Unity's "Global
     *  Illumination: None") — the level's lamps do. Default true: a glowing static lights the level like a lamp. The
     *  level-wide `bake('…', { emissiveBake: false })` overrides it for every surface. */
    emissiveBake?: boolean;
};
export declare class Material {
    readonly shader: FetchResponse | "unknown";
    readonly uniforms: Record<string, UniformValue>;
    private _colorKey;
    constructor(shader: FetchResponse | Handle | number);
    /** Set a uniform (chainable). */
    set(key: string, value: UniformValue): this;
    set color(c: ColorInput);
    /** Depth test against the scene (write-only; see `MaterialDepthOptions`). A host that predates
     *  the call leaves the material as the shader has it. */
    set depthTest(on: boolean);
    /** Depth write (write-only; see `MaterialStateOptions`). */
    set depthWrite(on: boolean);
    /** Both faces drawn (write-only; see `MaterialStateOptions`). */
    set doubleSided(on: boolean);
    /** The stencil test / write (write-only; `null` = back to none). See `MaterialStencil`. */
    set stencil(s: MaterialStencil | null);
    set map(value: Texture | Canvas | null);
    /** The material an instance handle is of; a host that carries none under `name` is an error naming it. */
    private static _builtin;
    /** PBR lit material. `emissive` / `emissiveNits` / `emissiveBake` are its glow (`LitMaterialOptions`); the uniforms
     *  are written only for a material that asks for a glow, so a plain lit material never names them. */
    static lit(options?: LitMaterialOptions): Material;
    /** Unlit (flat) material — opaque unless `transparent` asks for alpha blending. */
    static unlit(options?: UnlitMaterialOptions): Material;
    /** Default particle material — camera-facing point sprites with tint/opacity/rotation/flipbook
     *  driven by the particle curves. Uniforms all default to 0 on a fresh instance, so every look
     *  knob is primed here; JS writes after construction override them. */
    static particles(options?: ParticlesMaterialOptions): Material;
    /** Projected-decal material (`DecalSet`): samples the atlas where the decal's box meets the opaque
     *  scene behind it. Blended, no depth write, no shadows — the engine keeps the scene depth bound
     *  while a set with live decals is on screen. */
    static decal(options?: DecalMaterialOptions): Material;
    /** Material that samples a VideoPlayer's texture. */
    static video(map?: Texture): Material;
    /** The lightmap material (engines/bake): a lit PBR material whose whole DIFFUSE light is the
     *  baked irradiance atlas on UV1 (`lightmapLight`, lux) — the real-time sun, lamps and diffuse IBL do not
     *  touch it; the specular IBL stays, occluded by the baked sky visibility. Models take it through
     *  `Model.load(…, { lightmap: true })`; a static Mesh gets one from here. Parameters use gltfio's names
     *  (`baseColorFactor`, `baseColorMap`, `roughnessFactor`, `metallicFactor`) plus `lightmapLight`, `lightmapAux`,
     *  `lightmapST`, `lightScale` (the level-wide value `Lightmap.load` sets) and the debug view knobs. */
    static lightmap(): Material;
    /** `Material.lightmap()`'s masked twin (`blending: masked`, same shader and parameters): what the engine
     *  gives a lightmapped model's alpha-MASK materials. The cutoff comes from the glTF material. */
    static lightmapMasked(): Material;
    /** THE LIGHTMAP SHADER TIER, engine-wide: `"full"` = the target's own blob (desktop: the bicubic atlas fetch, eight
     *  probe corners, the sun's highlight on metal), `"lite"` = the blob the phones ship (bilinear fetch, one probe
     *  corner, no sun highlight; the movers' shadows on the statics stay) — on an integrated GPU some 30 % less per
     *  pixel on a baked level, the picture a phone shows. Read when a lightmap material is FIRST made, which
     *  `Model.load({ lightmap })` does once per world: set it BEFORE the level loads (a graphics preset applied at
     *  boot, like `Texture.maxSize`); a change afterwards takes the next level. A host without the lite material
     *  (a phone: its own blob is that shader already) takes the full one. */
    static lightmapShading: "full" | "lite";
    /** The lite tier's instance, or — said once — that this host has none and the full shader is used. */
    private static _liteTier;
    private static _liteWarned;
    /** The terrain splat material (docs/terrain-plan.md §1.5): four albedo (+ normal-map) layers blended by
     *  a control map on the terrain's own grid, per-layer `tiling` (metres per repeat) / `roughness` /
     *  `normalScale` / `triplanar`. `Terrain` builds and owns one per terrain; the uniforms are primed here so an
     *  unset layer is white. Lit real-time; a BAKED terrain takes `Material.terrainLightmap()`. */
    static terrain(): Material;
    /** `Material.terrain()` for a BAKED terrain (terrain-lightmap.mat): the same layers and uniforms, shaded like
     *  `Material.lightmap()` — the whole diffuse light is the baked atlas on the terrain's UV1 (one rect), which
     *  `Lightmap.load` binds. A scene file's `terrain:` node that is a lightmap static is built with it; without a
     *  bound bake it draws black, like any lightmapped static. No reflection probes (the sampler budget): it reflects the
     *  sky through the baked sky visibility. */
    static terrainLightmap(): Material;
    private static _lmTemplate;
    private static _lmMaskedTemplate;
    /** The FOLIAGE tier's BARK (`Model.load(…, { foliage })`, see `Foliage`): the opaque material a vegetation model's
     *  trunks, limbs and stems take — lit by the sky and the real-time sun, swaying in the wind, bending away from
     *  benders, thinning out with distance, with a per-copy tint. glTF parameters like `Material.lightmap()` plus
     *  `wind` / `sway` / `fade` / `benders`, which the engine writes itself. */
    static foliage(): Material;
    /** The CARDS of a crown (`Model.load(…, { foliage: 'tree' })`): what a vegetation model's alpha-MASK materials take
     *  — leaves and needles lit per vertex on the crown's hull normal by the sky and the real-time sun, with the
     *  sun's shadow per pixel. Ground cover takes `Material.grass()` instead. */
    static foliageCards(): Material;
    /** GROUND COVER (`Model.load(…, { foliage: 'grass' })`): the cards of grass, ferns, heath — the plant that IS the
     *  ground's surface. The same wind as `Material.foliage()`, lit by the terrain it stands on: the ground's baked
     *  ambient and sun share under it, the soil's colour at its base. A crown (`'tree'`) reads nothing from the ground. */
    static grass(): Material;
    /** A tree's far IMPOSTOR (`Model.load(…, { foliage: 'tree' })`): the material of the camera-facing quad
     *  lecodes-assets bakes into a tree's GLB as its last LOD level — an atlas of views of the tree (a grid of azimuths ×
     *  elevation rows, or a hemi-octahedron; albedo, normal, baked sky visibility) lit per pixel like the crown's cards.
     *  The engine picks it for the material whose extras carry `lecodes.impostor` and writes `impostorGrid` /
     *  `impostor` from them. */
    static foliageImpostor(): Material;
    /** the glTF-side identity values every provider-handed material starts from */
    private static _glbDefaults;
    private static _lightmapDefaults;
    private static _folTemplate;
    private static _folCardsTemplate;
    private static _grassTpl;
    private static _folImpostorTpl;
    private static _glbTemplate;
    /** Shadow-catcher material (transparent except where shadows fall). */
    static shadow(color?: ColorInput): Material;
    /** Load a custom compiled shader (.mat URL) as a material. */
    static load(url: string): Promise<Material>;
}
export {};
