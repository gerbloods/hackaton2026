import { ServiceChannel } from "../../../../plugin";
import type { BiometricOptions, BiometricStatus, BiometricsEvents, BiometricsParams } from "../contract";
/** What the halves register under. */
export declare const NAME = "biometrics";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** Whether a biometric can confirm the owner, and which one the device has. Never prompts. */
export declare const status: (service: ServiceChannel<BiometricsEvents>) => Promise<BiometricStatus>;
/** Show the system's dialog. Resolves with true when the owner confirmed, with false when the
 *  dialog closed without it: the person cancelled, the system dismissed it (the app went to the
 *  background). One dialog at a time.
 *  `unavailable`: nothing to confirm with (no biometric enrolled; with allowPasscode, no passcode
 *  either). `lockout`: too many failed attempts locked the biometric until the device is unlocked
 *  with its passcode (with allowPasscode the dialog offers the passcode instead). `busy`: a dialog
 *  is up. `failed`: the person was not recognized (iOS closes its dialog after a few attempts), or
 *  the dialog could not be shown (the app is in the background).
 *  Rejects with "unavailable" / "lockout" / "busy" / "failed". */
export declare const authenticate: (service: ServiceChannel<BiometricsEvents>, options: BiometricOptions) => Promise<boolean>;
/** A method of the contract. */
export type Method = "status" | "authenticate";
/** Whether this host has the service "biometrics" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The service "biometrics" with the wire's methods as its own. */
export declare class BiometricsBase extends ServiceChannel<BiometricsEvents> {
    constructor(params?: BiometricsParams);
    /** Whether a biometric can confirm the owner, and which one the device has. Never prompts. */
    status(): Promise<BiometricStatus>;
    /** Show the system's dialog. Resolves with true when the owner confirmed, with false when the
     *  dialog closed without it: the person cancelled, the system dismissed it (the app went to the
     *  background). One dialog at a time.
     *  `unavailable`: nothing to confirm with (no biometric enrolled; with allowPasscode, no passcode
     *  either). `lockout`: too many failed attempts locked the biometric until the device is unlocked
     *  with its passcode (with allowPasscode the dialog offers the passcode instead). `busy`: a dialog
     *  is up. `failed`: the person was not recognized (iOS closes its dialog after a few attempts), or
     *  the dialog could not be shown (the app is in the background).
     *  Rejects with "unavailable" / "lockout" / "busy" / "failed". */
    authenticate(options: BiometricOptions): Promise<boolean>;
}
