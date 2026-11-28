/** The host's own kinds, or the name of a kind a plugin brings (`"location"`, `"speech"`,
 *  `"contacts"`, `"calendar"`, `"acme.bluetooth"`).
 *  `"notifications"` is the one permission of local notifications (`notifications.schedule` asks it
 *  itself the first time) and of remote push alike — one OS switch stands behind both. */
export type PermissionKind = "camera" | "microphone" | "notifications" | (string & {});
/** "prompt" = never asked: `request` shows the dialog. "denied" = refused, or restricted by the
 *  device's policy; the OS decides whether a `request` asks again (iOS never does: `openSettings`). */
export type PermissionState = "granted" | "denied" | "prompt";
export declare const permissions: {
    /** The state of `kind` without a prompt. On the web the browser may not know before a request
     *  (Safari before 16, Firefox for the camera): "prompt" then. */
    query(kind: PermissionKind): Promise<PermissionState>;
    /** Ask for `kind`: the dialog when it was never asked, the state after it (or the state as it
     *  stands when the OS will not ask again). Ask where the user expects it — the first tap on the
     *  record button, not the start of the call. */
    request(kind: PermissionKind): Promise<PermissionState>;
    /** Open the app's own page of the system settings: where a denied permission is turned back on
     *  (iOS asks exactly once). A no-op where there is no such page (web). */
    openSettings(): void;
};
