import { HostNodeElement, type ElementStyle, type File, type Listener } from "../../../../plugin";
import type { CameraEvents, CameraProps, Facing } from "../contract";
/** What the halves register under: the node's kind. */
export declare const NAME = "camera";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** The node's styles: its box's, and the ones its host reads (the contract's `styles`). */
export type UICameraNodeStyle = ElementStyle;
/** The camera as a node of the layout: a box in a screen, sized by its styles, filled by the live
 *  preview (aspect-fill); the holder paints the box (radius, border, shadow) over it. The half asks
 *  for the camera permission before the preview starts; denied, the node sends `error`. */
export declare class UICameraNode extends HostNodeElement<UICameraNodeStyle> {
    /** What the halves register under: the node's kind. */
    static readonly NAME = "camera";
    /** The contract's version. */
    static readonly VERSION = 1;
    /** The node is sized by its styles: the host is never asked to measure it. */
    static readonly measure = false;
    /** Whether this host registered the node "camera". Read at run time, on every access. */
    static get supported(): boolean;
    /** What the app set last, prop by prop: what a getter answers (nothing is read from the host). */
    private readonly _values;
    /** The props are set in the contract's order: one that names others (a selection among
     *  items) is declared after them. */
    constructor(props?: Partial<CameraProps>);
    /** Default "back". */
    get facingMode(): Facing | undefined;
    set facingMode(value: Facing | undefined);
    /** The preview could not start or stopped (no camera, the stream was refused). */
    onError(callback: Listener<CameraEvents, "error">): this;
    /** Capture a still frame as a JPEG.
     *  Rejects with "failed". */
    takePhoto(): Promise<File>;
    /** Switch the camera while the preview is live. */
    setFacingMode(mode: Facing): Promise<void>;
}
