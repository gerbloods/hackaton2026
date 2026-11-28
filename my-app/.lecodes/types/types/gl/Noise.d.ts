export declare class Noise {
    private readonly _id;
    constructor();
    /** Sample 2D noise. */
    get(x: number, y: number): number;
    /** Sample 3D noise. */
    get3d(x: number, y: number, z: number): number;
    private _frequency;
    get frequency(): number;
    set frequency(v: number);
    private _octaves;
    get octaves(): number;
    set octaves(v: number);
    private _fractalLacunarity;
    get fractalLacunarity(): number;
    set fractalLacunarity(v: number);
    private _fractalGain;
    get fractalGain(): number;
    set fractalGain(v: number);
}
