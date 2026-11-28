import { Model } from "./Model";
import { Node } from "./Node";
export type FoliageWind = {
    /** Direction on the ground (x, z); normalised by the engine. Default [1, 0.3]. */
    direction?: [number, number];
    /** The wind speed in m/s — the plants' permanent bend and how fast the field drifts past them. Default 8.3
     *  (30 km/h, the pack's demo). 0 = still. */
    speed?: number;
    /** 0..2: the random share of the speed — how far the bend wanders off the mean wind and how much the leaves move.
     *  Default 0.4. */
    turbulence?: number;
    /** 0..1: the gusts' strength — waves of extra wind that travel over the level, calm between. Default 0.35. */
    gust?: number;
    /** m/s the gust pattern travels at. Default 5.6 (20 km/h). */
    gustSpeed?: number;
};
export type FoliageOptions = {
    /** The wind, or `false` for none. */
    wind?: FoliageWind | false;
    /** Metres the TOP of a small plant leans away from a bender standing at its centre; the whole plant leans
     *  as one, rooted at its base. Plants over ~2 m react less, trees over ~5 m not at all (the engine
     *  measures each asset). Default 0.6. 0 = no touch reaction. */
    touch?: number;
    /** 0..1: how far each copy's tint drifts from the texture (warmer/darker to cooler/lighter, by a hash
     *  of its position). Default 0.35. */
    variation?: number;
    /** 0..1: wrapped sun lighting — thin leaves let light through. Default 0.5. */
    sunWrap?: number;
    /** A multiplier on every material's shiver drag (the leaves' own motion on top of the bend): 1 = as the
     *  model's materials say, 0 = the leaves ride the bend alone. Default 1. */
    shiver?: number;
    /** 0..1: the sun through a thin leaf lit from behind (a back-lit crown glows). Default 0.35. */
    translucency?: number;
    /** 0..1: how much of a light's shadow a leaf card takes. A crown scatters light through itself, so its cards take the
     *  shadow map partly — at 1 a distant crown is a dark silhouette lit only on its top layer. Bark always takes the
     *  shadow in full. Default 0.6. */
    leafShadow?: number;
    /** 0..1: how far the baked per-vertex sky visibility (the crown's interior, the trunk under it) darkens the ambient.
     *  Default 0.7. */
    skyAo?: number;
    /** Coverage held over distance: the cards' alpha × (1 + coverage × mip level), so a far crown does not thin out as its
     *  atlas mips away. Default 0.25, 0 = none; past ~0.5 a crown turns into a solid mass. */
    coverage?: number;
    /** 0..1: THE SKY THROUGH A THIN LEAF. A crown's cards are lit by the sky on their hull normal (out of the crown's centre),
     *  so a card below the crown's middle faces DOWN and reads the sky's lower hemisphere — the ground of the environment
     *  map, which under an overcast sky is a tenth of the zenith: the lower half of every plant went black (2026-11-04). A
     *  leaf is thin: this share of the sky on the OTHER side of the card is added, so the underside of a crown takes this
     *  fraction of what its top takes. Default 0.3, 0 = the hull alone. */
    skyThrough?: number;
    /** THE PLANTS' CASTER DISTANCE, metres: a plant casts the sun's shadow only this close to the camera (the LOD pass takes
     *  the farther ones out of the shadow map; 3 m of hysteresis). Meant for a level with a BAKED ground, which keeps the
     *  far shadows while the shadow map holds a fraction of the casters (the Forest's Radeon frame: 6 ms of 39 at 25 m).
     *  Default 0 = every plant casts. */
    castDistance?: number;
};
export declare const Foliage: {
    /** Level-wide options; each field given replaces the current value (a scene file's `env.foliage`
     *  goes through here). */
    configure(options: FoliageOptions): void;
    /** The wind: fields given replace the current ones; `false` = calm. Live. */
    wind(wind: FoliageWind | false): void;
    /** A node whose live position pushes the vegetation within `radius` metres (the hero: ~0.7; a
     *  boulder: its size). Any number may be registered; the 8 nearest the camera act each frame. The
     *  engine also tracks the node's velocity (smoothed over ~0.2 s): a plant you run through is brushed
     *  forward and settles behind you instead of flipping as you cross its centre.
     *  Returns the unregister function; a destroyed node drops out on its own. */
    bend(node: Node, radius?: number): () => void;
    /** Stop a node from bending the vegetation. */
    unbend(node: Node): void;
    /** Distance fade for EVERY copy of this model's asset (present and future): the cards thin out
     *  from `start` to `end` metres from the camera and past `end` the copy leaves the frame entirely.
     *  Small ground cover (grass, clover, flowers) is the target; `end` 0 = no fade. */
    fade(model: Model, start: number, end: number): void;
};
