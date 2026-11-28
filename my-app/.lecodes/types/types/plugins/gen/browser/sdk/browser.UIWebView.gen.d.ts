import { HostNodeElement, type ElementStyle, type Json, type Listener } from "../../../../plugin";
import type { WebViewEvents, WebViewProps } from "../contract";
/** What the halves register under: the node's kind. */
export declare const NAME = "webView";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** The node's styles: its box's, and the ones its host reads (the contract's `styles`). */
export type UIWebViewNodeStyle = ElementStyle;
/** The page as a node of the layout: a box in a screen, sized by its styles, drawn by the host's web
 *  view; the holder paints the box (radius, border, shadow) over it. */
export declare class UIWebViewNode extends HostNodeElement<UIWebViewNodeStyle> {
    /** What the halves register under: the node's kind. */
    static readonly NAME = "webView";
    /** The contract's version. */
    static readonly VERSION = 1;
    /** The node is sized by its styles: the host is never asked to measure it. */
    static readonly measure = false;
    /** Whether this host registered the node "webView". Read at run time, on every access. */
    static get supported(): boolean;
    /** What the app set last, prop by prop: what a getter answers (nothing is read from the host). */
    private readonly _values;
    /** The props are set in the contract's order: one that names others (a selection among
     *  items) is declared after them. */
    constructor(props?: Partial<WebViewProps>);
    /** What to load; a write loads it (clearing it loads nothing). */
    get url(): string | undefined;
    set url(value: string | undefined);
    /** Main-frame URLs that END a flow: a navigation whose URL starts with one is NOT loaded, the
     *  node emits `stop` instead. */
    get stops(): string[] | undefined;
    set stops(value: string[] | undefined);
    /** Install `window.lecodes.postMessage(data)` for the page (the `message` event) and let
     *  `postMessage` reach it (`window.lecodes.onMessage`). Default false — a user script disables
     *  Apple Pay in that WKWebView, so a checkout page wants it off. At creation only. */
    get bridge(): boolean | undefined;
    set bridge(value: boolean | undefined);
    /** A navigation to a non-http(s) URL — tel:, mailto:, intent:, a bank's app in a checkout:
     *  "open" hands it to the system, "block" drops it. Default "open". */
    get externalLinks(): "open" | "block" | undefined;
    set externalLinks(value: "open" | "block" | undefined);
    /** At creation only. */
    get userAgent(): string | undefined;
    set userAgent(value: string | undefined);
    /** A private session: no cookies or storage kept after the node goes. Default false. At creation
     *  only. */
    get ephemeral(): boolean | undefined;
    set ephemeral(value: boolean | undefined);
    /** A main-frame navigation started. */
    onNavigate(callback: Listener<WebViewEvents, "navigate">): this;
    /** The page finished loading. */
    onLoad(callback: Listener<WebViewEvents, "load">): this;
    /** The page failed to load. */
    onError(callback: Listener<WebViewEvents, "error">): this;
    /** A stop URL was reached: the navigation was cancelled, the page did not load. */
    onStop(callback: Listener<WebViewEvents, "stop">): this;
    /** The page called `window.lecodes.postMessage(data)` (with `bridge`). */
    onMessage(callback: Listener<WebViewEvents, "message">): this;
    /** The page called `window.close()`. */
    onExit(callback: Listener<WebViewEvents, "exit">): this;
    /** Load `url`, with extra request headers for the first request.
     *  Rejects with "invalid". */
    load(url: string, headers?: {
        [key: string]: string;
    }): Promise<void>;
    /** Show `html` as the page; relative URLs in it resolve against `baseUrl`. */
    loadHtml(html: string, baseUrl?: string): Promise<void>;
    /** Replace the stop list (see WebViewParams.stops). */
    setStops(stops: string[]): Promise<void>;
    reload(): Promise<void>;
    /** Stop the current load. */
    stopLoading(): Promise<void>;
    goBack(): Promise<void>;
    goForward(): Promise<void>;
    canGoBack(): Promise<boolean>;
    /** Run `js` in the page and return what it evaluates to, as JSON. On iOS this disables Apple Pay
     *  in the view until its next navigation.
     *  Rejects with "failed". */
    evaluate(js: string): Promise<Json>;
    /** Deliver `data` to the page's `window.lecodes.onMessage(data)` (with `bridge`). */
    postMessage(data: Json): Promise<void>;
    /** Clear the cookies and the storage of this view's session. */
    clearData(): Promise<void>;
}
