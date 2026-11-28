import { Node } from "./Node";
import type { Model } from "./Model";
import { type Vec3Like } from "../math/vec";
/** One placement: where the kind's origin stands, its yaw about +Y in degrees, its uniform scale. */
export type ScatterPlacement = {
    position: Vec3Like;
    /** Degrees, default 0. */
    yaw?: number;
    /** Uniform, default 1. */
    scale?: number;
};
export type ScatterOptions = {
    /** The cell edge in metres the placements are bucketed by (one draw per 64 placements of a cell). Default 16. */
    cell?: number;
    /** Whether the copies cast the sun's shadow. Default false: ground cover never does. */
    castShadows?: boolean;
    name?: string;
};
export declare class Scatter extends Node {
    /** Placements given. */
    readonly count: number;
    /** Renderables the engine made (0 on a host that cloned instead). */
    readonly draws: number;
    constructor(kind: Model, placements: readonly ScatterPlacement[], options?: ScatterOptions);
}
