import { Vec3, type Vec3Like } from "../math/vec";
import type { Ray } from "./Ray";
export declare class Plane {
    /** Unit normal. */
    readonly normal: Vec3;
    /** Scalar offset: dot(normal, point). */
    readonly d: number;
    constructor(normal: Vec3Like, point: Vec3Like);
    static fromPoints(a: Vec3Like, b: Vec3Like, c: Vec3Like): Plane;
    static fromCoefficients(a: number, b: number, c: number, d: number): Plane;
    /** Ray-plane parameter t (≥0), or null on a miss (parallel / behind origin). */
    intersectRay(ray: Ray): number | null;
    /** Like intersectRay but allows hits behind the origin (line-plane). */
    intersectLine(ray: Ray): number | null;
    /** Signed distance from a point (positive on the normal's side). */
    signedDistance(point: Vec3Like): number;
    /** Project a point onto the plane. */
    projectPoint(point: Vec3Like): Vec3;
}
