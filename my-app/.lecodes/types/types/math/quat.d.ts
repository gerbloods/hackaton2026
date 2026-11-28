import { Vec3, type Vec3Like } from "./vec";
export type QuatLike = Quat | readonly [number, number, number, number] | number[] | Float32Array;
export type EulerOrder = "XYZ" | "YXZ" | "ZXY" | "ZYX" | "YZX" | "XZY";
/** Read the w / 4th component of any quaternion-like (wrapper `.w`, or array-like `[3]`). */
export declare const cw: (q: {
    w?: number;
} | ArrayLike<number>) => number;
export declare class Quat {
    x: number;
    y: number;
    z: number;
    w: number;
    constructor(x?: number | QuatLike, y?: number, z?: number, w?: number);
    set(x: number, y: number, z: number, w: number): this;
    copy(q: QuatLike): this;
    /** Hamilton product `this ⊗ b` (apply `b` first, then `this`). */
    mul(b: QuatLike): Quat;
    normalize(): Quat;
    conjugate(): Quat;
    /** Inverse rotation. For a unit quaternion this equals `conjugate()`. */
    invert(): Quat;
    dot(b: QuatLike): number;
    /** Spherical interpolation toward `b` by `t ∈ [0, 1]`. */
    slerp(b: QuatLike, t: number): Quat;
    /** Angular distance (radians) between two unit quaternions. */
    angle(b: QuatLike): number;
    /** Rotate a vector by this quaternion → a new `Vec3`. */
    rotateVec3(v: Vec3Like): Vec3;
    /** Extract euler angles (DEGREES) in the given order. */
    toEuler(order?: EulerOrder): Vec3;
    equals(b: QuatLike, eps?: number): boolean;
    /** True if the two unit quaternions represent the same rotation (±q are equal). */
    sameRotation(b: QuatLike, eps?: number): boolean;
    clone(): Quat;
    toArray(): [number, number, number, number];
    [Symbol.iterator](): Iterator<number>;
    static from(q: QuatLike): Quat;
    static get identity(): Quat;
    /** From euler angles in DEGREES (default order "YXZ"). Inverts `toEuler`. */
    static fromEuler(x: number, y: number, z: number, order?: EulerOrder): Quat;
    /** From a rotation `axis` and an angle in RADIANS. The axis is normalized for you. */
    static fromAxisAngle(axis: Vec3Like, rad: number): Quat;
    /** The shortest rotation that takes direction `a` onto direction `b`. */
    static fromTo(a: Vec3Like, b: Vec3Like): Quat;
    /** A rotation whose forward (−Z) points along `forward`, with `up` as the reference up axis. */
    static lookRotation(forward: Vec3Like, up?: Vec3Like): Quat;
}
/** Quaternion from a column-major rotation matrix (≥3×3, indices 0,1,2,4,5,6,8,9,10). gl-matrix's
 *  `getRotation` algorithm — the exact inverse of building a matrix from a quaternion. */
export declare const quatFromColMajor: (m: ArrayLike<number>) => Quat;
/** Euler angles (DEGREES) from a column-major rotation matrix, standard three.js extraction.
 *  Element naming follows the column-major layout: mRC = m[(C-1)*4 + (R-1)]. */
export declare const eulerFromColMajor: (m: ArrayLike<number>, order?: EulerOrder) => Vec3;
