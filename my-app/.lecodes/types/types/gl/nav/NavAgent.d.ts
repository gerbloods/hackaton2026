import { Aspect } from "../../core/Aspect";
import type { FieldMeta } from "../../core/fields";
import { Vec3, type Vec3Like } from "../../math/vec";
import { NavCrowd } from "./NavMesh";
import type { Node } from "../Node";
export type NavAgentState = "idle" | "moving" | "arrived" | "blocked" | "offmesh";
export type NavAgentAvoidance = "off" | "low" | "medium" | "high";
export type NavAgentDrive = "position" | "controller";
export type NavAgentEvents = {
    /** Reached the target (within `stopDistance`). */
    arrive: () => void;
    /** The target cannot be reached — the agent stopped at the closest point (or nowhere near). */
    blocked: () => void;
};
export declare class NavAgent extends Aspect<"agent", Node, NavAgentEvents> {
    static readonly aspect = "agent";
    /** The crowd advances first, then every agent applies its slot. */
    static after: (typeof NavCrowd)[];
    static fields: FieldMeta<NavAgent>;
    private _radius;
    private _height;
    private _speed;
    private _acceleration;
    private _avoidance;
    private _separation;
    private _include;
    private _exclude;
    /** deg/s the node turns toward its velocity; 0 = never touch the rotation. */
    turnSpeed: number;
    /** How the node follows its slot. */
    drive: NavAgentDrive;
    /** Reached = within this many metres (along the corridor) of the target. */
    stopDistance: number;
    /** Agent radius (metres). Defaults to the navmesh's. */
    get radius(): number;
    set radius(v: number);
    get height(): number;
    set height(v: number);
    /** Top speed (m/s). */
    get speed(): number;
    set speed(v: number);
    get acceleration(): number;
    set acceleration(v: number);
    /** Local (agent-vs-agent) avoidance quality. */
    get avoidance(): NavAgentAvoidance;
    set avoidance(v: NavAgentAvoidance);
    /** Separation force weight (0 = none). */
    get separation(): number;
    set separation(v: number);
    /** Area names this agent may walk (default: all). */
    get include(): string[] | undefined;
    set include(v: string[] | undefined);
    /** Area names this agent never enters. */
    get exclude(): string[] | undefined;
    set exclude(v: string[] | undefined);
    state: NavAgentState;
    /** The current velocity after avoidance (m/s). */
    readonly velocity: Vec3;
    /** The velocity the corridor asked for, before avoidance. */
    readonly desiredVelocity: Vec3;
    /** Metres left along the corridor (-1 = no target). */
    remainingDistance: number;
    /** Where the agent is going, or null. */
    get target(): Vec3 | null;
    get hasPath(): boolean;
    private _crowd;
    private _slot;
    private _target;
    /** velocity-driven (`move`) rather than target-driven */
    private _steering;
    private _faceX;
    private _faceZ;
    private _retryAt;
    private _lastSeen;
    private _still;
    private _near;
    private _slow;
    onAttach(): void;
    /** A parameter changed: push the agent's params to the crowd (a no-op until it has a slot —
     *  `_join` sends them with the add). */
    protected flush(): void;
    onDetach(): void;
    /** Walk to a point. False = no walkable polygon near it (or no navmesh) — the current target stays. */
    goTo(target: Vec3Like): boolean;
    /** Drop the target and decelerate to a stop. */
    stop(): void;
    /**
     * Steer by velocity instead of a target — a player on WASD, a scripted push: the crowd keeps
     * the node on the mesh and avoids the other agents, no path and no arrival. Call it every fixed
     * step (the last velocity holds until the next call); `move(0, 0)` stops. Cancels `goTo`.
     * False = no navmesh / off the mesh.
     */
    move(vx: number, vz: number): boolean;
    /** Teleport (a spawn, a respawn). The target, if any, is kept. */
    warp(p: Vec3Like): void;
    private params;
    updateFixed(dt: number): void;
    private finish;
    private face;
}
