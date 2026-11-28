export type CellsData = {
    cols: number;
    rows: number;
    /** Row-major tile values (row 0 = the top row), length cols*rows. */
    data: Int32Array;
};
/** Encode a grid into a `cells()` payload (the editor / tools side of the codec). */
export declare const encodeCells: (cols: number, rows: number, data: ArrayLike<number>) => string;
/**
 * Decode a `cells('…')` payload into the grid a tilemap block consumes. Scene files call this via
 * the injected global; the value is plain data, so hand-written code may pass any
 * `{ cols, rows, data }` of its own instead (procedural maps).
 */
export declare const cells: (payload: string) => CellsData;
