import { Node, Quat, Scene, Vec3, type ClickEvent, type DismissOptions, type FetchResponse, type File, type NodeEvents, type PresentOptions, type QuatLike, type SceneOptions, type TouchStartEvent, type Vec3Like } from "../../../../plugin";
import { type ControlsHandle, type ControlsOptions } from "./controls";
import type { ARErrorCode, ARMode, HitTarget, PlaneChange, PlaneDetection, PlaneType, StartOptions, TrackingReason, TrackingState, WorldAlignment } from "../contract";
export type { ARErrorCode, ARMode, ControlsHandle, ControlsOptions, HitTarget, PlaneChange, PlaneDetection, PlaneType, TrackingReason, TrackingState, WorldAlignment, };
/** A pose in the scene's world: metres, Y up. */
export type ARPose = {
    position: Vec3;
    rotation: Quat;
};
/** A pose as `scene.anchor()` takes it. */
export type ARPoseLike = {
    position: Vec3Like;
    rotation: QuatLike;
};
/** What `scene.hitTest()` finds under a point, nearest first. */
export type ARHitResult = {
    pose: ARPose;
    /** "plane": on a detected plane (`plane`); "estimated": on a point of the feature cloud or an
     *  estimated surface. */
    type: "plane" | "estimated";
    plane: ARPlane | null;
    /** Metres from the camera. */
    distance: number;
};
/** The estimated light (`lightEstimation`): an ambient intensity (1000 = neutral) and a colour
 *  temperature in kelvin. */
export type ARLightEstimate = {
    intensity: number;
    temperature: number;
};
/** The session failed and is over: "unavailable" (no ARKit / ARCore, ARCore declined), "camera",
 *  "failed". */
export type ARError = {
    code: ARErrorCode;
    message: string;
};
/** A plane found, moved or grown, or gone (`mergedInto`: the plane that absorbed it). */
export type ARPlaneEvent = {
    plane: ARPlane;
    change: PlaneChange;
    mergedInto: ARPlane | null;
};
export type ARSceneOptions = SceneOptions & {
    /** "world" (default): planes, hit tests, anchors, image and QR targets. "images": image and QR
     *  targets only — lighter on iOS; no planes, no hit test, no `root`. */
    mode?: ARMode;
    /** How far in front of the user `root` is placed, metres (default 1): along the camera's heading,
     *  on the floor. */
    rootDistance?: number;
};
export type AROpenOptions = PresentOptions & Omit<StartOptions, "mode" | "images" | "codes"> & {
    /** The scene's ambient (its `environmentIntensity`) follows the estimated light; turns
     *  `lightEstimation` on. */
    followLight?: boolean;
};
export type ARSceneEvents = {
    tracking: (state: TrackingState, reason: TrackingReason | null) => void;
    plane: (event: ARPlaneEvent) => void;
    light: (estimate: ARLightEstimate) => void;
    error: (error: ARError) => void;
    /** The session ended on its own — the user left it (the back gesture of an immersive web session)
     *  or the system took it — and the scene leaves: popped when it is the router's top, else closed
     *  (`onClose` is where an app opens what comes next, as after `scene.close()`). Not an error. Sent
     *  before the scene leaves. (A `Router.pop()` of an AR scene by the app does NOT end its session:
     *  a covered scene comes back with it — on the web an immersive session then stays on; `close()`
     *  ends it.) */
    end: (reason: "user" | "system") => void;
};
export type AnchorEvents = NodeEvents & {
    /** The anchor began tracking: found, placed, or regained after a relocalization. */
    track: () => void;
    /** The anchor lost tracking: it stays where it was last seen. */
    untrack: () => void;
};
/**
 * A node the AR session drives: it follows a place in the room (`scene.anchor(pose)`, `scene.root`),
 * an image (`scene.createAnchor(image)`) or a QR code (`scene.createQRAnchor(text, size)`). Put
 * content under it. `tracked` says whether the session holds it now; `track` / `untrack` fire when
 * that changes.
 */
export declare class Anchor extends Node {
    /** Whether the session holds the anchor now (it moves with what it follows). */
    get tracked(): boolean;
    addEventListener<K extends keyof AnchorEvents>(channel: K, callback: AnchorEvents[K]): void;
    removeEventListener<K extends keyof AnchorEvents>(channel: K, callback: AnchorEvents[K]): void;
    /** Stop following: the session lets it go (it stays where it was) and it leaves the scene. */
    remove(): void;
}
/**
 * An anchor that follows an image (`scene.createAnchor(image, physicalWidth)`) or a printed QR code
 * (`scene.createQRAnchor(text, size)`, `code` its text): while tracked it sits on it — a rigid pose
 * in metres, no scale: its centre, Y out of it, the image in X (its width; a code's top edge) and Z
 * (towards its bottom). How big it is, is `extent`.
 */
