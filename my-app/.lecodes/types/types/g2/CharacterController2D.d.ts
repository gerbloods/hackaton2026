import { Aspect } from "../core/Aspect";
import type { FieldMeta } from "../core/fields";
import { Vec2, type Vec2Like } from "../math/vec";
import type { CompWriter } from "../core/compWrite";
import { PhysicsGroup2D } from "./groups2d";
import { type Node2D } from "./Node2D";
/** Where the character's feet are, as reported by the solver after the last step. */
export type GroundState2D = "ground" | "slope" | "air";
/** One surface the mover pushed out of this step. `normal` points back at the character. */
export type Collision2D = {
    node: Node2D | null;
    normal: Vec2;
};
export declare class CharacterController2D extends Aspect<"controller", Node2D> implements CompWriter {
    static readonly aspect = "controller";
    static fields: FieldMeta<CharacterController2D>;
    private _id;
    private _gravityScale;
    private _maxSlope;
    private _group;
    private _dropThrough;
    private _repush;
    onAttach(): void;
    onDetach(): void;
    /** Native character id (0 until attached / no physics support). */
    get id(): number;
    /**
     * This frame's movement command, in world units/s — NOT normalized, NOT a per-frame displacement
     * (that is what Unity's `Move` takes; passing `v * dt` here gives a character 60× too slow).
     *
     * ONE component = horizontal, the everyday platformer call. TWO = the whole velocity, for free mode
     * (`gravityScale = 0`); with gravity on, a two-component call fights the ballistic vertical and the
     * character hangs in the air, so that combination warns once.
     *
     * Sticky only within the frame: the command expires once the engine consumes it. It also **takes the
     * axis back from a latched `velocity`** — commanding is claiming ownership, which is what keeps the
     * two horizontal sources from ever fighting.
     */
    move(x: number): void;
    move(x: number, y: number): void;
    move(v: Vec2Like): void;
    private _warnFree;
    /** Vertical velocity (world units/s) — LATCHED: gravity works on it, you seed it. `= 700` to jump,
     *  `+= 300` to stack an explosion on top of the current motion. No ground check: guard it yourself
     *  with `grounded` (or don't, for a double jump). Does nothing in free mode. `velocity.y = 700` is
     *  the same channel — pick whichever reads better. */
    get velocityY(): number;
    set velocityY(v: number);
    /**
     * READ — the velocity the solver ended up with after the most recent step (world units/s, fresh
     * Vec2): what HAPPENED, not what you asked for. Walking into a wall reads ~0, sliding along one
     * reads the tangent.
     *
     * WRITE — LATCH the whole velocity: a knockback, a wall jump, a launch pad. Unlike `move()` it does
     * not expire, so the character keeps flying, and gravity still pulls the vertical down into a real
     * ballistic arc. It stays until `move()` takes the axis back — so a game simply doesn't call
     * `move()` while the throw lasts, and ends it on its own terms:
     *
     *     hero.controller.velocity = [dir.x * 600, 400]          // hit by the blast
     *     if (thrown) { if (hero.controller.grounded) thrown = false }   // landing ends it
     *     else hero.controller.move(ix * SPEED)                          // …and this reclaims the axis
     *
     * Nothing clears the latch by itself, landing included — a kinematic controller has no friction.
     * Reading is not the inverse of writing: against a wall the read is ~0 and would cancel the throw.
     *
     * `c.velocity.y = 700` (the direct spelling) is a jump — the compiler routes it to the exact
     * `velocityY` channel via `_writeComp` below — and `c.velocity.x = 300` latches the whole vector
     * with the measured vertical filling in. A STORED copy is still a copy (`const v = c.velocity`).
     */
    get velocity(): Vec2;
    set velocity(v: Vec2Like);
    /** Compile-time list (chisel reads it, then strips it) — see CharacterController / core/compWrite.ts. */
    static _comps: string[];
    /** True while standing on walkable ground. */
    get grounded(): boolean;
    /** Where the feet are after the last step: walkable ground, too-steep ground, or the air. */
    get groundState(): GroundState2D;
    /** The surface normal under the feet — for orienting a sprite to a slope, or deciding a slide. */
    get groundNormal(): Vec2;
    /** What the character is standing on: a moving platform, a hazard, an ice patch whose `friction`
     *  the game can read. The engine already carries the character along a kinematic platform. */
    get groundNode(): Node2D | null;
    /**
     * Every surface the mover pushed out of during the last step, with the normal pointing back at the
     * character. This is what wall jumps and box pushing are written against — a kinematic mover is not
     * a body, so those contacts do not arrive as 'enter' events.
     *
     *     const wall = c.collisions.find(h => Math.abs(h.normal.x) > 0.7)
     *     if (wall && jumpPressed) c.velocity = [-wall.normal.x * KICK, JUMP]
     *
     *     for (const h of c.collisions) h.node?.physics?.applyImpulse([-h.normal.x * PUSH, 0])
     */
    get collisions(): Collision2D[];
    /** Multiplier over the world gravity; default 1. **0 = free mode**: no gravity, no ground, no
     *  stick-to-floor — a swimmer, a drone, a ladder climber, or a top-down hero, driven by the
     *  two-component `move()`. */
    get gravityScale(): number;
    set gravityScale(v: number);
    /** Max ground slope (degrees) the character treats as walkable; default 45. Live. */
    get maxSlope(): number;
    set maxSlope(v: number);
    /** Which collision group the character belongs to. Live. */
    get group(): PhysicsGroup2D | undefined;
    set group(g: PhysicsGroup2D | undefined);
    /**
     * While this names a node, that node's `OneWay2D` surfaces are not solid for this character — how
     * you drop off a semisolid platform. A plain latch: whoever sets it clears it.
     *
     *     if (downPressed && jumpPressed && c.grounded) {
     *       const platform = c.groundNode
     *       c.dropThrough = platform
     *       setTimeout(() => { if (c.dropThrough === platform) c.dropThrough = null }, 200)
     *     }
     *
     * Because it names ONE node, the timeout is not delicate: too long merely means you could have
     * re-landed on that platform for a moment, and the platform below stays solid either way.
     */
    get dropThrough(): Node2D | null;
    set dropThrough(n: Node2D | null);
    /**
     * True while a requested collider resize hasn't taken — you asked to stand up and there is something
     * overhead. Resizing goes through the `Shape2D` aspect itself:
     *
     *     hero.aspect(Shape2D, { capsule: CROUCHED })   // always fits — you are shrinking
     *     hero.aspect(Shape2D, { capsule: STANDING })   // may be refused under a low ceiling
     *     if (hero.controller.resizing) …               // still crouched; call it again next frame
     *
     * A refusal changes nothing, so the retry is just the same call again — and it is an exact headroom
     * test against the real capsule, unlike a hand-rolled raycast (a ray is a line; a capsule has
     * girth). The FEET stay planted across a resize, so the character neither hovers nor sinks.
     */
    get resizing(): boolean;
    private _state;
}
