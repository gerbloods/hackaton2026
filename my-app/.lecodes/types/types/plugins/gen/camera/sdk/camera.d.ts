import { type File, type NativeView, type PresentOptions } from "../../../../plugin";
import type { Facing } from "../contract";
export type CameraFacing = Facing;
export interface CameraView extends NativeView {
    /** Request the camera permission, then present the preview. The current destination stays
     *  visible until the camera is ready; rejects if the permission is denied, the host has no
     *  camera, or another navigation superseded this one. */
    open(options?: PresentOptions): Promise<void>;
    /** Capture a still frame as an image `File` (host-encoded). */
    takePhoto(): Promise<File>;
    /** Switch between the front and the back camera while the preview is live. */
    setFacingMode(facingMode: CameraFacing): Promise<void>;
}
/**
 * Create a camera view (default: the back camera). `CameraView.supported` reports whether this
 * host has the capability — check it before offering the feature.
 */
export declare const CameraView: {
    (options?: {
        facingMode?: CameraFacing;
    }): CameraView;
    /** Whether this host registered a "camera" view. */
    readonly supported: boolean;
};
