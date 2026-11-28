export type Blend2D = "alpha" | "additive";
export type Filter2D = "nearest" | "linear";
export type Wrap2D = "clamp" | "repeat";
export type Material2DOptions = {
    /** `'alpha'` (default) covers what is under it by its alpha; `'additive'` adds its colour. */
    blend?: Blend2D;
    /** Texture sampling; unset = the renderer default (the Scene2D `filter`). */
    filter?: Filter2D;
    /** `'clamp'` (default) stretches the edge texel past [0,1]; `'repeat'` tiles the texture. */
    wrap?: Wrap2D;
};
export declare class Material2D {
    readonly blend: Blend2D;
    /** Undefined = the renderer default (the Scene2D `filter`). */
    readonly filter?: Filter2D;
    readonly wrap: Wrap2D;
    private constructor();
    /** An alpha-blended material — what every sprite and tilemap has by default. */
    static sprite(options?: Material2DOptions): Material2D;
    /** An additive material: glow, fire, sparks, flashes. */
    static additive(options?: Omit<Material2DOptions, "blend">): Material2D;
    /** The default material (alpha blend, renderer-default filter, clamp). */
    static readonly default: Material2D;
}
