import { File as HostFile } from "./runtime/fetch";
import { ServiceClient } from "./runtime/service";
import { NativeViewElement } from "./ui/NativeView";
import { _navEpoch } from "./ui/presentable";
import { _ensurePermission } from "./runtime/permissions";
export { permissions, type PermissionKind, type PermissionState } from "./runtime/permissions";
import { type Node } from "./gl/Node";
import type { Scene } from "./gl/Scene";
export type { PresentOptions } from "./ui/presentable";
export { HostNodeElement } from "./ui/HostNode";
export type { Color, ElementStyle } from "./ui/UINode";
export { ACTIVE as TAB_ACTIVE_COLOR, INACTIVE as TAB_INACTIVE_COLOR } from "./ui/UITabs";
export { Presentable, Router, UIBox, UIButton, UIColumn, UIRow, UIScreen, UIText } from "./ui/UI";
export { theme } from "./ui/theme";
export { Emitter } from "./core/events";
export type { NativeView } from "./ui/NativeView";
export type { FetchResponse } from "./runtime/fetch";
export { Scene, type SceneOptions } from "./gl/Scene";
export { System } from "./core/Aspect";
export { Node, type NodeEvents } from "./gl/Node";
export { Mesh } from "./gl/Mesh";
export { Geometry } from "./gl/Geometry";
export { Material } from "./gl/Material";
export { Vec2, Vec3, type Vec3Like } from "./math/vec";
export { Quat, type QuatLike } from "./math/quat";
export { Mat4 } from "./math/mat4";
export type { ClickEvent, SurfaceTouchStartEvent, SurfaceTrackHandler, TouchStartEvent } from "./runtime/touch";
export { trackGesture, type Gesture, type GestureHandler, type GestureTarget } from "./runtime/gestures";
export type { DismissOptions } from "./ui/presentable";
/** The seam the push plugin's wrapper installs its runtime on (src/runtime/pushSeam.ts): what the app's transport
 *  reads the device's address from, registers through, and a push channel's handlers are kept by. */
export { _pushRuntime, type PushRuntime } from "./runtime/pushSeam";
/** Signed 32-bit integer on the wire. */
export type i32 = number;
/** Double on the wire — also every integer that can leave 32 bits (a millisecond time stamp). */
export type f64 = number;
/** Bytes that STAY in the host's buffer table: the native half hands over its bytes + a name, the
 *  app gets the SDK's `File` handle (a texture source, a `FormData` value, a share) and the bytes
 *  never enter the JS heap. For bytes the app must read itself, a contract says `Uint8Array`. */
export type File = HostFile;
/** A 3D node of the app (`Node`) a plugin drives — an AR anchor, the camera: its entity id on the
 *  wire (u32, `node._h.id`); the native half receives `Entity` (a struct over the id) and moves it
 *  through the host's gl facade (`engine.gl` / `host.gl`), never creating or freeing it. One the half
 *  names back (an event's) is the app's own Node again. */
export type Entity = Node;
/** A 3D scene of the app (`Scene`) a plugin drives — its camera's projection, its background: the
 *  scene id on the wire (`scene._id`); the native half receives `Scene3D`. From the app to the host
 *  only: a half never names a scene back. */
export type Scene3D = Scene;
/** Any JSON value, opaque to the generator (GeoJSON, a developer's own payload): it crosses as is
 *  and the native half receives the platform's untyped value. */
export type Json = null | boolean | number | string | Json[] | {
    [key: string]: Json;
};
declare const channel: unique symbol;
/** Marks a contract interface as a NativeView channel. `Name` is what the halves register under
 *  (`registerView(name)`); `Params` is what a factory receives; `Events` maps an event's name to
 *  its payload (`void` = no payload). */
