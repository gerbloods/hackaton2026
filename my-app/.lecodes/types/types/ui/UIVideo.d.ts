import type { VideoPlayer } from "../runtime/media";
import { type BaseStyle, type DrawableStyle, type ElementStyle, type UIElementBase } from "./UINode";
export type UIVideoStyle = ElementStyle & DrawableStyle & {
    objectFit?: "cover" | "contain" | "fill";
};
/** A video surface showing a `VideoPlayer`'s output — a node of the layout, sized by its styles.
 *  A NODE, never a destination (docs/tree.md, "A node or a destination"): a fullscreen video is a
 *  `UIScreen` holding a `UIVideo` at `flex: 1` — `Router.push(UIScreen(UIVideo(player).style({ flex: 1 })))`
 *  — and the same `VideoPlayer` keeps playing across the two nodes (a player shows in every
 *  surface made for it). */
export interface UIVideo extends UIElementBase<UIVideoStyle, DrawableStyle & BaseStyle> {
    readonly type: "video";
    /** The player driving this surface (playback control lives on it). Read-only: a surface is made
     *  for its player (`UIVideo(player)`). */
    readonly player: VideoPlayer;
}
/** Create a video node showing `player`'s output. */
export declare function UIVideo(player: VideoPlayer): UIVideo;
