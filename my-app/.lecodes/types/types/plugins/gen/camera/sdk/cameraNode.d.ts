import type { File, HostNodeElement } from "../../../../plugin";
import { type UICameraNodeStyle } from "./camera.UICamera.gen";
import type { CameraFacing } from "./camera";
export type { UICameraNodeStyle };
/**
 * The camera's live preview as a node of the layout:
 *
 * ```ts
 * const camera = UICameraNode().style({ height: 300, borderRadius: 16 })
 * UIScreen(camera, UIButton(UIText("Shoot")).onClick(async () => show(await camera.takePhoto())))
 * ```
 *
 * A box like any element: size it with its styles (a `height`, or `flexGrow` in a column); it
 * measures nothing itself. Its corners follow `borderRadius` (the node clips: `overflow: "hidden"`
 * is its default style). The camera permission is asked when the preview starts (right after the
 * node is first shown); denied, `onError` hears it and the box stays empty. Branch on
 * `UICameraNode.supported`: where it is `false` (the web player, desktop, headless runs, a build
 * without the `camera` plugin, a page that is not a secure context) the node is an empty box.
 */
export interface UICameraNode extends HostNodeElement<UICameraNodeStyle> {
    /** The camera shown — writing it switches the preview. Default "back". */
    facingMode: CameraFacing;
    /** The preview could not start or stopped: the permission denied, no camera of that facing, the
     *  camera taken by another app. With no handler the message goes to `console.error`. */
    onError(callback: (error: {
        message: string;
    }) => void): this;
    /** Capture the current frame as an image `File` (a JPEG); rejects with "failed" when the camera
     *  has no frame to give (not started yet, the permission denied). */
    takePhoto(): Promise<File>;
    /** Switch between the front and the back camera — the same as writing `facingMode`; settles
     *  once the host has it. */
    setFacingMode(facingMode: CameraFacing): Promise<void>;
}
/**
 * Create a camera preview node — see {@link UICameraNode}. Default: the back camera; default style
 * `overflow: "hidden"`.
 */
export declare const UICameraNode: {
    (options?: {
        facingMode?: CameraFacing;
    }): UICameraNode;
    /** Does this host draw the camera node (iOS, Android and Web Lite with the `camera` plugin)? Read
     *  at run time, on every access. */
    readonly supported: boolean;
};
