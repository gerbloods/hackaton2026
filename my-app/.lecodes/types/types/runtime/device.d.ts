import { Quat } from "../math/quat";
import { Vec3 } from "../math/vec";
type ResizeCallback = (width: number, height: number) => void;
type HdrChangeCallback = (headroom: number) => void;
type DeviceEventMap = {
    resize: ResizeCallback;
    /** Connectivity came back (best-effort, navigator.onLine semantics). */
    online: () => void;
    /** Connectivity was lost. */
    offline: () => void;
    /** The headroom the 3D engine renders to moved (`device.hdr.headroom`): the display ramped up to
     *  its peak after launch, brightness changed, the window went to another screen. */
    hdrchange: HdrChangeCallback;
};
/** Semantic haptic styles for `device.vibrate`. Impact styles (`light`/`medium`/`heavy`/`soft`/
 *  `rigid`) are a physical "tap" of varying weight; notification styles (`success`/`warning`/`error`)
 *  cue an outcome; `selection` is a light tick for a value change; `tick` is the device's own short
 *  tap (Android's `EFFECT_TICK`, tuned by the vendor — its weight differs between phones; a `rigid`
 *  impact on iOS); `thud` is a dull, strong thump — the motor at full strength, without
 *  the crisp click of `heavy`. Chosen to map 1:1 onto iOS
 *  `UIFeedbackGenerator` and, on Android, `HapticFeedbackConstants` / `VibrationEffect` — so the same
 *  call feels native everywhere, rather than a duration that only web/Android can honor. */
