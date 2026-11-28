import { ViewChannel, type Json } from "../../../../plugin";
import type { WebViewEvents, WebViewParams } from "../contract";
/** What the halves register under. */
export declare const NAME = "webView";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** Load `url`, with extra request headers for the first request.
 *  Rejects with "invalid". */
export declare const load: (view: ViewChannel<WebViewEvents>, url: string, headers?: {
    [key: string]: string;
}) => Promise<void>;
/** Show `html` as the page; relative URLs in it resolve against `baseUrl`. */
export declare const loadHtml: (view: ViewChannel<WebViewEvents>, html: string, baseUrl?: string) => Promise<void>;
/** Replace the stop list (see WebViewParams.stops). */
export declare const setStops: (view: ViewChannel<WebViewEvents>, stops: string[]) => Promise<void>;
export declare const reload: (view: ViewChannel<WebViewEvents>) => Promise<void>;
/** Stop the current load. */
export declare const stopLoading: (view: ViewChannel<WebViewEvents>) => Promise<void>;
export declare const goBack: (view: ViewChannel<WebViewEvents>) => Promise<void>;
export declare const goForward: (view: ViewChannel<WebViewEvents>) => Promise<void>;
export declare const canGoBack: (view: ViewChannel<WebViewEvents>) => Promise<boolean>;
/** Run `js` in the page and return what it evaluates to, as JSON. On iOS this disables Apple Pay
 *  in the view until its next navigation.
 *  Rejects with "failed". */
export declare const evaluate: (view: ViewChannel<WebViewEvents>, js: string) => Promise<Json>;
/** Deliver `data` to the page's `window.lecodes.onMessage(data)` (with `bridge`). */
export declare const postMessage: (view: ViewChannel<WebViewEvents>, data: Json) => Promise<void>;
/** Clear the cookies and the storage of this view's session. */
export declare const clearData: (view: ViewChannel<WebViewEvents>) => Promise<void>;
/** A method of the contract. */
export type Method = "load" | "loadHtml" | "setStops" | "reload" | "stopLoading" | "goBack" | "goForward" | "canGoBack" | "evaluate" | "postMessage" | "clearData";
/** Whether this host has the view "webView" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The view "webView" with the wire's methods as its own. */
export declare class WebViewBase extends ViewChannel<WebViewEvents> {
    constructor(params?: WebViewParams);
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
