import { HostNodeElement, type ElementStyle, type Listener } from "../../../../plugin";
import type { ObjectFit, RtcVideoEvents, RtcVideoParams } from "../contract";
/** What the halves register under: the node's kind. */
export declare const NAME = "rtcVideo";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** The node's styles: its box's, and the ones its host reads (the contract's `styles`). */
export type UIRTCVideoNodeStyle = ElementStyle;
/** One video track, local or remote, as a node of the layout: a box in a screen, sized by its
 *  styles, black where there is no picture; the holder paints the box (radius, border, shadow) over
 *  it. */
export declare class UIRTCVideoNode extends HostNodeElement<UIRTCVideoNodeStyle> {
    /** What the halves register under: the node's kind. */
    static readonly NAME = "rtcVideo";
    /** The contract's version. */
    static readonly VERSION = 1;
    /** The node is sized by its styles: the host is never asked to measure it. */
    static readonly measure = false;
    /** Whether this host registered the node "rtcVideo". Read at run time, on every access. */
    static get supported(): boolean;
    /** What the app set last, prop by prop: what a getter answers (nothing is read from the host). */
    private readonly _values;
    /** The props are set in the contract's order: one that names others (a selection among
     *  items) is declared after them. */
    constructor(props?: Partial<RtcVideoParams>);
    /** The track to draw; none = black. */
    get trackId(): string | undefined;
    set trackId(value: string | undefined);
    /** Default "cover". */
    get objectFit(): ObjectFit | undefined;
    set objectFit(value: ObjectFit | undefined);
    /** Flip horizontally — the front camera's preview. Default false. */
    get mirror(): boolean | undefined;
    set mirror(value: boolean | undefined);
    /** The first frame was drawn, and every change of the picture's size after. */
    onResize(callback: Listener<RtcVideoEvents, "resize">): this;
    /** Draw another track; null = black.
     *  Rejects with "notFound". */
    setTrack(trackId: string | null): Promise<void>;
    setObjectFit(fit: ObjectFit): Promise<void>;
    setMirror(mirror: boolean): Promise<void>;
}
