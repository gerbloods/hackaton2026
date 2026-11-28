import { type ColorInput } from "./color";
import { type Vec3Like } from "../math/vec";
export type Range<T> = T | {
    min: T;
    max: T;
};
export declare const TAG_SHAPE = 1;
export declare const TAG_LIFETIME = 2;
export declare const TAG_RATE = 3;
export declare const TAG_VELOCITY = 4;
export declare const TAG_VELOCITY_RND = 5;
export declare const TAG_ACCELERATION = 6;
export declare const TAG_DRAG = 7;
export declare const TAG_NOISE = 8;
export declare const TAG_SEED = 9;
export declare const TAG_PARAM_CURVE = 10;
export declare const TAG_COLOR_CURVE = 11;
export declare const TAG_SPACE = 12;
export declare const TAG_INHERIT_VELOCITY = 13;
export declare const TAG_RATE_DISTANCE = 14;
export declare const TAG_RENDER_MODE = 15;
export declare const TAG_MESH_GEOMETRY = 16;
export declare const TAG_ANGULAR_VELOCITY = 17;
export declare const TAG_GROUND = 18;
export declare const TAG_VELOCITY_LIFE = 19;
export declare const TAG_ORDER = 20;
export declare const TAG_SMOOTH_PATH = 21;
export declare const TAG_RIBBON_ORIENT = 22;
export declare const TAG_LIT = 23;
/** 0 / 1 — an XY-plane system; the 2D engine sets it itself at creation (CPART_TAG_PLANAR), the SDK never writes it. */
export declare const TAG_PLANAR = 24;
/** RENDER_MODE payloads (CPART_MODE_* in creator-particles.h). */
export declare const MODE_POINTS = 0;
export declare const MODE_QUADS = 1;
export declare const MODE_RIBBON = 2;
export declare const MODE_MESH = 3;
/** The PARAM_CURVE slots the named params alias (custom[0..3]). */
export declare const SLOT_SIZE = 0;
export declare const SLOT_ROTATION = 1;
export declare const SLOT_OPACITY = 2;
export declare const SLOT_FRAME = 3;
export declare class CurveBuilder {
    private _kind;
    private _lo;
    private _hi;
    private _stops;
    constructor(base: Range<number>, mode: "multiply" | "add");
    /** Curve value at birth (t = 0). Must come before any other stop. */
    from(v: Range<number>): this;
    /** Curve value at `t` (0..1 of the particle's life). Stops must be added in ascending t order. */
    via(t: number, v: Range<number>): this;
    /** Curve value at death (t = 1). */
    to(v: Range<number>): this;
    /** The classic opacity envelope: rise over the first `fadeIn`, fall over the last `fadeOut`. */
    fade(fadeIn?: number, fadeOut?: number): this;
    /** The PARAM_CURVE record payload (sans slot): [kind, baseLo, baseHi, n, (t, lo, hi)×n]. */
    get _data(): Float32Array;
}
export declare class ColorCurveBuilder {
    private _lo;
    private _hi;
    private _stops;
    constructor(base: Range<ColorInput>);
    /** Curve color at birth (t = 0). Must come first. The curve multiplies the base color. */
    from(c: Range<ColorInput>): this;
    /** Curve color at `t` (0..1 of the particle's life), in ascending t order. */
    via(t: number, c: Range<ColorInput>): this;
    /** Curve color at death (t = 1). */
    to(c: Range<ColorInput>): this;
    /** The COLOR_CURVE record payload: [baseLo rgba, baseHi rgba, n, (t, lo rgba, hi rgba)×n]. */
    get _data(): Float32Array;
}
/** A value curve over each particle's lifetime. Default mode `multiply` (the curve scales the
 *  base); `add` offsets it instead. */
export declare const curve: (base?: Range<number>, mode?: "multiply" | "add") => CurveBuilder;
/** A color curve over each particle's lifetime — always multiplies the base color. */
export declare const colorCurve: (base?: Range<ColorInput>) => ColorCurveBuilder;
export type ParticleValue = Range<number> | CurveBuilder | {
    _data: Float32Array;
};
export type ParticleColor = ColorInput | {
    min: ColorInput;
    max: ColorInput;
} | ColorCurveBuilder | {
    _data: Float32Array;
};
/** A start velocity by direction + speed (the object form of `startVelocity`). */
export type VelocityValue = {
    speed?: Range<number>;
    /** Cone half-angle in radians — jitter the launch direction uniformly within it. */
    spread?: number;
    /** Asymmetric jitter: two angles (u, v — the x/y components) in radians. */
    randomizeAngle?: {
        min: Vec3Like;
        max: Vec3Like;
    };
} & ({
    from: Vec3Like;
} | {
    to: Vec3Like;
} | {
    dir: Vec3Like;
} | {});
/** Where particles are born, in emitter space. Sphere / hemisphere / cone have an axis of +Y (the
 *  hemisphere is the +Y half, the cone opens along +Y from its base disc at `center`) — aim the
 *  node with `lookAt(target, 'y')`. `thickness` 0 emits from the surface only, 1 (default) from the
 *  whole volume. A sphere or cone also sets the LAUNCH DIRECTION (outward / from the cone's apex)
 *  when `startVelocity` gives a speed but no direction, like Unity's shapes. */
