import type { BiometricKind, BiometricOptions, BiometricStatus } from "../contract";
export type { BiometricKind, BiometricOptions, BiometricStatus };
/**
 * The device owner's confirmation — Face ID / Touch ID, an Android fingerprint or face, optionally
 * the passcode in their place. `Biometrics.supported` reports whether this host registered the
 * service; `status().available` whether a biometric can confirm now.
 */
export declare const Biometrics: {
    /** Whether this host registered a "biometrics" service. */
    readonly supported: boolean;
    /** Whether a biometric can confirm the owner (a sensor AND something enrolled), and which one the
     *  device has — to label a button. Never prompts. On a host without the service:
     *  `{ available: false, kind: "unknown" }`. */
    status(): Promise<BiometricStatus>;
    /** Show the system's dialog with `reason`. true = the owner confirmed; false = the dialog closed
     *  without it (cancelled, dismissed). Rejects "unavailable" (nothing to confirm with — also on a
     *  host without the service), "lockout" (too many failed attempts), "busy" (a dialog is up),
     *  "failed" (not recognized, or the dialog could not be shown). `allowPasscode` lets the device's
     *  passcode / PIN stand in for the biometric. */
    authenticate(options: BiometricOptions): Promise<boolean>;
};
