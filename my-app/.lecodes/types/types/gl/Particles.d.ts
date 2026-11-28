import type { Vec3Like } from "../math/vec";
import type { Geometry } from "./Geometry";
import { Material, type ParticlesMaterialOptions } from "./Material";
import { Node } from "./Node";
import { type ParticleColor, type ParticleGround, type ParticleNoise as Noise, type ParticleShape as Shape, type ParticleValue, type Range, type VelocityOverLife, type VelocityValue } from "../core/particlesConfig";
export { _particleTags, CurveBuilder, ColorCurveBuilder, curve, colorCurve, type ParticleValue, type ParticleColor, type VelocityOverLife, type ParticleGround, } from "../core/particlesConfig";
export type ParticlesOptions = ParticlesMaterialOptions & {
    /** Draw every particle as this mesh — lit, tumbling 3D debris (shell casings, rubble, leaves,
     *  shrapnel) in one draw call. The system switches to the mesh render mode; the default
     *  material becomes `Material.lit()` (pass `material` for color/roughness/metallic — the
     *  sprite look options are ignored). `size` scales the mesh (default 1); `rotation`/`opacity`/
     *  `frame` don't apply. See `angularVelocity` and `ground`. */
    mesh?: Geometry;
    /** (mesh) Spin, radians per second about the particle's own axes — a vector, or a per-component
     *  `{ min, max }` range randomized at spawn. Particles are born in the emitter's orientation. */
    angularVelocity?: Vec3Like | {
        min: Vec3Like;
        max: Vec3Like;
    };
    /** A ground plane the particles bounce on and come to rest on (any render mode); `null`
     *  disables it. */
    ground?: ParticleGround | null;
    /** Custom draw material. Unset = the default point-sprite material, configured by the
     *  `ParticlesMaterialOptions` sugar (map/sheet/emissive/blend/soft) — which is ignored
     *  when an explicit material is passed. */
    material?: Material;
    /** Particle pool capacity (default 1000). */
    maxParticles?: number;
    /** Particles emitted per second. */
    rate?: number;
    /** Simulation space. `'local'` (default) — particles ride the node's transform; `'world'` —
     *  each particle stays where it was born as the emitter moves on (trails: drift smoke, mud,
     *  wake). Switching at runtime resets live particles. */
    space?: "local" | "world";
    /** Fraction (usually 0..1) of the emitter's own velocity added to each particle at spawn —
     *  smoke "thrown" off a moving car. Takes effect with `space: 'world'`. */
    inheritVelocity?: number;
    /** Particles emitted per world unit the emitter MOVES, on top of `rate`, with spawn points
     *  spread evenly along the path — trail density independent of speed, no per-frame clumps.
     *  Meant for `space: 'world'`. */
    rateOverDistance?: number;
    /** Spread those spawn points along a CURVE through the emitter's recent path instead of the
     *  straight line between where it was last frame and where it is now. A straight line cuts the
     *  corner by however far the path bows inside one frame, which grows with the frame TIME — so a
     *  fast curving emitter looks faceted, and looks worse the slower the machine. Default false
     *  (the straight line); costs three stored positions and one curve evaluation per spawn.
     *
     *  The curve needs a point one frame AHEAD, so each frame's spawns are placed provisionally and
     *  nudged into place on the next frame, once it exists. Nothing else observes them in between. */
    smooth?: boolean;
    /** Draw order among blended systems at the same depth — higher draws later, i.e. on top (Unity's
     *  sortingOrder). Systems are depth-sorted by their node, so the emitters of one effect tie and
     *  without this the engine picks who covers whom per frame (smoke popping over a fireball).
     *  Default 0; a fireball wants 2, its smoke 1, a smoke trail -1. */
    order?: number;
    /** Sprites take the light of the PLACE each one is in — the level's baked light grid (the bake's `.lgrid`).
     *  A sprite is unlit: its colour is the picture, which is right for fire and wrong for dust — a puff kicked up
     *  under an awning glows as if it stood in the sun. With `lit` every particle's colour is multiplied by the light
     *  where it is, relative to the level's OPEN ground: exactly the authored colour out in the sun, the ambient's
     *  share of it (tinted the way the shade is) under a roof — per particle, so a trail of puffs laid from the sun
     *  into the shade is lit along its length. Author the colour for the open; nothing else to tune. Without a grid
     *  — a level with no bake, a host that has none — the colours are drawn as authored. Points, quads, stretch and
     *  `Trail`. Default: ON for a sprite that reflects light — neither `blend: 'add'` nor `emissive` above 0 — and off
     *  for one that glows (fire, sparks, a muzzle flash) or brings a `material` of its own; an `emissiveMap` is added
     *  untinted either way, so a fireball's smoke takes the light and its fire keeps burning. Mesh particles are lit by
     *  their material: the grid's light at the EMITTER, one for the whole system. */
    lit?: boolean;
    /** Coarse draw order among ALL blended draws, 0 (first) … 7 (last) — see `Mesh.renderPriority`.
     *  Default 5: meshes sit at 4 and decals at 3, so smoke covers a car's glass and its skid marks
     *  whatever the camera does (the engine's depth sort compares object centres, and an emitter's
     *  centre says nothing about where its cloud is). `order` breaks ties inside one priority. */
    renderPriority?: number;
    shape?: Shape;
    /** Extra velocity over life (radial burst that decays, axis drift) — see `VelocityOverLife`. */
    velocityOverLife?: VelocityOverLife;
    startVelocity?: Vec3Like | VelocityValue;
    /** Downward acceleration, world units/s² — positive pulls particles DOWN (sugar for
     *  `acceleration: [0, -g, 0]`). */
    gravity?: number;
    /** Constant acceleration vector (gravity, wind, …). Wins over `gravity` when both are set. */
    acceleration?: Vec3Like;
    drag?: number;
    lifetime?: Range<number>;
    color?: ParticleColor;
    /** World-unit diameter (alias of custom[0]). Default 1. */
    size?: ParticleValue;
    /** Radians (alias of custom[1]). */
    rotation?: ParticleValue;
    /** Per-particle opacity 0..1 (alias of custom[2]). Default 1. */
    opacity?: ParticleValue;
    /** Flipbook frame index (alias of custom[3]). With `sheet` set and no explicit frame, the
     *  default is one full sheet cycle over each particle's lifetime, starting at `startFrame`. */
    frame?: ParticleValue;
    /** Where the default flipbook cycle begins: `'random'` (default — desynchronized loops like
     *  fire/smoke) or a frame index (`0` plays the sheet in order — explosions, one-shot bursts).
     *  Only shapes the default; an explicit `frame` wins. */
    startFrame?: number | "random";
    noise?: Noise | null;
    /** Fixed random seed for deterministic tests. */
    seed?: number;
};
export declare class Particles extends Node {
    private _material;
    /** Custom curve-param slots (0..3); size/rotation/opacity/frame alias slots 0-3. */
    readonly custom: ParticleValue[];
    constructor(options?: ParticlesOptions);
    /** Emit `count` particles immediately (a burst). */
    spawn(count: number): this;
    private _send;
    set rate(val: number);
    /** `'world'` leaves particles behind where they were born (trails). Switching resets live ones. */
    set space(val: "local" | "world");
    set inheritVelocity(val: number);
    set rateOverDistance(val: number);
    /** Lay a frame's spawns along a curve through the emitter's path, not the straight chord. */
    set smooth(val: boolean);
    set order(val: number);
    /** Colours × the baked light where each particle is — see `ParticlesOptions.lit`. */
    set lit(val: boolean);
    /** Coarse draw order, 0 … 7 — see `Mesh.renderPriority`. Write-only. */
    set renderPriority(v: number);
    set velocityOverLife(v: VelocityOverLife);
    set shape(shape: Shape);
    /** (mesh mode) Replace the particle mesh; live particles keep flying as the new shape. */
    set mesh(g: Geometry);
    set angularVelocity(v: Vec3Like | {
        min: Vec3Like;
        max: Vec3Like;
    });
    set ground(g: ParticleGround | null);
    set startVelocity(val: Vec3Like | VelocityValue);
    /** Positive pulls particles down — sugar for `acceleration = [0, -g, 0]`. */
    set gravity(val: number);
    set acceleration(a: Vec3Like);
    set drag(val: number);
    set seed(val: number);
    set lifetime(val: Range<number>);
    set size(val: ParticleValue);
    set rotation(val: ParticleValue);
    set opacity(val: ParticleValue);
    set frame(val: ParticleValue);
    set color(value: ParticleColor);
    get material(): Material;
    set material(material: Material);
    set noise(noise: Noise | null);
}
/** `Trail` options. The look options (map/sheet/emissive/blend/soft) come from
 *  `ParticlesMaterialOptions`, same as `Particles`. */