export type ParticleShape = {
    type: "point";
    v: Vec3Like;
} | {
    type: "box";
    min: Vec3Like;
    max: Vec3Like;
} | {
    type: "circle";
    center: Vec3Like;
    radius: number;
} | {
    type: "sphere";
    center?: Vec3Like;
    radius: number;
    thickness?: number;
} | {
    type: "hemisphere";
    center?: Vec3Like;
    radius: number;
    thickness?: number;
} | {
    type: "cone";
    center?: Vec3Like;
    radius: number; /** half-angle, radians */
    angle?: number; /** emit this far up the axis too */
    length?: number;
    thickness?: number;
};
/** Extra velocity over each particle's life — evaluated from the curves every frame and ADDED as a
 *  displacement (not accumulated like `acceleration`): `radial` pushes outward along the particle's
 *  birth direction (a burst that decays: `curve(4).to(0)`), `x`/`y`/`z` drift in the simulation
 *  space (rising smoke: `y: curve(2).from(0).to(1)`). Unity's velocityOverLifetime. */
export type VelocityOverLife = {
    radial?: ParticleValue;
    x?: ParticleValue;
    y?: ParticleValue;
    z?: ParticleValue;
};
export type ParticleNoise = {
    strength?: number;
    frequency?: number;
    speed?: number;
    /** How much of the displacement a particle earns with AGE (default 0 = all of it from birth).
     *  The field is sampled by position, so at 0 every particle born at the same spot is pushed the
     *  same way and a plume's root wanders off its emitter by up to `strength` metres; at 1 a particle
     *  is born exactly where the emitter put it and drifts into the field over its life — what you
     *  want whenever the source is visible (an exhaust pipe, a contact patch, a muzzle). */
    ramp?: number;
};
/** Ground plane for bouncing particles (all render modes). `height` is in the simulation space:
 *  world y with `space: 'world'`, emitter-local y otherwise. */
export type ParticleGround = {
    /** Plane height (default 0). */
    height?: number;
    /** Contact radius — particles stop `radius` above the plane (a mesh's half-extent; default 0). */
    radius?: number;
    /** Fraction of the vertical speed kept on impact, 0..1 (default 0.3). */
    bounce?: number;
    /** Tangential damping while in contact, per second — like `drag` (default 8). */
    friction?: number;
};
/** The mesh a mesh-mode system draws per particle — structurally a `Geometry`. */
export type ParticleMeshData = {
    readonly vertices: ArrayLike<number>;
    readonly normals: ArrayLike<number>;
    readonly uv: ArrayLike<number>;
    readonly indices: ArrayLike<number>;
};
/** A PARAM_CURVE record: `slot` 0 size / 1 rotation / 2 opacity / 3 frame. */
export declare const pushParam: (out: number[], slot: number, value: ParticleValue) => void;
export declare const pushColor: (out: number[], value: ParticleColor) => void;
export declare const pushMesh: (out: number[], g: ParticleMeshData) => void;
export declare const pushAngularVelocity: (out: number[], v: Vec3Like | {
    min: Vec3Like;
    max: Vec3Like;
}) => void;
export declare const pushGround: (out: number[], g: ParticleGround | null) => void;
export declare const pushShape: (out: number[], shape: ParticleShape) => void;
export declare const pushVelocityLife: (out: number[], v: VelocityOverLife) => void;
export declare const pushVelocity: (out: number[], val: Vec3Like | VelocityValue) => void;
/** A NOISE record; `null` turns the field off. */
export declare const pushNoise: (out: number[], n: ParticleNoise | null) => void;
/** A LIFETIME record. */
export declare const pushLifetime: (out: number[], val: Range<number>) => void;
/** The default flipbook: with a sheet of more than one frame and no explicit `frame`, one full sheet
 *  cycle over each particle's lifetime, starting at `startFrame` (`'random'` = desynchronized loops). */
export declare const pushDefaultFrames: (out: number[], cols: number, rows: number, startFrame?: number | "random") => void;
