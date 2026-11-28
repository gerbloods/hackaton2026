export declare const SDK_VERSION = "2.14.9";
/** The major of a semver string, or null when it is not one. */
export declare const sdkMajor: (version: string | null | undefined) => number | null;
/** The `// sdk: <version>` line of a compiled bundle's header (sdk/src/compile/header.ts), read from
 *  its first bytes; null for a bundle compiled before the line existed (SDK 0.x / 1.x — the
 *  pre-tree contract, which no 2.x host runs). */
export declare const bundleSdkVersion: (head: string) => string | null;
/** Whether a host embedding `hostVersion` can run a bundle whose header carries `bundleVersion`
 *  (null = no line = pre-2.0 contract): the majors must match. */
export declare const bundleRunsOn: (bundleVersion: string | null, hostVersion: string) => boolean;
