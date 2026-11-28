import { Aspect } from "../../core/Aspect";
import type { FieldMeta } from "../../core/fields";
import { Vec3 } from "../../math/vec";
import { Node } from "../Node";
/** Floats `vehicleGetState` writes before the per-wheel block: speed, rpm, contacts, vx, vy, vz, wx, wy, wz,
 *  steerDeg, steerTorque. */
export declare const STATE_HEADER = 11;
/** Floats per wheel: contact, slip, slipAngle, suspensionLength, steerDeg, spin, fLat, fLong, vLat, vSlip, load. */
export declare const WHEEL_STATE = 11;
/** Fully compressed = this fraction of `travel` (the engine's one suspension constant, mirrored here
 *  so `compression` and the resting-height maths read the same number). */
export declare const SUSPENSION_MIN_FRACTION = 0.4;
/** A point on a curve — a tire's friction over slip, an engine's torque over rpm. */
export type Point = {
    x: number;
    y: number;
};
export interface WheelSuspension {
    /** Total travel in metres, full droop to fully compressed (default 0.4). */
    travel?: number;
    /** Spring frequency in Hz — bigger is stiffer (default 1.4; a race car ~2.5, a truck ~1). It also
     *  sets the ride-height sag, and the sag is how far the wheel can still extend DOWN. */
    stiffness?: number;
    /** Damping ratio 0..1 (default 0.5). Low values pogo. */
    damping?: number;
}
/**
 * A tire, as the engine takes it: two friction curves and two numbers. `Tire.road()` and the other
 * presets are starting points — copy one and edit, or `Tire.scale()` it.
 */
export interface Tire {
    /** Lateral friction over slip ANGLE: `{ x: degrees, y: friction }`, x ascending. Friction is the
     *  coefficient the tire's load is multiplied by; the last value holds to 90°. The grip a wheel
     *  actually gets is combined with the ground it stands on as `sqrt(tire × groundFriction)`, and a
     *  body's friction defaults to 0.6 — a road a car should really corner on wants `Physics { friction: 1 }`. */
    side: Point[];
    /** Longitudinal friction over slip RATIO: `{ x: ratio, y: friction }` (0 = rolling in sync, 1 =
     *  locked or spinning freely). */
    forward: Point[];
    /** The longitudinal impulse clamp as a multiple of `friction × load` — for DRIVE only; a braking
     *  wheel is always clamped at the physical limit (or a locked rear would stop the car at a full g
     *  and kill every handbrake turn). `1` is the physical tire; `road`'s 10 is Jolt's own sample
     *  value (it keeps a driven wheel from ever spinning up). Anything a friction circle should bite
     *  on wants this near 1. */
    traction?: number;
    /** Friction circle, 0..1: how much of the lateral capacity the longitudinal impulse in use takes
     *  away. `0` = the two axes independent (a spinning wheel corners as well as a rolling one);
     *  `1` = the full circle — wheelspin or a locked wheel lets go sideways. */
    circle?: number;
}
/**
 * Tire presets — fresh point lists every call (editing one never touches another), and `scale`.
 *
 *  - `road` — Jolt's stock tire: lateral peak 1.2 at 3° falling to 1.0 by 20° and flat after, the
 *    two axes independent, and the longitudinal clamp ×10 (Jolt's own sample runs this; it means a
 *    driven wheel practically never spins up). Grippy, glued, hard to unsettle.
 *  - `arcade` — the peak held all the way out on both axes: the car does not let go at all.
 *  - `drift` — a tire that can be held sideways: lateral grip falls to 0.7 past 25°, the longitudinal
 *    clamp is near the physical one (`traction: 2` — a launch at exactly 1 is a 0.4 g crawl; 2 keeps
 *    it punchy) so the rear can be spun up, and a friction circle (`circle: 0.85` — most of it, so a
 *    spinning rear loses most but not all of its lateral grip and the slide stays progressive):
 *    power oversteer, and a slide the throttle keeps alive. A 600 N·m car lights its tires off the
 *    line on it; that is the tire, and a traction control is the game's.
 */
export declare const Tire: {
    road: () => Tire;
    arcade: () => Tire;
    drift: () => Tire;
    /** Both curves multiplied by `k` — a grip slider, a cold tire, a wet road. A new tire; `t` is untouched. */
    scale: (t: Tire, k: number) => Tire;
};
export declare function resolveTire(tire: Tire): ResolvedTire;
/**
 * One wheel. LIVE: `radius`, `suspension.stiffness` / `damping` and `tire` — write them and the car
 * retunes before the next step (a tire losing air: `wheel.radius *= 0.9`, `wheel.suspension.stiffness
 * *= 0.7`, `wheel.tire = Tire.scale(wheel.tire, 0.5)`). STRUCTURAL: `width`, `suspension.travel`, `axle`,
 * `steer`, `driven` — baked when the car is built; to change one, build the wheel again
 * (`hub.aspect(Wheel, {…})` — the car rebuilds itself around it, its motion reset).
 */
