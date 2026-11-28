import { type Vec2Like } from "../math/vec";
import { type ParticleColor, type ParticleGround, type ParticleNoise, type ParticleValue, type Range } from "../core/particlesConfig";
import { Node2D } from "./Node2D";
import type { Material2D } from "./Material2D";
import type { Texture2D } from "./Texture2D";
export type ParticleMode2D = "quads" | "points" | "trail";
/** Where particles are born, in the node's local frame.
 *  - `point` at `v` (default the origin);
 *  - `box` between `min` and `max` (a spawn line: give it no height);
 *  - `circle` of `radius` around `center` — a disc, evenly filled; `thickness` 0 = the outline only (a
 *    ring). Gives the launch direction (outward) when `startVelocity` has a speed and no direction;
 *  - `cone` opening along +y from its base of half-width `radius` at `center`: `angle` (half-angle,
 *    radians) flares it, `length` emits that far up the axis too; launches away from the apex.
 *  `thickness` 0 = the outline only, 1 (default) = the whole area. */
export type ParticleShape2D = {
    type: "point";
    v?: Vec2Like;
} | {
    type: "box";
    min: Vec2Like;
    max: Vec2Like;
} | {
    type: "circle";
    center?: Vec2Like;
    radius: number;
    thickness?: number;
} | {
    type: "cone";
    center?: Vec2Like;
    radius: number;
    angle?: number;
    length?: number;
    thickness?: number;
};
/** A start velocity by direction + speed. `dir` launches along a vector, `from` away from a point,
 *  `to` toward one; with none, a sphere / cone `shape` gives the direction, else a random one.
 *  `spread` jitters the direction by up to ± that angle (radians, in the plane). */
export type VelocityValue2D = {
    speed?: Range<number>;
    spread?: number;
} & ({
    from: Vec2Like;
} | {
    to: Vec2Like;
} | {
    dir: Vec2Like;
} | {});
/** Extra velocity over each particle's life, ADDED as a displacement: `radial` along its birth
 *  direction (a burst that decays: `curve(200).to(0)`), `x` / `y` a drift (rising smoke:
 *  `y: curve(60).from(0).to(1)`). See `VelocityOverLife` (3D). */