export type TrailOptions = Omit<ParticlesMaterialOptions, "render" | "stretch"> & {
    /** Seconds each trail point lives — the trail's length in time. Default 0.5. */
    time?: number;
    /** Strip width in world units; a curve tapers it over each point's life (head → tail).
     *  Default 0.1. */
    width?: ParticleValue;
    /** Minimum emitter movement (world units) between recorded points. Default 0.05. */
    minDistance?: number;
    /** Point capacity (default 128). A spawn that does not fit is DROPPED, so a fast emitter at a
     *  small `minDistance` wants headroom: a sword tip covers metres inside one `time` window. */
    maxPoints?: number;
    /** Follow a CURVE through the emitter's recent path instead of the straight line between frames.
     *  A trail is where this shows most — the strip is the path — and it shows worse the lower the
     *  frame rate, since a longer frame bows further off its own chord. Default false; see
     *  `ParticlesOptions.smooth`. */
    smooth?: boolean;
    /** The strip takes the baked light of the place each of its points is at — `ParticlesOptions.lit`. Smoke and
     *  dust trails. Default as there: on unless the strip glows (`blend: 'add'`, `emissive` above 0). */
    lit?: boolean;
    /** Which way the strip's WIDTH points.
     *
     *  `'camera'` (default) rolls the strip about its own length to stay flat to the viewer — it can
     *  never disappear, which is why it is the default, but it bears no relation to the thing that drew
     *  it. An AXIS (`'x'`/`'y'`/`'z'`) uses that axis of the emitter's own transform, as it was when
     *  each point was laid: on a node riding a sword's blade, `'z'` (the blade) makes the strip the
     *  surface the blade actually swept, and `width` stops being a made-up number — it is the blade. */
    orient?: "camera" | "x" | "y" | "z";
    /** With `orient` on an axis: the floor under the strip's APPARENT width, 0..1 of its real width,
     *  below which it rolls back toward the camera. An honestly oriented strip goes edge-on — and
     *  vanishes — whenever the swing happens in the plane of view; this is the hybrid that keeps it
     *  readable. 0 = never roll (honest, and it will vanish), 1 = always (the same as `'camera'`).
     *  Default 0.4: a sweep still reads as a sweep, and a swing toward the camera still shows. */
    faceCamera?: number;
    color?: ParticleColor;
    /** Opacity along the trail. Defaults to fading the tail out (`curve().to(0)`). */
    opacity?: ParticleValue;
};
/** A ribbon strip that follows this node through the world — sword swings, skid marks, missile
 *  trails. Attach it to (or under) the moving node and just move; points are laid down per
 *  `minDistance` of movement, live for `time` seconds, and the strip stays glued to the node at
 *  its head. Width/opacity/color accept the same curves as `Particles`, evaluated over each
 *  point's life — i.e. along the trail from head (fresh) to tail (dying). */
export declare class Trail extends Node {
    private _material;
    private _rateDistance;
    private _orient;
    private _faceCamera;
    constructor(options?: TrailOptions);
    private _send;
    /** Trail length in seconds — how long each laid-down point lives. */
    set time(val: number);
    set width(val: ParticleValue);
    set opacity(val: ParticleValue);
    set color(value: ParticleColor);
    set minDistance(val: number);
    /** Follow a curve through the emitter's path instead of the straight chord between frames. */
    set smooth(val: boolean);
    set lit(val: boolean);
    /** Which way the strip's width points — see `TrailOptions.orient`. Keeps the current `faceCamera`. */
    set orient(val: "camera" | "x" | "y" | "z");
    /** The hybrid's floor — see `TrailOptions.faceCamera`. */
    set faceCamera(val: number);
    /** Pause/resume laying down points — existing ones still age out, so the trail fades naturally
     *  after e.g. a sword swing ends. */
    set emitting(val: boolean);
    get material(): Material;
}
