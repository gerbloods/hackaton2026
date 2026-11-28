import { ServiceChannel } from "../../../../plugin";
import type { AppleCredential, AppleSignInEvents, AppleSignInOptions, AppleSignInParams } from "../contract";
/** What the halves register under. */
export declare const NAME = "appleSignIn";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** Show the system's sheet. Resolves with the credential, or with null when the person closed
 *  the sheet. One sheet at a time.
 *  Rejects with "busy" / "failed". */
export declare const signIn: (service: ServiceChannel<AppleSignInEvents>, options?: AppleSignInOptions) => Promise<AppleCredential | null>;
/** A method of the contract. */
export type Method = "signIn";
/** Whether this host has the service "appleSignIn" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The service "appleSignIn" with the wire's methods as its own. */
export declare class AppleSignInBase extends ServiceChannel<AppleSignInEvents> {
    constructor(params?: AppleSignInParams);
    /** Show the system's sheet. Resolves with the credential, or with null when the person closed
     *  the sheet. One sheet at a time.
     *  Rejects with "busy" / "failed". */
    signIn(options?: AppleSignInOptions): Promise<AppleCredential | null>;
}
export type AppleSignIn = AppleSignInBase & {
    /** Whether this host registered the service "appleSignIn". */
    readonly supported: boolean;
    /** Whether the host's half has `method`: false on a host whose half is older than it. */
    supports(method: Method): boolean;
};
export declare const AppleSignIn: AppleSignIn;
