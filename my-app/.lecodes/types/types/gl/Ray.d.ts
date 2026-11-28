import { Vec3, type Vec3Like } from "../math/vec";
export declare class Ray {
    readonly origin: Vec3;
    readonly dir: Vec3;
    constructor(origin: Vec3Like, dir: Vec3Like);
    /** The world-space point origin + t·dir. */
    getPoint(t: number): Vec3;
}
