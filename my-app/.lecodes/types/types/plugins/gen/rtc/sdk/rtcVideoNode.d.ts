import type { HostNodeElement } from "../../../../plugin";
import type { ObjectFit } from "../contract";
import { type UIRTCVideoNodeStyle } from "./rtc.UIRTCVideo.gen";
import type { RtcTrack, RTCVideoViewOptions } from "./rtc";
export type { UIRTCVideoNodeStyle };
/**
 * A video track as a node of the layout:
 *
 * ```ts
 * const [mic, camera] = await RtcMedia.getUserMedia({ audio: true, video: true })
 * const mine = UIRTCVideoNode({ track: camera, mirror: true }).style({ width: 120, height: 160, borderRadius: 12 })
 * const theirs = UIRTCVideoNode().style({ flex: 1 })
 * await connection.ready
 * theirs.track = connection.remoteVideo
 * UIScreen(theirs, mine)
 * ```
 *
 * A box like any element: size it with its styles (a `height`, or `flex: 1` in a column); it
 * measures nothing itself — `onResize` tells the picture's size, for an `aspectRatio` of yours. It
 * is black where there is no picture; its corners follow `borderRadius` (the node clips:
 * `overflow: "hidden"` is its default style). Branch on `UIRTCVideoNode.supported`: where it is
 * `false` (the web player, desktop, headless runs, a build without the `rtc` plugin) the node is
 * an empty box.
 */
export interface UIRTCVideoNode extends HostNodeElement<UIRTCVideoNodeStyle> {
    /** The track drawn, local or received; null = black. Writing it switches the picture. */
    track: RtcTrack | null;
    /** "cover" (the default) fills the box, cropped; "contain" shows the whole picture, black bars
     *  around it. */
    objectFit: ObjectFit;
    /** Flip horizontally — the front camera's preview. Default false. */
    mirror: boolean;
    /** The picture's size in pixels, as shown (a rotated camera's turned): the first frame, and every
     *  change after. */
    onResize(callback: (size: {
        width: number;
        height: number;
    }) => void): this;
}
/**
 * Create a video node — see {@link UIRTCVideoNode}. Default: no track (black), `objectFit: "cover"`,
 * no mirror; default style `overflow: "hidden"`.
 */
export declare const UIRTCVideoNode: {
    (options?: RTCVideoViewOptions): UIRTCVideoNode;
    /** Does this host draw the video node (iOS, Android and Web Lite with the `rtc` plugin)? Read
     *  at run time, on every access. */
    readonly supported: boolean;
};