export declare class ImageAnchor extends Anchor {
    constructor(physicalWidth: number);
    /** [width, height] in metres, along the anchor's X and Z: the session's estimate of the printed
     *  image, refined while it tracks it. Before the image is first found: [physicalWidth, 0] — the
     *  height comes with the image's proportions, which the session reads, at the first `track`. A QR
     *  code's is [size, size] from the start (a code is square). */
    get extent(): [number, number];
    /** The text of the QR code the anchor follows (`createQRAnchor`); null for an image's. */
    get code(): string | null;
}
/** A surface the session found: a floor, a table, a wall. Its node sits at the plane's centre with Y
 *  along its normal; `extent` and `polygon` are in that space. */
export declare class ARPlane extends Anchor {
    /** The session's id of the plane (`ARHitResult.plane`, `mergedInto`). */
    readonly planeId: number;
    constructor(planeId: number);
    get type(): PlaneType;
    /** [width, depth] in metres, along the plane's X and Z. */
    get extent(): [number, number];
    /** The boundary as x, z pairs in the plane's space (metres). */
    get polygon(): readonly number[];
    /** The plane's centre in the world. */
    get center(): Vec3;
}
/**
 * A 3D scene over the device camera with world tracking: the session (the "ar" plugin) moves
 * `scene.camera` and draws the camera image behind everything, every frame. Everything of `Scene`
 * applies. `ARScene.supported` says whether this host has the plugin.
 *
 * ```ts
 * const scene = new ARScene()
 * scene.root.add(await Model.load(asset('./chair.glb')))
 * await scene.open()          // camera permission → warm render → session → on screen, drawn
 * ```
 */