export type HapticStyle = "light" | "medium" | "heavy" | "soft" | "rigid" | "success" | "warning" | "error" | "selection" | "tick" | "thud";
/** Options for `device.motion.start`. */
export interface MotionOptions {
    /** Sensor update interval in seconds (default 1/60). The sensor fuses at ≥ this rate in the
     *  background; you poll the freshest sample each frame, so this is a floor, not a sync. */
    interval?: number;
    /** Frame the readables are delivered in. "world" (default): engine Y-up, screen-oriented — drops
     *  straight into `camera.quaternion` / any node. "device": the raw sensor frame, no conversion. */
    frame?: "world" | "device";
}
export declare const device: {
    /** Which INPUT MODEL the app is running under — the thing to branch on when a build needs
     *  mouse-look instead of on-screen sticks. It is not the OS name: a Mac reports `"desktop"`,
     *  like Windows and Linux do (the OS/version detail is host-side, not here). */
    readonly platform: "web" | "android" | "ios" | "desktop" | string;
    readonly language: string;
    /** Display device-pixel ratio (physical px per logical/CSS px): 1 on standard displays, 2–3 on
     *  retina / iOS. Bake a Canvas at this ratio for crisp output without hardcoding, e.g.
     *  `new Canvas(w, h, { pixelRatio: device.pixelRatio })`. NOTE: the web 2D/GL surface currently
     *  renders at logical resolution, so on web this only helps UI canvases / is forward-looking for
     *  2D; on iOS (physical surface) it makes 2D canvases crisp. Falls back to 1 if the host omits it. */
    readonly pixelRatio: number;
    /** Current display width in logical px — the same value the "resize" event delivers, but readable at
     *  any time (not only inside the listener). 0 until the host has reported a size. */
    readonly width: number;
    /** Current display height in logical px — the same value the "resize" event delivers, readable at any
     *  time. 0 until the host has reported a size. */
    readonly height: number;
    /** Opt into the precise-touch system where the platform supports it. OFF by default. When on, fast
     *  strokes are sampled at the touch digitizer's full rate (iOS coalesced touches, ≈120–240 Hz) instead
     *  of once per display frame (~60 Hz), so a pointer-heavy app (drawing, handwriting, dragging) gets more
     *  points and smoother lines. Leave it off for tap/button UIs. No-op on hosts without a coalesced-input
     *  concept (web already coalesces pointermove; headless). */
    setPreciseTouch(enabled: boolean): void;
    /** Fire a one-shot haptic of the given semantic `style` (default `"medium"`) — a physical tap on
     *  supported hardware (iOS Taptic Engine, Android vibrator). Chosen by meaning, not duration, so it
     *  feels native on each platform; see {@link HapticStyle}. Host-gated: a silent no-op where there's
     *  no haptic hardware (iPad, older iPhones, web, headless). */
    vibrate(style?: HapticStyle): void;
    /** The host's performance overlay: one line over everything with the frames per second the
     *  display actually got, how evenly they came (`66 fps · 73% even` is judder, `60 fps · 100% even`
     *  is smooth), and the GPU's and the main thread's milliseconds per frame. The host measures and
     *  draws it itself about once a second — nothing of it runs in the app's JS, so it does not change
     *  what it measures. It belongs to the host, not to the project: it stays on when another project
     *  is opened. Reads `false`, and writing does nothing, on hosts without one (web, headless). */
    statsOverlay: boolean;
    /** Cap the frame rate: the host runs the frame — the tick, the 3D scene — at most `fps` times a
     *  second. `0` removes the cap: the display's own rate (120 on a 120 Hz phone), or, with vsync
     *  off, as fast as the host renders. A REQUEST, not a state the app owns: a phone asks its panel
     *  for the rate (a 120 Hz panel at 60 shows every frame for a full period — even, cooler) and an
     *  OEM may refuse the switch, in which case the host renders every second refresh instead; the
     *  screen's own maximum always wins. The tick IS the frame here, so a cap of 30 is 30 Hz of game
     *  logic and input sampling too — raise it for gameplay. Host state: it stays through a project
     *  swap. A no-op on hosts whose loop has no pacing of its own (web, headless). */
    setFrameRate(fps: number): void;
    /** Vertical sync: `false` presents without waiting for the display's refresh — the lowest input
     *  latency, tearing possible, and with no cap set (`setFrameRate(0)`) the loop renders as fast as
     *  it can. Set a cap unless you are measuring. Desktop only: a mobile compositor never presents
     *  outside the refresh. Returns whether the host took the request (`false` on a host without
     *  the switch), so a settings menu can hide the toggle. */
    setVsync(enabled: boolean): boolean;
    /** The display's refresh rate in Hz: the fastest the screen offers the app — 120 on a 120 Hz
     *  phone whatever mode a cap has put it in (an iPhone's 60 unless the app's Info.plist lifts the
     *  floor), the monitor's current mode on desktop. The sensible choices of a frame-rate menu are
     *  its divisors. 0 where the host cannot tell (web). */
    readonly displayRefreshRate: number;
    /** Device-orientation sensor (gyro + accelerometer, fused) for tilt/steering and magic-window /
     *  360° panoramas. Poll `attitude` / `gravity` inside setLoop; they return the freshest fused
     *  sample, so the sensor rate need not match your frame rate. Host-gated: a no-op with no sensor. */
    motion: {
        /** Whether this device has the motion sensors at all (no gyro → false; iPad/older, web, headless). */
        readonly available: boolean;
        /** Whether updates are currently running (start succeeded and stop hasn't been called). */
        readonly enabled: boolean;
        /** Begin sensor updates. Resolves to whether it actually started (false = no sensor / denied).
         *  Async so a web host can await its permission prompt; native resolves immediately. */
        start(options?: MotionOptions): Promise<boolean>;
        /** Stop sensor updates and release the sensor (battery). */
        stop(): void;
        /** Capture the current heading as "forward" — a yaw-only recenter (pitch/roll stay gravity-
         *  referenced, so the horizon stays level). No-op in the "device" frame. */
        recenter(): void;
        /** The device's current orientation as a `Quat`. In the "world" frame (default) it's engine Y-up
         *  and screen-oriented, so `camera.quaternion = device.motion.attitude` is a complete magic-window
         *  / panorama camera. `Quat.identity` until the first sample arrives / when not running. */
        readonly attitude: Quat;
        /** Gravity direction for tilt controls. In the "world" frame it's SCREEN space (x → right, y →
         *  down, matching clientX/clientY), orientation-aware — a 2D game reads `gravity.x / gravity.y`.
         *  `(0,0,0)` when not running. */
        readonly gravity: Vec3;
    };
    /** The display's extended dynamic range — HDR: the FACTS about the display. On the macOS desktop
     *  host, in a visible window on a screen with headroom above SDR white (Apple's XDR panels, an HDR
     *  external display), the 3D surface is float and the engine renders past 1.0: 1.0 is the white of
     *  the UI and of a diffuse white surface, and the sun, emissives and speculars climb up to
     *  `headroom` times that. Everywhere else it is SDR (the other hosts, a hidden window, a render to
     *  PNG): `available` false, `headroom` 1. The LOOK on such a display — how much of the picture
     *  reaches for the peak, where white lands — is the scene's: `scene.postProcessing.hdr`.
     *
     *  Branch content on `available`, not on `headroom` — the live value ramps up from 1 over the
     *  first seconds after launch and follows the brightness keys. Particle `emissive` is the thing
     *  to raise: it is in post-exposure units (1 = white on screen) and everything above that clips on
     *  SDR, so an HDR display is the only place a fireball peaking at 8 reads as one. */
    hdr: {
        /** Whether the surface can show anything above SDR white at all (`maxHeadroom > 1`). */
        readonly available: boolean;
        /** The peak the display can reach, as a multiple of SDR white (a 1600-nit XDR panel reports up
         *  to 16). Constant for the surface; 1 on SDR. */
        readonly maxHeadroom: number;
        /** The headroom the engine renders to right now — the screen's current peak as a multiple of SDR
         *  white, quantised to half-stops. Moves with brightness and the screen under the window
         *  (`hdrchange` event); never below 1. */
        readonly headroom: number;
    };
    /** Current connectivity — best-effort navigator.onLine semantics: `false` only when the platform
     *  is sure there's no network. `true` on hosts that don't track it. Change events: `"online"` /
     *  `"offline"`. */
    readonly online: boolean;
    addEventListener<E extends keyof DeviceEventMap>(channel: E, callback: DeviceEventMap[E]): void;
    removeEventListener<E extends keyof DeviceEventMap>(channel: E, callback: DeviceEventMap[E]): void;
};
export {};
