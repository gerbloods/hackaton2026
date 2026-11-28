/**
 * App analytics: what the app's users open and press, sent to an analytics service (the
 * lecodes-analytics repo; `analytics.le.codes` unless app.json names another).
 *
 * Off unless the project asks: `"analytics": { "key": "lak_…" }` in app.json makes the compile put
 * `__analyticsStart({ key, url, release })` at the top of the entry (compile/analyticsCompile.ts).
 * Without it nothing references this module's start and the bundle carries none of it — the UI's
 * dispatch only tests an empty slot (core/analyticsHook.ts).
 *
 * What is recorded, with no code in the app:
 *   open    a session started (`first` on the install's first one); again after 30 min in the background
 *   screen  a destination with a name opened (`UIScreen(...).named("home")`)
 *   leave   it closed, or another one covered it, after `dur` ms
 *   press   a tap: where inside the element (lx, ly), where on the display (sx, sy), the element's
 *           size (ew, eh) — fractions, never pixels of a picture. The element is the pressed one
 *           when it has a name, else its nearest ancestor that has one (a button with no name
 *           inside `themeRow` counts for `themeRow`); with none under the screen, the press is
 *           recorded with its point on the display only.
 * A name is the project's `.named("x")`, else the variable or component the element is declared as
 * (`__an`, put there by the compile: compile/autoNameMacro.ts).
 *   submit  a submit of an input with a name (the fact, never the value)
 * and `analytics.track(name, props)` for what only the app knows.
 *
 * Who: a random id per install, nothing more — until the app says `analytics.identify(user.id)` after
 * a sign-in. From then on batches carry that id, the service counts the install's events (the ones
 * before the sign-in too) for that user, and the same user on another device is one person.
 * `analytics.reset()` at sign-out ends it: the device gets a new install id, so whoever uses it next
 * is someone else. The id is the app's own (a database id), never an email or a phone number.
 * An app that signs in through its backend's `withAuth` writes neither call: with
 * `"analytics": { "identify": true }` in app.json the transport tells whose session answered each
 * call (the id in the project's user model) and the two happen by themselves.
 *
 * Events wait in memory and go as one batch every 10 s, at 50 of them, and when the app is paused;
 * a session's first batch goes after 2 s, so a visit shorter than the wait is still counted.
 * A batch that did not reach the service is kept (on the device too, at a pause) and sent later.
 */
/** What the compile bakes in from app.json. */
export interface AnalyticsConfig {
    key: string;
    url: string;
    release?: string;
    identify?: boolean;
}
/** The app's own events. Screens and presses of named elements are recorded without any code; this
 *  is for what only the app knows — a purchase, a level finished. A no-op in a project without
 *  `"analytics"` in app.json, and in a bundle a developer runs. */
export declare const analytics: {
    /** Record `name` with optional flat props: `analytics.track("purchase", { total: 40 })`. Never
     *  put what identifies a person here. */
    track(name: string, props?: Record<string, string | number | boolean>): void;
    /** Say who is signed in: `analytics.identify(user.id)` after a sign-in (and at every start while
     *  signed in — it is kept on the device either way). This install's events, the earlier ones too,
     *  then count for that user, on every device they sign in on. `id` is YOUR id of the user (a
     *  database id): an email or a phone number is refused — it would put a person's contact into
     *  every batch. Another user's id without a `reset()` between is a `reset()` first. */
    identify(id: string | number): void;
    /** The user signed out: what follows is not theirs. The device gets a new install id — whoever
     *  signs in next (or nobody) is another person to the service — and a new session. */
    reset(): void;
};