export type VelocityOverLife2D = {
    radial?: ParticleValue;
    x?: ParticleValue;
    y?: ParticleValue;
};
export type Particles2DOptions = {
    /** The particle image — one picture or a flipbook sheet (`sheet`). Omit = solid squares of `color`. */
    texture?: Texture2D;
    /** The texture's flipbook grid: `N` = N×N, `[cols, rows]`; frames run left-to-right, top-to-bottom.
     *  Default 1. With more than one frame and no `frame`, each particle plays the sheet once over its
     *  life, from `startFrame`. */
    sheet?: number | [cols: number, rows: number];
    /** Blend (+ sampling) — `Material2D.additive()` for fire, sparks, glow. Default alpha. */
    material?: Material2D;
    /** Pool capacity (default 1000). */
    maxParticles?: number;
    /** `'quads'` (default) a rotated square each; `'points'` the same look from a cheaper stream;
     *  `'trail'` one ribbon strip through the particles in spawn order — `size` is its width (pair it
     *  with `space: 'world'` and `rateOverDistance` for a trail behind a moving node). */
    mode?: ParticleMode2D;
    /** Particles emitted per second. */
    rate?: number;
    /** Particles emitted per world unit the emitter MOVES, on top of `rate` (trails; meant for
     *  `space: 'world'`). */
    rateOverDistance?: number;
    /** Lay a frame's distance spawns along a curve through the emitter's path, not the straight chord. */
    smooth?: boolean;
    /** `'local'` (default) — particles ride the node; `'world'` — each stays where it was born as the
     *  emitter moves on. Switching at runtime resets live particles. */
    space?: "local" | "world";
    /** Fraction of the emitter's own velocity given to each particle at spawn (`space: 'world'`). */
    inheritVelocity?: number;
    shape?: ParticleShape2D;
    /** A vector (its length is the speed) or a direction + speed. World units / s. */
    startVelocity?: Vec2Like | VelocityValue2D;
    velocityOverLife?: VelocityOverLife2D;
    /** Downward acceleration, world units/s² — positive pulls toward -y (sugar for
     *  `acceleration: [0, -g]`); negative makes smoke rise. */
    gravity?: number;
    /** Constant acceleration (gravity, wind). Wins over `gravity` when both are set. */
    acceleration?: Vec2Like;
    drag?: number;
    /** Seconds each particle lives. */
    lifetime?: Range<number>;
    color?: ParticleColor;
    /** Diameter in WORLD units (custom[0]). Default 1 — a 2D world is usually pixel-scaled, so set it. */
    size?: ParticleValue;
    /** The particle's spin, radians (custom[1]) — a curve with mode `add` turns it over its life. */
    rotation?: ParticleValue;
    /** 0..1 (custom[2]). Default 1. */
    opacity?: ParticleValue;
    /** Flipbook frame index (custom[3]). */
    frame?: ParticleValue;
    /** Where the default flipbook cycle begins: `'random'` (default) or a frame index. */
    startFrame?: number | "random";
    /** A floor at `height` on the y axis the particles bounce on and rest on; `null` disables it. */
    ground?: ParticleGround | null;
    /** Turbulence; `null` turns it off. */
    noise?: ParticleNoise | null;
    /** Fixed random seed for deterministic tests. */
    seed?: number;
    position?: Vec2Like;
    /** Draw order within a renderPriority — see {@link Node2D.z}. */
    z?: number;
    /** Coarse draw order 0..7, default 4 — see {@link Node2D.renderPriority}. */
    renderPriority?: number;
};
export declare class Particles2D extends Node2D {
    private _texture?;
    private _sheet;
    private _material?;
    private _mode;
    private _startFrame;
    private _frameSet;
    readonly maxParticles: number;
    /** Curve-param slots 0..3, live: size / rotation / opacity / frame alias 0..3. The particle
     *  rotation is `custom[1] = …` (the node's own `rotation` is the emitter's). */
    readonly custom: ParticleValue[];
    constructor(options?: Particles2DOptions);
    private _sendParticles;
    private _send;
    /** Emit `count` particles now, where the emitter is (a burst). */
    spawn(count: number): this;
    /** Live particles right now. */
    get alive(): number;
    /** The particle image; undefined = solid squares of the colour. */
    get texture(): Texture2D | undefined;
    set texture(t: Texture2D | undefined);
    /** The texture's flipbook grid [cols, rows]. Without an explicit `frame` the default cycle follows. */
    get sheet(): [number, number];
    set sheet(s: number | [number, number]);
    /** Blend ({@link Material2D}). Undefined = the default (alpha). */
    get material(): Material2D | undefined;
    set material(m: Material2D);
    /** How particles are drawn — see `Particles2DOptions.mode`. */
    get mode(): ParticleMode2D;
    set mode(m: ParticleMode2D);
    set rate(val: number);
    /** `'world'` leaves particles behind where they were born (trails). Switching resets live ones. */
    set space(val: "local" | "world");
    set inheritVelocity(val: number);
    set rateOverDistance(val: number);
    set smooth(val: boolean);
    set shape(shape: ParticleShape2D);
    set startVelocity(val: Vec2Like | VelocityValue2D);
    set velocityOverLife(v: VelocityOverLife2D);
    /** Positive pulls toward -y — sugar for `acceleration = [0, -g]`. */
    set gravity(val: number);
    set acceleration(a: Vec2Like);
    set drag(val: number);
    set seed(val: number);
    set lifetime(val: Range<number>);
    set size(val: ParticleValue);
    set opacity(val: ParticleValue);
    set frame(val: ParticleValue);
    set color(value: ParticleColor);
    set ground(g: ParticleGround | null);
    set noise(n: ParticleNoise | null);
}
