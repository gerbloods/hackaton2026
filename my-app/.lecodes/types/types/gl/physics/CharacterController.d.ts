import { Aspect } from "../../core/Aspect";
import type { FieldMeta } from "../../core/fields";
import { Vec3, type Vec2Like, type Vec3Like } from "../../math/vec";
import type { CompWriter } from "../../core/compWrite";
import type { Node } from "../Node";
/** Where the character's feet are, as reported by the solver after the last step. */
export type GroundState = "ground" | "slope" | "unsupported" | "air";
export declare class CharacterController extends Aspect<"controller", Node> implements CompWriter {
    static readonly aspect = "controller";
    static fields: FieldMeta<CharacterController>;
    private _charId;
    private _gravityScale;
    private _maxSlope;
    onAttach(): void;
    onDetach(): void;
    /** Native character id (0 until attached / no physics support). */
    get id(): number;
    /**
     * This frame's movement command, in world units/s — NOT normalized, NOT a per-frame displacement
     * (that is what Unity's `Move` takes; passing `v * dt` here gives a character 60× too slow).
     *
     * Two components = horizontal `(x, z)`, the everyday call. Three = the whole velocity, for free mode
     * (`gravityScale = 0`); with gravity on, the vertical component fights the ballistic one and the
     * character barely falls, so that combination warns.
     *
     * Sticky only within the frame: the command expires once the engine consumes it. It also **takes the
     * axis back from a latched `velocity`** — commanding is claiming ownership, which is what keeps the
     * two horizontal sources from ever fighting.
     */
    move(x: number, z: number): void;
    move(v: Vec2Like | Vec3Like): void;
    /** Vertical velocity (world units/s) — LATCHED: gravity works on it, you seed it. `= 7` to jump,
     *  `+= 3` to stack an explosion on top of the current motion. No ground check: guard it yourself
     *  with `grounded` (or don't, for a double jump). Overridden every frame by a 3-component `move()`.
     *  `velocity.y = 7` is the same channel — pick whichever reads better. */
    get velocityY(): number;
    set velocityY(v: number);
    /** Multiplier over the world gravity (`Physics.configure({ gravity })`); default 2, for the snappier
     *  fall games want. **0 = free mode**: no gravity, no stick-to-floor, no stair stepping — a swimmer
     *  or a drone, driven by the 3-component `move()`. */
    get gravityScale(): number;
    set gravityScale(v: number);
    /** Max ground slope (degrees) the character treats as walkable; default 45. Live. */
    get maxSlope(): number;
    set maxSlope(v: number);
    /**
     * True while a requested collider resize hasn't taken — you asked to stand up and there is something
     * overhead. Resizing goes through the `Shape` aspect itself:
     *
     *     hero.shape.capsule = CROUCHED               // always fits — you are shrinking
     *     hero.shape.capsule = STANDING               // may be refused under a low ceiling
     *     if (hero.controller.resizing) …             // still crouched; write it again next frame
     *
     * A refusal changes nothing, so the retry is just the same call again — and it is an exact headroom
     * test against the real capsule, unlike a hand-rolled raycast (a ray is a line; a capsule has girth).
     * The FEET stay planted across a resize, so the character neither hovers nor sinks — which means the
     * node (the capsule's centre) has ALREADY moved by the feet difference when the write returns. Place
     * a first-person camera from the feet (`node.y − (halfHeight + radius)` of the capsule worn) plus an
     * eased eye height; placed from the node it pops by that difference. Write the property: a second
     * `node.aspect(Shape, …)` builds a fresh Shape (it is handed to the character too, but it is a
     * rebuild per stance, not a resize).
     */
    get resizing(): boolean;
    /** True while standing on walkable ground. */
    get grounded(): boolean;
    /** Where the feet are after the last step: on walkable ground, on too-steep ground, touching
     *  something that can't support it, or in the air. */
    get groundState(): GroundState;
    /**
     * READ — the velocity the solver ended up with after the most recent step (world units/s, fresh
     * Vec3): what HAPPENED, not what you asked for. Walking into a wall reads ~0, sliding along one
     * reads the tangent. Unlike Unity's synchronous `Move`, our step runs later in the frame, so a read
     * is up to one frame old — irrelevant for animation speed, fall damage or "am I blocked", which is
     * what it is for. (Exact wall contact would need a contact normal; the engine has none yet.)
     *
     * WRITE — LATCH the whole velocity: a knockback, a wall jump, a launch pad. Unlike `move()` it does
     * not expire, so the character keeps flying, and gravity still pulls the vertical down into a real
     * ballistic arc. It stays until `move()` takes the axis back — so a game simply doesn't call
     * `move()` while the throw lasts, and ends it on its own terms:
     *
     *     hero.controller.velocity = [dir.x * 12, 6, dir.z * 12]   // hit by the blast
     *     // …in the loop:
     *     if (thrown) { if (hero.controller.grounded) thrown = false }   // landing ends it
     *     else hero.controller.move(ix * SPEED, iz * SPEED)              // …and this reclaims the axis
     *
     * Note nothing clears the latch by itself, landing included — so a thrown character that never gets
     * a `move()` keeps sliding along the ground (a kinematic controller has no friction).
     *
     * Reading is not the inverse of writing: `c.velocity = c.velocity` is NOT a no-op, because the read
     * reports the measured result (against a wall it is ~0 and would cancel the throw). In flight the
     * two agree closely, so read-modify-write mid-air behaves as expected.
     *
     * `c.velocity.y = 7` (the direct spelling) is a jump — the compiler routes it to the exact
     * `velocityY` channel via `_writeComp` below, no vector allocated — and `c.velocity.x = 3` latches
     * the whole vector with the measured velocity filling in the other two, i.e. the read-modify-write
     * above spelled naturally. A STORED copy is still a copy: `const v = c.velocity; v.y = 7` does nothing.
     */
    get velocity(): Vec3;
    set velocity(v: Vec3Like);
    /** Compile-time list (chisel reads it, then strips it): the getters whose `c.<getter>.<axis> = v`
     *  spelling is routed to `_writeComp` below. See core/compWrite.ts. */
    static _comps: string[];
}
