import { ServiceChannel } from "../../../../plugin";
import type { TorchEvents, TorchInfo, TorchParams, TorchState } from "../contract";
/** What the halves register under. */
export declare const NAME = "torch";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** What the device's torch can do. Never prompts, never rejects. */
export declare const info: (service: ServiceChannel<TorchEvents>) => Promise<TorchInfo>;
/** Whether the torch is lit, and how bright. Off on a device without one. Never rejects. */
export declare const state: (service: ServiceChannel<TorchEvents>) => Promise<TorchState>;
/** Light the torch (`on`) at `level` — a fraction of full brightness, (0, 1]; left out, the
 *  platform's default (iOS: full, Android: the flash's default strength) — or turn it off (`level`
 *  is not read then). Resolves with the state the torch is in after it.
 *  `unavailable`: no torch, or the system holds it back (iOS: the LED is too hot). `busy`: the
 *  camera holds it (Android: another app, or a camera of this one, has it open). `failed`:
 *  anything else.
 *  Rejects with "unavailable" / "busy" / "failed". */
export declare const set: (service: ServiceChannel<TorchEvents>, on: boolean, level?: number) => Promise<TorchState>;
/** A method of the contract. */
export type Method = "info" | "state" | "set";
/** Whether this host has the service "torch" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The service "torch" with the wire's methods as its own. */
export declare class TorchBase extends ServiceChannel<TorchEvents> {
    constructor(params?: TorchParams);
    /** What the device's torch can do. Never prompts, never rejects. */
    info(): Promise<TorchInfo>;
    /** Whether the torch is lit, and how bright. Off on a device without one. Never rejects. */
    state(): Promise<TorchState>;
    /** Light the torch (`on`) at `level` — a fraction of full brightness, (0, 1]; left out, the
     *  platform's default (iOS: full, Android: the flash's default strength) — or turn it off (`level`
     *  is not read then). Resolves with the state the torch is in after it.
     *  `unavailable`: no torch, or the system holds it back (iOS: the LED is too hot). `busy`: the
     *  camera holds it (Android: another app, or a camera of this one, has it open). `failed`:
     *  anything else.
     *  Rejects with "unavailable" / "busy" / "failed". */
    set(on: boolean, level?: number): Promise<TorchState>;
}
