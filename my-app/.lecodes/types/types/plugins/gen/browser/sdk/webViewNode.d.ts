import type { HostNodeElement, Json } from "../../../../plugin";
import type { WebViewProps } from "../contract";
import { type UIWebViewNodeStyle } from "./browser.UIWebView.gen";
export type { UIWebViewNodeStyle, WebViewProps };
/**
 * A web page as a node of the layout:
 *
 * ```ts
 * const terms = UIWebViewNode({ url: "https://example.com/terms" }).style({ height: 300, borderRadius: 12 })
 * UIScreen(UIText("Terms"), terms, UIButton(UIText("Accept")))
 * ```
 *
 * A box like any element: size it with its styles (a `height`, or `flex: 1` in a column); it
 * measures nothing itself. Its corners follow `borderRadius` (the node clips: `overflow: "hidden"`
 * is its default style). Its calls work from the start — one made right after the factory reaches
 * the page once the node is made. Branch on `UIWebViewNode.supported`: where it is `false` (the
 * web player, desktop, headless runs, a build without the `browser` plugin) the node is an empty
 * box. On Web Lite the page is an <iframe>: of a cross-origin page it knows no navigation, no title,
 * no link — `onStop` fires for a stop URL on the app's own origin only.
 */
export interface UIWebViewNode extends HostNodeElement<UIWebViewNodeStyle> {
    /** The page to show — writing it loads it (writing the same URL again reloads it; clearing it
     *  loads nothing). Reads what was written last: the page's own navigations are `onNavigate`. */
    url: string | undefined;
    /** URL prefixes that END a flow: a main-frame navigation to one is cancelled and reported as
     *  `onStop`, the page is not loaded. Writing it replaces the list. */
    stops: string[] | undefined;
    /** A navigation to a non-web URL (tel:, mailto:, intent:, a bank's app): "open" hands it to the
     *  system (the default), "block" drops it. */
    externalLinks: "open" | "block" | undefined;
    /** `window.lecodes` in the page (the `onMessage` event, `postMessage`) — given to the factory,
     *  read when the page is made. */
    readonly bridge: boolean | undefined;
    /** Given to the factory, read when the page is made. */
    readonly userAgent: string | undefined;
    /** A private session: nothing kept after the node goes — given to the factory, read when the
     *  page is made. */
    readonly ephemeral: boolean | undefined;
    /** A main-frame navigation started. */
    onNavigate(callback: (event: {
        url: string;
    }) => void): this;
    /** The page finished loading; `title` is "" when it has none. */
    onLoad(callback: (event: {
        url: string;
        title: string;
    }) => void): this;
    /** The page failed to load. */
    onError(callback: (event: {
        url: string;
        message: string;
    }) => void): this;
    /** A URL of `stops` was reached: the navigation was cancelled, the page did not load. */
    onStop(callback: (event: {
        url: string;
    }) => void): this;
    /** The page called `window.lecodes.postMessage(data)` (a node made with `bridge`). */
    onMessage(callback: (event: {
        data: Json;
    }) => void): this;
    /** Load `url`, with extra request headers for the first request. Rejects "invalid" for a URL
     *  that is not a web one. */
    load(url: string, headers?: {
        [name: string]: string;
    }): Promise<void>;
    /** Show `html` as the page; relative URLs in it resolve against `baseUrl`. */
    loadHtml(html: string, baseUrl?: string): Promise<void>;
    /** Replace the URL prefixes that end a navigation — the same as writing `stops`; settles once
     *  the host has them. */
    setStops(stops: string[]): Promise<void>;
    reload(): Promise<void>;
    /** Stop the current load. */
    stopLoading(): Promise<void>;
    goBack(): Promise<void>;
    goForward(): Promise<void>;
    canGoBack(): Promise<boolean>;
    /** Run `js` in the page and get what it evaluates to, as JSON. On iOS this disables Apple Pay
     *  in the page until its next navigation. Rejects "failed". */
    evaluate(js: string): Promise<Json>;
    /** Deliver `data` to the page's `window.lecodes.onMessage(data)` (a node made with `bridge`). */
    postMessage(data: Json): Promise<void>;
    /** Clear the cookies and the storage of this page's session. */
    clearData(): Promise<void>;
}
/**
 * Create a web page node — see {@link UIWebViewNode}. `bridge`, `userAgent` and `ephemeral` are
 * read when the page is made; default style `overflow: "hidden"`.
 */
export declare const UIWebViewNode: {
    (props?: WebViewProps): UIWebViewNode;
    /** Does this host draw the web page node (iOS, Android and Web Lite with the `browser` plugin)?
     *  Read at run time, on every access. */
    readonly supported: boolean;
};
