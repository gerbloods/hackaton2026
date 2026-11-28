export type Vec2Like = Vec2 | readonly [number, number] | number[] | Float32Array;
export type Vec3Like = Vec3 | readonly [number, number, number] | number[] | Float32Array;
/** Read the x / first component of any vector-like (wrapper, tuple, or typed array). `?? ` is safe on
 *  0 and NaN — it only falls through on `undefined` (i.e. a non-wrapper that has no `.x`). */
export declare const cx: (v: {
    x?: number;
} | ArrayLike<number>) => number;
export declare const cy: (v: {
    y?: number;
} | ArrayLike<number>) => number;
export declare const cz: (v: {
    z?: number;
} | ArrayLike<number>) => number;
export declare class Vec2 {
    x: number;
    y: number;
    constructor(x?: number | Vec2Like, y?: number);
    /** Mutate the components in place. Returns `this`. */
    set(x: number, y: number): this;
    /** Copy another vector's components into this one. Returns `this`. */
    copy(v: Vec2Like): this;
    add(v: Vec2Like): Vec2;
    sub(v: Vec2Like): Vec2;
    mul(v: Vec2Like): Vec2;
    div(v: Vec2Like): Vec2;
    scale(s: number): Vec2;
    /** `this + v * s` (fused multiply-add). */
    scaleAndAdd(v: Vec2Like, s: number): Vec2;
    negate(): Vec2;
    dot(v: Vec2Like): number;
    /** 2D cross product → the scalar z of the 3D cross (signed parallelogram area). */
    cross(v: Vec2Like): number;
    length(): number;
    lengthSq(): number;
    distanceTo(v: Vec2Like): number;
    distanceSqTo(v: Vec2Like): number;
    normalize(): Vec2;
    lerp(v: Vec2Like, t: number): Vec2;
    clamp(min: Vec2Like, max: Vec2Like): Vec2;
    min(v: Vec2Like): Vec2;
    max(v: Vec2Like): Vec2;
    /** Left-hand perpendicular: (-y, x), a 90° CCW turn. */
    perp(): Vec2;
    /** Rotate by `rad` (CCW) around `origin` (default 0). */
    rotate(rad: number, origin?: Vec2Like): Vec2;
    /** The vector's heading in radians: `atan2(y, x)`. */
    heading(): number;
    /** Angle (radians) between this and `v`. */
    angle(v: Vec2Like): number;
    withX(x: number): Vec2;
    withY(y: number): Vec2;
    equals(v: Vec2Like, eps?: number): boolean;
    clone(): Vec2;
    toArray(): [number, number];
    [Symbol.iterator](): Iterator<number>;
    static from(v: Vec2Like): Vec2;
    static get zero(): Vec2;
    static get one(): Vec2;
    static get up(): Vec2;
    static get down(): Vec2;
    static get left(): Vec2;
    static get right(): Vec2;
}
export declare class Vec3 {
    x: number;
    y: number;
    z: number;
    constructor(x?: number | Vec3Like, y?: number, z?: number);
    set(x: number, y: number, z: number): this;
    copy(v: Vec3Like): this;
    add(v: Vec3Like): Vec3;
    sub(v: Vec3Like): Vec3;
    mul(v: Vec3Like): Vec3;
    div(v: Vec3Like): Vec3;
    scale(s: number): Vec3;
    /** `this + v * s` (fused multiply-add). */
    scaleAndAdd(v: Vec3Like, s: number): Vec3;
    negate(): Vec3;
    dot(v: Vec3Like): number;
    cross(v: Vec3Like): Vec3;
    length(): number;
    lengthSq(): number;
    distanceTo(v: Vec3Like): number;
    distanceSqTo(v: Vec3Like): number;
    normalize(): Vec3;
    lerp(v: Vec3Like, t: number): Vec3;
    clamp(min: Vec3Like, max: Vec3Like): Vec3;
    min(v: Vec3Like): Vec3;
    max(v: Vec3Like): Vec3;
    /** Reflect this vector about a (unit) `normal`: `v - 2·(v·n)·n`. */
    reflect(normal: Vec3Like): Vec3;
    /** Vector projection of this onto `onto`. */
    project(onto: Vec3Like): Vec3;
    /** Angle (radians) between this and `v`. */
    angle(v: Vec3Like): number;
    /** Rotate this point around the X axis through `origin` (default 0) by `rad`. */
    rotateX(rad: number, origin?: Vec3Like): Vec3;
    rotateY(rad: number, origin?: Vec3Like): Vec3;
    rotateZ(rad: number, origin?: Vec3Like): Vec3;
    /** Rotate this vector by a quaternion (x, y, z, w). Accepts a `Quat` or a raw `[x,y,z,w]`. */
    rotate(q: ArrayLike<number> | {
        x: number;
        y: number;
        z: number;
        w: number;
    }): Vec3;
    /** Transform this point by a column-major mat4 (a `Mat4`, its `.m`, or a raw length-16 array),
     *  applying translation and the perspective divide. */
    transform(m: ArrayLike<number> | {
        m: ArrayLike<number>;
    }): Vec3;
    withX(x: number): Vec3;
    withY(y: number): Vec3;
    withZ(z: number): Vec3;
    equals(v: Vec3Like, eps?: number): boolean;
    clone(): Vec3;
    toArray(): [number, number, number];
    [Symbol.iterator](): Iterator<number>;
    static from(v: Vec3Like): Vec3;
    static get zero(): Vec3;
    static get one(): Vec3;
    static get up(): Vec3;
    static get down(): Vec3;
    static get left(): Vec3;
    static get right(): Vec3;
    /** Forward is −Z (the engine's cameras look down −Z; `node.forward` is −Z at identity). */
    static get forward(): Vec3;
    static get back(): Vec3;
}
