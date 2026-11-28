import { Vec3, type Vec3Like } from "./vec";
import { Quat, type QuatLike, type EulerOrder } from "./quat";
export type Mat4Like = Mat4 | number[] | Float32Array | readonly number[];
export declare class Mat4 {
    /** The raw column-major elements (length 16). Public on purpose — read/write directly when you want
     *  the metal: `mat.m[12] += vx * dt`. The fluent methods never mutate it (they return a new Mat4). */
    m: number[];
    constructor(src?: Mat4Like);
    set(values: ArrayLike<number>): this;
    copy(src: Mat4Like): this;
    /** `this · b` (apply `b` first in local space, then `this`). */
    mul(b: Mat4Like): Mat4;
    /** `b · this` — multiply on the other side (apply `this` first, then `b`). */
    premul(b: Mat4Like): Mat4;
    invert(): Mat4;
    transpose(): Mat4;
    determinant(): number;
    /** `this · translate(v)`. */
    translate(v: Vec3Like): Mat4;
    /** `this · scale(v)`. Accepts a vector or a uniform scalar. */
    scale(v: Vec3Like | number): Mat4;
    /** `this · rotate(axis, rad)`. */
    rotate(rad: number, axis: Vec3Like): Mat4;
    rotateX(rad: number): Mat4;
    rotateY(rad: number): Mat4;
    rotateZ(rad: number): Mat4;
    /** Transform a point (applies translation + perspective divide). */
    transformPoint(v: Vec3Like): Vec3;
    /** Transform a direction (rotation/scale only — no translation, no divide). */
    transformDirection(v: Vec3Like): Vec3;
    get position(): Vec3;
    get scaling(): Vec3;
    get rotation(): Quat;
    get eulerAngles(): Vec3;
    toEuler(order?: EulerOrder): Vec3;
    /** `{ position, rotation, scale }` in one shot. */
    decompose(): {
        position: Vec3;
        rotation: Quat;
        scale: Vec3;
    };
    /** Column basis vectors (the local X / Y / Z axes in world space). */
    get basisX(): Vec3;
    get basisY(): Vec3;
    get basisZ(): Vec3;
    clone(): Mat4;
    toArray(): number[];
    toFloat32Array(): Float32Array;
    equals(b: Mat4Like, eps?: number): boolean;
    static identity(): Mat4;
    static from(src: Mat4Like): Mat4;
    /** Translation · Rotation · Scale into one matrix. `scale` defaults to 1 and accepts a scalar. */
    static compose(position: Vec3Like, rotation: QuatLike, scale?: Vec3Like | number): Mat4;
    static fromQuat(q: QuatLike): Mat4;
    static fromTranslation(v: Vec3Like): Mat4;
    static fromScale(v: Vec3Like | number): Mat4;
    static fromEuler(x: number, y: number, z: number, order?: EulerOrder): Mat4;
    /** A view matrix that looks from `eye` toward `center` with `up`. */
    static lookAt(eye: Vec3Like, center: Vec3Like, up?: Vec3Like): Mat4;
    /** A world matrix that places something at `eye` oriented to look at `target`. */
    static targetTo(eye: Vec3Like, target: Vec3Like, up?: Vec3Like): Mat4;
    /** Perspective projection (WebGL/OpenGL clip, NDC z ∈ [−1, 1]). `fovy` is in RADIANS. */
    static perspective(fovy: number, aspect: number, near: number, far: number): Mat4;
    /** Orthographic projection (WebGL/OpenGL clip, NDC z ∈ [−1, 1]). */
    static ortho(left: number, right: number, bottom: number, top: number, near: number, far: number): Mat4;
}