export declare class Wheel extends Aspect<"wheel", Node> {
    static readonly aspect = "wheel";
    /** Wheel radius in metres. Default: measured from the node's rendered bounds, else 0.35. Too small
     *  and the car scrapes, too large and it floats. Live: the ROLLING radius — the suspension hangs
     *  where it was built, so a smaller one lowers that corner of the car, the way a tire losing air
     *  does; the wheel's inertia keeps the radius it was built with. */
    get radius(): number | undefined;
    set radius(v: number | undefined);
    /** Wheel width in metres. Default: measured, else 0.25. Structural. */
    width?: number;
    /** Axle group, front to back. Default: derived from Z. Set it for a car whose wheels are not in neat
     *  left/right pairs — an axle's wheels are paired for the differential and the anti-roll bar. */
    axle?: number;
    /** Does this wheel steer? Default: the wheels on the front axle. */
    steer?: boolean;
    /** This wheel's SHARE of the engine's torque, 0 = not driven. Default: from the vehicle's
     *  `driveAxle` (1 on that axle). An axle's share is the sum of its two wheels', the left/right
     *  split their ratio, so `0.6` / `0.4` front-to-rear is `driven: 0.3` on each front wheel and
     *  `0.2` on each rear. Structural: baked at attach. */
    driven?: number;
    private _suspension;
    /** The suspension. Live: `stiffness` and `damping` (a softer corner sags and rolls more) — write a
     *  field (`wheel.suspension.stiffness = 1`) or assign a whole object (what it leaves out is the
     *  default). `travel` is structural. */
    get suspension(): WheelSuspension;
    set suspension(v: WheelSuspension);
    private _tire;
    /** The tire (default `Tire.road()`). Live: assign one (`wheel.tire = Tire.drift()`, or
     *  `Tire.scale(wheel.tire, 0.5)` for a grip slider, a tire that heats up) or write a field
     *  (`wheel.tire.traction = 1`); a curve is replaced, never edited in place. A tire assigned without
     *  `traction` / `circle` gets `road`'s. */
    get tire(): Tire;
    set tire(v: Tire);
    /** INPUT: brake torque on this wheel THIS frame, N·m (default 0). Sticky, like `Vehicle.throttle`:
     *  write it every frame from a driver system's `updateBefore` — the foot brake's share, the
     *  handbrake's 4500 on a rear wheel, an ABS's pulses — and the same physics step applies it. A
     *  braking wheel is clamped at the physical tire limit (the `traction` boost is for drive only). */
    brake: number;
    /** Scene-editor inspector. `steer` / `driven` are deliberately absent: they are tri-state
     *  (undefined = derive it from the axle), which a slider cannot express. */
    static fields: FieldMeta<Wheel>;
    static editor: {
        rebuild: boolean;
    };
    /** A wheel built under a car that already runs (`hub.aspect(Wheel, {…})` on a live car): the car
     *  rebuilds itself around the new set of wheels before the next step. */
    onAttach(): void;
    onDetach(): void;
    /** A live value changed (the tire, the radius, the spring): the car retunes in the same flush. */
    protected flush(): void;
    private _state;
    /** Touching the ground this step. */
    get contact(): boolean;
    /** Longitudinal slip RATIO, signed: 0 = rolling in sync with the ground, towards +1 = spinning up
     *  (wheelspin), towards −1 = locking under braking — whichever way the car travels. Smoke, tire
     *  marks, wheelspin sound and traction control key off this. */
    get slip(): number;
    /** Slip ANGLE in degrees, signed: how far the tire's travel direction is off from where it points,
     *  positive when the contact patch slides to the tire's RIGHT. Past the curve's peak (~3°) the tire
     *  is letting go sideways. */
    get slipAngle(): number;
    /** This wheel's steer angle in degrees, right-positive. */
    get steerAngle(): number;
    /** Wheel spin in rad/s (× radius ≈ the speed the tire is laying down). Forward-positive; a model
     *  turns about the right-hand axle by MINUS the integrated angle. */
    get spin(): number;
    /** The tire's lateral force this step, N, positive toward the tire's right — the road pushing the
     *  patch back against its slide. */
    get sideForce(): number;
    /** The tire's longitudinal force this step, N, positive pushing the car forward. */
    get forwardForce(): number;
    /** How fast the contact patch slides sideways, m/s, positive to the tire's right. */
    get sideSlipSpeed(): number;
    /** How fast the tread runs over the road, m/s, positive spinning up, negative locking. Force ×
     *  sliding speed (`|sideForce × sideSlipSpeed| + |forwardForce × slipSpeed|`) is the friction's
     *  heat into the tread, W — a tire-temperature model integrates it. */
    get slipSpeed(): number;
    /** The suspension's force on the wheel this step, N — the tire's LOAD (0 in the air). What a
     *  friction budget divides by: `hypot(sideForce, forwardForce) / (load × μ)`. */
    get load(): number;
    /** Suspension compression, 0 = fully extended (drooping) … 1 = fully compressed. */
    get compression(): number;
    /** Where the wheel's centre is right now, in CHASSIS space: the suspension's attachment point,
     *  down by however far it hangs this step. Put a wheel model here (see the file header). */
    get position(): Vec3;
    /** Edit mode: this wheel's own circle at its resting height, its travel range, and a mark when the
     *  engine drives it — enough to place a wheel without running the game. */
    rebuild(): void;
}
