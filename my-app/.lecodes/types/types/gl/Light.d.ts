import { type ColorInput } from "../core/color";
import { Vec3, type Vec3Like } from "../math/vec";
import { Node, type NodeTweenProps } from "./Node";
import { type TweenMeta } from "../animate/tween/spec";
import type { Animation } from "../animate/tween/Animation";
/** Animatable light props on top of the node transform. */
export type LightTweenProps = NodeTweenProps & {
    intensity?: number | number[];
    color?: ColorInput | ColorInput[];
};
export type SunOptions = {
    /**
     * Where the light travels (pointing down for a sun above the scene) - it sets the node's rotation, so it stays live
     * as `light.direction` and turns with the node. Defaults to a typical key-light angle.
     */
    direction?: Vec3Like;
    /** Luminous intensity. */
    intensity?: number;
    color?: ColorInput;
    /**
     * Shadow quality (default 1):
     *   0 - no shadows
     *   1 - 1024 map, hard edges (one filtered tap; the cheap level, ~3 % of a frame on an iGPU)
     *   2 - 1024 map, soft edges (variance shadows + blur; ~+15 % of a frame on an iGPU)
     *   3 - 2048 map, contact-hardening soft edges (PCSS: sharp where the caster touches, softer
     *       away; discrete-GPU territory, ~+60 % of a frame on an iGPU)
     * A lightmapped level already carries every static shadow, so 0 is a legitimate choice there.
     * On a level with a baked light grid the variance / PCSS filters cannot be used (they need every
     * receiver in the shadow map, and the baked statics are kept out of it): 3 renders as PCSS on the
     * depth map - the same contact-hardening look - and 2 renders as 1.
     */
    shadowsQuality?: 0 | 1 | 2 | 3;
    /**
     * Metres from the camera within which the sun casts shadows (default 100). Shadows fade out by
     * this distance and the shadow map covers only this range, so a shorter distance is crisper for
     * the same quality and puts fewer casters in the shadow pass. 30-40 is plenty in first person.
     */
    shadowDistance?: number;
    /**
     * How many shadow-map cascades split `shadowDistance` (default 1). One map over the whole range gives a tall
     * tree 5-10 cm shadow texels on its own trunk; 3 cascades put a tight map on the first metres and coarser
     * ones behind, fit to their texel grids so the shadow does not swim as the camera moves. Each cascade is
     * another caster pass, so it costs in proportion to what casts: forests, not a lightmapped level.
     */
    shadowCascades?: 1 | 2 | 3 | 4;
};
export type PointOptions = {
    /**
     * Luminous POWER in lumens — the same physical scale as the sun's lux and `environmentIntensity`,
     * so a light keeps its look when the scene's exposure changes. A candle is ~12 lm, a bare 60 W
     * bulb ~800, a car headlight ~1500, a fireball millions. Default 1000.
     */
    intensity?: number;
    color?: ColorInput;
    /**
     * Metres of influence — past it the light contributes nothing. This is the performance knob:
     * overlapping point lights are the expensive case, so keep it as small as the look allows.
     * Default 10.
     */
    range?: number;
    /** Point-light shadows are a cubemap render per light; off by default. */
    castShadows?: boolean;
    /**
     * Whether `lecodes lightmap bake` bakes this light into the level's lightmap. A baked lamp lights the statics
     * from the atlas and the MOVERS from the level's light grid, and is held dark in real time while that grid is
     * loaded (without a grid it keeps lighting the movers live); a light
     * that must reach the statics live too — a flicker, a lamp the player can shoot out, a muzzle flash —
     * says `baked: false`: it is kept out of the bake and put on the statics' light channel. Default true.
     */
    baked?: boolean;
    /**
     * THE BAKE'S SHAPE of this lamp: `[width, height]` in metres = an AREA light - a rectangle in the light's local XZ
     * plane, emitting along its local -Y (down, for an unrotated node) with the same lumens: a ceiling panel. The bake
     * lights from the whole rectangle (soft shadows, light from where the panel is and not from a point inside the
     * fixture). Real time it is still the point light above. Ignored with `baked: false`.
     */
    bakeArea?: readonly [number, number];
};
export type SpotOptions = {
    /**
     * Luminous power in lumens, as a point light's. The cone does not change the brightness: widen it and the
     * same lumens light a larger patch at the same level. On its axis a spot is 4x brighter than a point light of
     * the same lumens (its light is not spread over the whole sphere). Default 1000.
     */
    intensity?: number;
    color?: ColorInput;
    /** Metres of influence along the cone, the performance knob as for a point light. Default 10. */
    range?: number;
    /** The cone's full angle in degrees, up to 180: past it the light contributes nothing. Default 45. */
    angle?: number;
    /** The full angle in degrees of the cone's fully lit core; the light fades from it out to `angle`. Default 0.75 x `angle`. */
    innerAngle?: number;
    /** A spot's shadow is one 2D shadow map (a point light's is a cubemap); off by default. */
    castShadows?: boolean;
    /**
     * Where the cone points, as a sun's `direction`: it sets the node's rotation (live as `light.direction`). Default:
     * the node's forward (-Z) - aim it later with `lookAt` / `eulerAngles`.
     */
    direction?: Vec3Like;
};
export declare class Light extends Node {
    private _intensity;
    /** Tween `intensity` / `color` (a flash, a sunrise) and the transform — see {@link Node.animateTo}. */
    animateTo(props: LightTweenProps & TweenMeta): Animation;
    animateFrom(props: LightTweenProps & TweenMeta): Animation;
    /** The most recently created sun. */
    static lastSun: Light | null;
    _shadowDistance: number;
    _shadowCascades: number;
    /** A directional sun light. */
    static sun(options?: SunOptions): Light;
    /**
     * A point light — a lamp, a muzzle flash, a fireball. Position it like any node.
     */
    static point(options?: PointOptions): Light;
    _innerAngle: number;
    /**
     * A spot light — a flashlight, a headlight, a stage light. It shines along the node's forward (-Z): position
     * it like any node and aim it with `direction` or `lookAt`. Real time only: the lightmap bake takes no spot lights,
     * so a spot lights the baked statics live too.
     */
    static spot(options?: SpotOptions): Light;
    /** A spot's full cone angle in degrees — live (a flashlight's focus). */
    get angle(): number;
    set angle(value: number);
    /** A spot's fully lit core, full angle in degrees — live. Setting `angle` scales it along. */
    get innerAngle(): number;
    set innerAngle(value: number);
    /** Live intensity (sun: lux, point / spot: lumens) — animate a flash without rebuilding the light. */
    get intensity(): number;
    set intensity(value: number);
    _holdDark(dark: boolean): void;
    destroy(): void;
    set color(value: ColorInput);
    get color(): ColorInput;
    /**
     * Where a sun's or a spot's light travels now, in world space (unit length): the node's forward (-Z). Writing it
     * turns the node - live, the shadows follow; a parent's rotation is taken into account. A zero vector is ignored.
     */
    get direction(): Vec3;
    set direction(value: Vec3Like);
    /** Sun shadow options as created — creation-time in the engine, so a change means a new sun. */
    get shadowsQuality(): number;
    get shadowDistance(): number;
}
