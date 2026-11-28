export type AppState = "active" | "background";
/** `"landscape"` — either landscape direction (sensor landscape), `"portrait"` — upright only,
 *  `"auto"` — released: the device's own rotation rules apply. */
export type OrientationLock = "auto" | "portrait" | "landscape";
type AppEventMap = {
    /** The app left the foreground (home button, tab hidden, another app on top). Delivered before
     *  the host halts the frame loop — the last chance to persist state / pause work. */
    pause: () => void;
    /** The app returned to the foreground; frames are running again. */
    resume: () => void;
    /** A link arrived while the app was running (warm deep link). `app.launchUrl` is already
     *  updated to the same value when this fires. */
    url: (url: string) => void;
    /** The on-screen keyboard changed. `height` mirrors `app.keyboardHeight` (the raw overlap, see
     *  there); `duration` is the platform's keyboard animation duration in ms (0 where none) — pass
     *  it to `animateTo` to move a composer in sync with the keyboard. */
    keyboard: (height: number, duration: number) => void;
};
/** The installed app this bundle runs in — see `app.host`. */
export interface AppHost {
    /** The store build's version string (Android versionName, iOS CFBundleShortVersionString; app.json
     *  `version` in a `lecodes app` shell). `undefined` where the host is not an installed app. */
    version?: string;
    /** The store build's build number (versionCode / CFBundleVersion; app.json `buildNumber` /
     *  `versionCode`). `undefined` where the host is not an installed app, `0` when not numeric. */
    build?: number;
    /** The SDK embedded in the host — the lecodes-ios-sdk / lecodes-android-sdk release a shell pins,
     *  the runtime's version elsewhere. */
    sdk: string;
}
/** The bundle that is running — see `app.bundle`. */
export interface AppBundle {
    /** The SDK this bundle was compiled with (`app.sdkVersion`). */
    sdk: string;
    /** When it was compiled (ISO 8601) — the `// last-updated:` header line; `undefined` on a bundle
     *  without it. */
    updatedAt?: string;
    /** The git commit it was compiled from — the `// commit:` header line: a hub deployment's
     *  commit, the project's HEAD for the bundle a shell carries when it is that commit's build.
     *  `undefined` on a bundle compiled outside a repository, on a shell's bundle compiled from
     *  uncommitted changes or (a project with server code) without its server URL — it then takes
     *  hub's build at its first launch —, and on a host that does not read the line yet
     *  (feature-detect by the value). What names a build: `updatedAt` of a bundle taken from a hub
     *  environment is the date it was made current there, not its compile time. */
    commit?: string;
}
/** Where the app's over-the-air updates come from — see `app.update`. */
export interface AppUpdate {
    /** The source the app set with `setSource`, `null` while it updates from the one its build
     *  carries (app.json `"update"`) — and on every host that is not a shell. */
    readonly source: string | null;
    /** Take newer bundles from `url` (an https address of a compiled bundle: another environment of
     *  the project on hub, any hosting) from the NEXT launch on; `null` returns to the source of the
     *  build. The choice is kept by the installed app, outside the bundle: across launches, across
     *  over-the-air updates and across store updates. The rules of an update do not change with the
     *  source: only a bundle of the app's SDK major, and never one older than the code the app holds.
     *  The bundle the previous source delivered is dropped, so the next launch starts from the one
     *  the app was built with, waits (a few seconds at most) for the new source and runs what it
     *  serves when that is newer. `false` where nothing was stored: a host that is not a shell (the
     *  LeCodes viewer, desktop, the web), or one built before this method. */
    setSource(url: string | null): boolean;
}
/** The launch screen of a shell — see `app.splash`. */
export interface AppSplash {
    /** Keep the launch screen up past the bundle's start, until `hide()`. Call it at the top level
     *  of the app, before the first `await`: the host takes the launch screen down as soon as the
     *  top level returns. `false` where nothing is held: a later call, a host that is not a shell
     *  (the LeCodes viewer, desktop, the web), or one built before this method. */
    hold(): boolean;
    /** Take the launch screen down: the app's screen is under it. An animated one (app.json
     *  `"splash.animation"`) goes at once, wherever its animation is, fading over the app;
     *  `waitForAnimation` lets the animation finish first. Nothing happens when it is not held. */
    hide(options?: AppSplashHideOptions): void;
}
/** The options of `app.splash.hide`. */
export interface AppSplashHideOptions {
    /** Let an animated launch screen play its animation to the end before it goes. Without it the
     *  launch screen goes at the call. A host built before this option always waits. */
    waitForAnimation?: boolean;
}
export declare const app: {
    /** The SDK this app was compiled with (semver, e.g. `"2.0.0"`). Its major is the bundle ↔ runtime
     *  contract: a host runs only bundles of its own major, and the launchers send it as `?sdk=` when
     *  they fetch a published bundle — the platform keeps one bundle per major. Also `app.bundle.sdk`. */
    sdkVersion: string;
    /** The INSTALLED app: the store build this bundle runs in. After an over-the-air update the code
     *  is newer than the binary, so a feature that needs native support added in a later store build
     *  (a plugin, an SDK method) branches on `app.host.sdk` / `app.host.build` — and on the feature's
     *  own check (`Push.supported`, `Physics.supported`), which is the final word. Not `typeof` of
     *  the global: every SDK wrapper is compiled into the bundle, so `typeof Push` is "object" on a
     *  host without the plugin. Minor and patch of the SDK never gate anything. */
    readonly host: AppHost;
    /** The RUNNING code: what the compiler stamped into this bundle's header. `updatedAt` is the
     *  compile time — what the updater compares before replacing a bundle (an older one never
     *  replaces a newer one), useful for an "about" screen or a support log. */
    readonly bundle: AppBundle;
    /** Over-the-air updates of a shell (`lecodes app`): which source its native updater asks for
     *  newer bundles. A build updates from the one app.json names; `setSource` moves THIS install to
     *  another one — a dev channel for the people who test a build before everyone gets it:
     *
     *  ```ts
     *  const { updateUrl } = await signInAsTester()      // the app's own server decides who gets it
     *  if (app.update.setSource(updateUrl)) toast("Restart the app to get the test build")
     *  // …and back: app.update.setSource(null)
     *  ```
     *
     *  `app.bundle.commit` says which build runs, `app.update.source` from which channel. */
    readonly update: AppUpdate;
    /** The launch screen of a shell (`lecodes app`, app.json `"splash"`): it goes when the app's code
     *  has started. An app whose first screen needs data keeps it up until the data is there, so the
     *  person never sees an empty screen between the two:
     *
     *  ```ts
     *  app.splash.hold()                       // top level, before any await
     *  Router.init(HomeScreen(await loadHome()))
     *  app.splash.hide()
     *  ```
     *
     *  The host takes it down by itself 5 seconds after the start, whatever the app does. */
    readonly splash: AppSplash;
    /** Current lifecycle state. `"background"` while the app is not the foreground app / the tab is
     *  hidden. `"active"` on hosts that don't track it. */
    readonly state: AppState;
    /** The URL the app was (most recently) opened with — the deep link — or `null` for a plain
     *  launch. Warm links update it and fire the `"url"` event. */
    readonly launchUrl: string | null;
    /** On-screen keyboard height in logical px currently overlapping the app viewport, `0` when
     *  hidden. This is the RAW overlap, independent of the focused input's `keyboardShrink` policy —
     *  with the default shrink the layout already avoids the keyboard; the main consumer is overlay
     *  mode (`keyboardShrink: false`), e.g. a chat composer's `pb`. `0` on hosts without an
     *  on-screen keyboard. */
    readonly keyboardHeight: number;
    /** Lock the screen orientation — `"landscape"` for a horizontal game (the device rotates to
     *  landscape right away and stays there whichever way it is held), `"portrait"` for upright
     *  only, `"auto"` to release. Call it once at startup; the lock is per app run (it resets
     *  when the app quits or restarts), so there is nothing to undo. The rotation arrives as an
     *  ordinary resize — layouts reflow, a scene's viewport follows. Silent no-op on hosts
     *  without a rotatable screen (desktop, headless, web). */
    setOrientation(mode: OrientationLock): void;
    /** Keep the screen on while the app is in the foreground — `true` stops the system from dimming
     *  and locking the screen when nobody touches it (a video, a recipe, a game played by tilting),
     *  `false` gives the screen back to the system's own timeout. It holds only while the app is
     *  the foreground one, and it is per app run (it resets when the app quits or restarts), so
     *  there is nothing to undo. No permission is asked. Silent no-op on hosts without a screen
     *  to keep on (desktop, headless); best-effort on the web (the Screen Wake Lock API). */
    setKeepAwake(enabled: boolean): void;
    /** Re-run this app's bundle in a fresh world — the platform's `location.reload()`. Pass `url`
     *  to reboot with different launch arguments (the new run reads them via `app.launchUrl`),
     *  `null` to reboot with a cleared one, or omit it to replay the current one. No-op on hosts
     *  without world control (headless). */
    restart(url?: string | null): void;
    /** Leave this app. Inside the LeCodes viewer that returns to the launcher (the LeCodes home
     *  screen); a standalone-built app leaves to the platform instead — Android backgrounds it,
     *  iOS ignores the call (the platform forbids programmatic exit). */
    quit(): void;
    /** Collect garbage now: what the app no longer references — a finished level's nodes, its
     *  textures and materials — is freed before this returns, not whenever the collector next runs.
     *  Call it where a pause is invisible (a loading screen, between levels), after dropping the
     *  references; never during play — a collection walks the whole heap. It also puts the next
     *  automatic collection at half again the heap it leaves: the room the next stretch of play has.
     *  `headroomMB` asks for more room when the play ahead allocates more than that — a drive that
     *  streams in hundreds of megabytes of terrain buffers: `app.gc({ headroomMB: 512 })` keeps the
     *  next collection at least 512 MB away (until it comes; then the engine's rule again). The log's
     *  `[gc]` line says what it took, what it freed and where the next one is. On iOS a request the
     *  engine serves on its own schedule, without the headroom; a no-op in the browser, where a page
     *  cannot ask for a collection. */
    gc(options?: {
        headroomMB?: number;
    }): void;
    /** Global back-press fallback (Android back button/gesture — iOS has no system back). Fires
     *  only when nothing else consumed the press: no open widget/modal claimed it, the current
     *  screen has no `onBack`, every pager is at its tab root and the router is at its
     *  stack root. The place for app-wide policy — e.g. double-press-to-quit:
     *
     *  ```ts
     *  let armedAt = 0
     *  app.onBack(() => {
     *    if (Date.now() - armedAt < 2000) { app.quit(); return }
     *    armedAt = Date.now()
     *    toast("Press back again to exit")
     *  })
     *  ```
     *
     *  Replaces the previous handler; pass `null` to remove. */
    onBack(callback: (() => void) | null): void;
    /** @deprecated Renamed `onBack` (2026-09-26). An alias for the projects compiled before the
     *  rename; removed with the release that recompiles them. */
    onBackPressed(callback: (() => void) | null): void;
    addEventListener<E extends keyof AppEventMap>(event: E, callback: AppEventMap[E]): void;
    removeEventListener<E extends keyof AppEventMap>(event: E, callback: AppEventMap[E]): void;
};
export {};
