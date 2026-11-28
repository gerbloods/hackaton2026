import { Geometry } from "../Geometry";
export type TerrainGrid = {
    sizeX: number;
    sizeZ: number;
    cellSize: number;
    /** sizeX × sizeZ heights, row-major (z rows). */
    heights: Float32Array;
    /** One byte per sample, 1 = hole; null = no holes. */
    holes: Uint8Array | null;
};
/** The sample at integer (x, z), clamped to the grid. */
export declare const sampleAt: (g: TerrainGrid, x: number, z: number) => number;
export declare const isHole: (g: TerrainGrid, x: number, z: number) => boolean;
/** Surface normal at a sample from central differences (one-sided at the borders). Writes `out` (xyz). */
export declare const normalAt: (g: TerrainGrid, x: number, z: number, out?: Float32Array | number[]) => typeof out;
/**
 * Height at a LOCAL (x, z) in metres, interpolated on the drawn triangles (the i00–i11 diagonal), so a
 * character's feet and a raycast agree with what is rendered to the millimetre. NaN inside a hole
 * triangle or outside the grid.
 */
export declare const heightAt: (g: TerrainGrid, x: number, z: number) => number;
/** The geometric normal at a LOCAL (x, z): the drawn triangle's normal (not the smoothed vertex one). */
export declare const faceNormalAt: (g: TerrainGrid, x: number, z: number, out?: Float32Array | number[]) => typeof out;
/** Chunks along X and Z for a grid: a chunk covers `chunk` cells (chunk + 1 samples). */
export declare const chunkCounts: (g: TerrainGrid, chunk: number) => [number, number];
/**
 * One chunk as a Geometry (positions, smooth normals, UV0 = local XZ metres, UV1 = the terrain's unit
 * square, u16 indices), or null when every cell of it is a hole.
 */
export declare const buildTerrainChunk: (g: TerrainGrid, cx: number, cz: number, chunk: number) => Geometry | null;
export type GridHit = {
    x: number;
    y: number;
    z: number;
    distance: number;
    nx: number;
    ny: number;
    nz: number;
};
/**
 * Nearest hit of a LOCAL ray (origin + direction, metres) on the drawn triangles — the same
 * i00–i11 split and hole rule as `heightAt`, so a pick lands on what is rendered. Walks the cells
 * the ray crosses (2D DDA on XZ), testing each cell's two triangles; holes let the ray through.
 * Null when it misses (or never enters the grid within `maxDistance`).
 */
export declare const gridRaycast: (g: TerrainGrid, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, maxDistance?: number) => GridHit | null;
