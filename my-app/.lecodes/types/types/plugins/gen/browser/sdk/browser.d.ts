import { type Json, type Listener, type NativeView } from "../../../../plugin";
import { type Method as WebViewMethod } from "./browser.WebView.gen";
import type { WebViewEvents, WebViewParams } from "../contract";
export type { WebViewEvents, WebViewParams } from "../contract";
export interface BrowserOpenOptions {
    /** What ends the page: a URL prefix, or several (a checkout's success and failure URLs). The
     *  promise resolves with the URL reached. In the sheet every prefix must share one scheme — the
     *  platform intercepts one; a custom scheme needs app.json `urlScheme`, an https one the app's
     *  verified links (app.json `appLinks`). Embedded, the view intercepts the navigation itself,
     *  and a verified https return from another app (a bank's) ends the page too. */
    returnUrl?: string | string[];
    /** Run the page in an embedded web page (a `UIWebViewNode`) in a screen under a close bar
     *  instead of the system sheet. The page intercepts any return URL itself, https included. */
    embedded?: boolean;
    /** A private session: no cookies shared with the system browser, nothing kept after. */
    ephemeral?: boolean;
    /** The sheet's tint, "#RRGGBB". */
    color?: string;
    /** Embedded: the bar's title until the page reports its own. */
    title?: string;
}
/** The fullscreen page — the element of the "webView" view: presentable (`open()`, `Router.push`)
 *  with widgets over it, with the page's controls and events. A page that is a part of a screen is
 *  a `UIWebViewNode`. */
export interface WebView extends NativeView {
    /** Load `url`, with extra request headers for the first request. Rejects "invalid" for a URL
     *  that is not a web one. */
    load(url: string, headers?: {
        [name: string]: string;
    }): Promise<void>;
    /** Show `html` as the page; relative URLs in it resolve against `baseUrl`. */
    loadHtml(html: string, baseUrl?: string): Promise<void>;
    /** Replace the URL prefixes that end a navigation with the `stop` event. */
    setStops(stops: string[]): Promise<void>;
    reload(): Promise<void>;
    /** Stop the current load. */
    stopLoading(): Promise<void>;
    goBack(): Promise<void>;
    goForward(): Promise<void>;
    canGoBack(): Promise<boolean>;
    /** Run `js` in the page and get what it evaluates to, as JSON. On iOS this disables Apple Pay
     *  in the view until its next navigation. */
    evaluate(js: string): Promise<Json>;
    /** Deliver `data` to the page's `window.lecodes.onMessage(data)` (a view created with `bridge`). */
    postMessage(data: Json): Promise<void>;
    /** Clear the cookies and the storage of this view's session. */
    clearData(): Promise<void>;
    /** The page's events: `navigate`, `load`, `error`, `stop`, `message`, `exit`. */
    on<K extends keyof WebViewEvents & string>(event: K, callback: Listener<WebViewEvents, K>): this;
    off<K extends keyof WebViewEvents & string>(event: K, callback: Listener<WebViewEvents, K>): this;
}
/**
 * Web content inside the app. `Browser.supported` reports whether this host registered the
 * system sheet; `UIWebViewNode.supported` the page inside a screen (what `embedded` builds),
 * `WebView.supported` the fullscreen page.
 */
export declare const Browser: {
    /** Whether this host registered the "browser" service — the system sheet. */
    readonly supported: boolean;
    /** Open `url`: in the system sheet, or (`embedded`) in a screen of a close bar over a
     *  `UIWebViewNode`. Resolves with the return URL reached (`returnUrl`), or null when the user
     *  left. */
    open(url: string, options?: BrowserOpenOptions): Promise<string | null>;
};
/**
 * Create a fullscreen page (push it, or open it). `WebView.supported` reports whether this host
 * has the capability — check it before offering the feature. A page inside a screen is
 * `UIWebViewNode`.
 */
export declare const WebView: {
    (params?: WebViewParams): WebView;
    /** Whether this host registered a "webView" view. */
    readonly supported: boolean;
    /** Whether the host's half has `method`: false on a host whose half is older than it. */
    supports(method: WebViewMethod): boolean;
};