export declare class ARScene extends Scene {
    /** Whether this host registered the "ar" service (the app lists the plugin, the host has a half). */
    static get supported(): boolean;
    readonly mode: ARMode;
    /** Metres between the user and `root` when it is placed (`rootDistance` option, default 1). */
    readonly rootDistance: number;
    /** `open()` warm-renders the scene first (default true). */
    useWarmRender: boolean;
    private _opening;
    /** The wait of `open()` / `Router.push` for the presented scene's first frame (`_presented`), and
     *  the navigation epoch of its present. */
    private _shown;
    /** The open's start while it is out (`_begin`). `closed`: close() ended its session meanwhile — the
     *  half refuses a start its close cut short ("failed"), which is the close's doing: the open was
     *  superseded, not failed. `images` / `codes`: the image / QR targets changed meanwhile, which the
     *  start did not carry (it read them when it was sent) — the set goes to the session once it runs. */
    private _startOut;
    /** A `setImages` / `setCodes` is due at the end of this turn (`_setTargets`). */
    private readonly _due;
    /** The QR targets (`createQRAnchor`). */
    private readonly _codes;
    /** This host's half is older than the QR targets: said once. */
    private _codesWarned;
    private _options;
    private _root;
    /** The floor's height (world Y, metres): the first horizontal plane below the camera this session
     *  found. Null until one is; `root` is placed on it. */
    private _floor;
    /** The image targets. `source` is held for the bytes: a fetched response owns its buffer, which the
     *  host frees once the response is collected — the File the session is handed only names it. */
    private readonly _images;
    /** The pose anchors: pinned again where they are when a session starts. (`root` is not one: a
     *  session pins it on its own first floor.) */
    private readonly _pinned;
    private readonly _planes;
    private _trackingState;
    private _trackingReason;
    private _light;
    private _showPlanes;
    private _baseIntensity;
    private readonly _arListeners;
    constructor(options?: ARSceneOptions);
    /** The tracking quality: "notAvailable" before a session, "limited" (with `trackingReason`) while
     *  it settles or struggles, "normal". */
    get trackingState(): TrackingState;
    get trackingReason(): TrackingReason | null;
    /** The planes the session holds now. */
    get planes(): ARPlane[];
    /** The latest light estimate (`lightEstimation`), null before one. */
    get lightEstimate(): ARLightEstimate | null;
    /** A grid drawn on every plane (each plane's child mesh). */
    get showPlanes(): boolean;
    set showPlanes(on: boolean);
    /** The place in front of the user: an anchor `rootDistance` metres ahead of the camera along its
     *  heading, on the floor — the first horizontal plane below the camera the session finds; it is
     *  pinned there and fires `track` then — turned the way the user looks (its −Z along the heading,
     *  so a model's front, +Z, faces the user). Until the floor is found (and on the web, which finds
     *  none) it sits the same way at the camera's own height, not pinned. Made on first use; put
     *  content under it. `placeRoot()` puts it in front of the user again. Not in "images" mode. */
    get root(): Anchor;
    /** Put `root` in front of the user again — where they look now, `rootDistance` metres ahead, on the
     *  floor if one is known (the camera's height otherwise), facing them: a "reset" button, or a
     *  placement after the user has moved. Makes `root` when there is none yet. */
    placeRoot(): Anchor;
    /** An anchor that follows an image (a printed marker, a poster): the session finds it in the camera
     *  image and keeps the anchor on it — a rigid pose in metres (its centre, Y out of the image, the
     *  image in XZ), its size `anchor.extent`. `physicalWidth` = the printed width in metres. Hidden
     *  while not tracked. Before `open()`, or any time: on a running scene the image set is updated in
     *  place — the tracking, the planes and the anchors stay. */
    createAnchor(source: FetchResponse | File, physicalWidth?: number): ImageAnchor;
    /** An anchor that follows a printed QR code whose text is `text`: the session finds the symbol in
     *  the camera image and keeps the anchor on it, as on an image — a rigid pose in metres (its centre,
     *  Y out of the symbol, X along its top edge, Z towards its bottom), `anchor.extent` = [size, size].
     *  `size` = the printed side of the symbol in metres (its modules, no quiet zone): how far it is
     *  comes from it. Hidden while not tracked. Before `open()`, or any time: on a running scene the set
     *  of codes is updated in place. The web finds codes first (WebXR); on a host whose `ar` plugin does
     *  not track them the anchor is never tracked, and the console says so. `text` null or "" = ANY
     *  code: the first symbol decoded (a test, a plaque whose text the app does not know). */
    createQRAnchor(text: string | null, size: number): ImageAnchor;
    /** An anchor at `pose` (a hit test's, say): the session keeps it where it is in the room as its
     *  map of the world improves. `anchor.remove()` lets it go. */
    anchor(pose: ARPoseLike): Anchor;
    /** What is under a point of the scene's view, nearest first — the point as the scene's touches
     *  give it (`ev.clientX` / `ev.clientY` of a `click` or a `touchstart`); empty when nothing is — and
     *  always on the web, which finds no surfaces. Rejects without a running session. */
    hitTest(x: number, y: number, target?: HitTarget): Promise<ARHitResult[]>;
    /** The latest camera image as a JPEG `File` (the camera's alone; `capture()` is the composite).
     *  Rejects without a running session. */
    captureFrame(): Promise<File>;
    /**
     * Let the user place & manipulate a node with touch gestures — the staple AR object-placement
     * interaction: ONE finger drags it over what the session finds under the finger (a plane), or across
     * the ground where it finds nothing; TWO fingers pinch to scale and twist to rotate. Returns a
     * handle; `.remove()` detaches. Tunable via options (min/max scale, `pan` / `pinch` / `twist`).
     */
    addControls(target: Node, options?: ControlsOptions): ControlsHandle;
    /** Camera permission → warm render → the session → on screen, resolved at the scene's first frame:
     *  after `await scene.open()` the scene is shown, `camera.displaySize` is its view's size, and
     *  `hitTest` / `captureFrame` answer. The current destination (a loading screen) stays until the
     *  session runs; rejects — and leaves it — when the camera is denied, AR is unavailable
     *  ("unavailable": no ARKit / ARCore), or another navigation came meanwhile; one that comes before
     *  the first frame (a `close()` too) rejects it as superseded. */
    open(options?: AROpenOptions): Promise<void>;
    private _settleShown;
    /** Close the scene; its session stops (the camera is let go). An `open()` still waiting — for the
     *  session's start or the first frame — rejects as superseded. */
    close(options?: DismissOptions): void;
    addEventListener(channel: "click", callback: (ev: ClickEvent<Node | null>) => void): void;
    addEventListener(channel: "touchstart", callback: (ev: TouchStartEvent<Node | null>) => void): void;
    addEventListener<K extends keyof ARSceneEvents>(channel: K, callback: ARSceneEvents[K]): void;
    removeEventListener(channel: "click" | "touchstart" | keyof ARSceneEvents, callback: (...args: any[]) => void): void;
    private _emit;
    private _startOptions;
    private _targets;
    private _codeTargets;
    private _begin;
    /** The session is over (closed, failed): every anchor untracked, the planes gone. */
    private _drop;
    private _end;
    private _lost;
    /** The image targets or the QR targets changed (one added or removed): a running session takes the
     *  whole set in place (`setImages` / `setCodes` — the tracking, the planes and the anchors stay). Sent
     *  at the end of the turn: several targets added in a row are one set. While the open's start is out
     *  it waits for it (the start carried the set it read when it was sent); before a session there is
     *  nothing to tell — the start carries the set. Nothing waits for it: a set the half refuses is a
     *  console line, and an anchor whose target the session did not take never tracks. */
    private _setTargets;
    /** A wire call to the running session; rejects without one. */
    private _wire;
    /** Pin `anchor` at `pose` (where it is until the session holds it) — now, or when a session starts. */
    private _place;
    /** Where `root` goes now: `rootDistance` metres from the camera along its heading (its forward
     *  flattened to the floor; looking straight down or up, the way the top of the screen points), at
     *  the floor's height when one is known, else the camera's; turned so its −Z runs along the
     *  heading — a model's front (+Z) faces the user. */
    private _rootPose;
    /** `root` in front of the user: moved there now, and pinned there when the floor is known (a
     *  session holds a pin; without one `_pinAll` does not re-pin root — it waits for its own floor). */
    private _placeRoot;
    private _pin;
    /** A session began: every pose anchor is pinned where it is. */
    private _pinAll;
    private _onPlane;
    private _drawPlane;
}