export interface View<Name extends string, Params extends object = {}, Events extends object = {}> {
    readonly [channel]?: {
        kind: "view";
        name: Name;
        params: Params;
        events: Events;
    };
}
/** Marks a contract interface as a headless Service channel — see {@link View}. */
export interface Service<Name extends string, Params extends object = {}, Events extends object = {}> {
    readonly [channel]?: {
        kind: "service";
        name: Name;
        params: Params;
        events: Events;
    };
}
/** Marks a contract interface as a HOST NODE: a node in the layout, drawn by the host's control, with
 *  no children. `Kind` is what the halves register under (`registerNode(kind)`); `Props` its state,
 *  written from the SDK — one setter each, never read back: `boolean`, `f64` / `i32`, `string`, an
 *  enum, or JSON (`Json`, a list, an object of the contract's types), no File / Uint8Array / Entity;
 *  `Events` maps an event's name to its payload (`void` = none). Its methods are async calls, as a
 *  View's. A View and a host node of one plugin share methods through a plain interface both extend. */
export interface UIHostNode<Kind extends string, Props extends object = {}, Events extends object = {}> {
    readonly [channel]?: {
        kind: "node";
        name: Kind;
        props: Props;
        events: Events;
    };
    /** The paint-record styles the node reads beside its box, resolved by the core (`var()` and theme
     *  changes included): `styles: "tintColor" | "fontSize"` — a color or a number style the holder
     *  does not paint on the box itself. */
    styles?: string;
    /** `measure: true`: the host answers the node's size. Left out, its styles size it. */
    measure?: boolean;
    /** `paints: "self"`: the native half paints its background and backdrop — the holder leaves
     *  `backgroundColor` and the backdrop to it (and the node may list them in `styles`). */
    paints?: "self";
}
/** A listener of the event `K`: no argument for a `void` payload. */
export type Listener<Events, K extends keyof Events> = Events[K] extends void ? () => void : (payload: Events[K]) => void;
/** What an event's payload is read with when it is not on the wire what it is for the app (it
 *  holds a File): by the event's name. */
export type EventReaders = {
    [event: string]: (wire: any) => any;
};
/** The element of a view plugin: a `NativeView` whose events are the contract's. Generated wrappers
 *  extend it (`<Name>Base`); a hand-written one extends that, or this when its API is not the wire's. */
export declare class ViewChannel<Events extends object = {}> extends NativeViewElement {
    private readonly _readers;
    /** The contract's `@lazy` events, when it has any. */
    private readonly _lazy;
    constructor(iface: string, name: string, params: object, readers?: EventReaders, lazy?: readonly string[]);
    /** Whether this host registered a view under `name` — at contract version `since` or later, when
     *  one is given (a method's `@since`). */
    static supports(name: string, since?: number): boolean;
    on<K extends keyof Events & string>(event: K, callback: Listener<Events, K>): this;
    off<K extends keyof Events & string>(event: K, callback: Listener<Events, K>): this;
}
/** The client of a service plugin: a session that opens on the first call, with the contract's
 *  events. The service twin of {@link ViewChannel}. */
export declare class ServiceChannel<Events extends object = {}> extends ServiceClient {
    private readonly _readers;
    /** The contract's `@lazy` events, when it has any. */
    private readonly _lazy;
    constructor(iface: string, name: string, params?: object, readers?: EventReaders, lazy?: readonly string[]);
    /** Whether this host registered a service under `name` — at contract version `since` or later,
     *  when one is given (a method's `@since`). */
    static supports(name: string, since?: number): boolean;
    on<K extends keyof Events & string>(event: K, callback: Listener<Events, K>): this;
    off<K extends keyof Events & string>(event: K, callback: Listener<Events, K>): this;
    close(): void;
}
export declare const _fromScene3D: (scene: Scene3D) => number;
/** Hear the app's "url" events (a deep link while the app runs — an OAuth redirect, a checkout's
 *  return) until the returned function is called. The listener the `app` global fans out from. */
export declare const _onAppUrl: (callback: (url: string) => void) => (() => void);
/** The text of a host buffer — what a bundled `asset()` is in a shell compile (`"id:N"`): the host
 *  already holds the bytes. Empty when there is no such buffer. */
export declare const bufferText: (systemId: number) => string;
/** Prepare-then-present for a view that needs the camera: fail before any prompt on a host without
 *  the view, ask for the permission while the current destination stays visible, give up when
 *  another navigation superseded this one. Resolves when the view may open. */
export declare const prepareCamera: (view: ViewChannel<any>) => Promise<void>;
