/** The most tools one request carries. */
export declare const AI_MAX_TOOLS = 16;
/** The most model calls of one send that carries tools: the model's answer to the last must be its text (or a call
 *  of a tool without a function, which ends the send). */
export declare const AI_MAX_ROUNDS = 8;
/** The most tool calls of one send, over all its rounds. */
export declare const AI_MAX_CALLS = 24;
/** The most bytes one tool's result takes as JSON; a larger one goes to the model as an error. */
export declare const AI_TOOL_RESULT_MAX_BYTES: number;
/** The most characters of a tool's description. */
export declare const AI_TOOL_DESCRIPTION_MAX = 10000;
/** The most uses of one web tool (`ai.webSearch`, `ai.webFetch`) in one send. */
export declare const AI_WEB_MAX_USES = 5;
/** The uses of a web tool in one send when its `maxUses` is not given. */
export declare const AI_WEB_DEFAULT_USES = 3;
/** The most domains of a web tool's `allowedDomains` / `blockedDomains`. */
export declare const AI_WEB_MAX_DOMAINS = 20;
/**
 * One call the model made of a tool: its name, the arguments it gave, and what came of it — `result` (the
 * function's value, as JSON) or `error` (why it did not run, or what it threw).
 *
 * A call with NEITHER is one of two things. While the answer is still being written (in the app's
 * `ai.messagesResource(id)`, the message `writing`), it is a tool still running. Once the answer is done, it is a call of a tool WITHOUT a function
 * (`ai.tool<T>(description)`) — the person answers it: the answer ended on it, and the person's next message is its
 * result (the call itself stays as it is; that message follows it as an ordinary user message).
 *
 * A call of a WEB tool (`ai.webSearch()`, `ai.webFetch()`) — Anthropic ran it — is the same shape under the key the
 * tool was given: a search `{ tool, args: { query }, result: { sources: [{ url, title }] } }` (an empty list when
 * nothing matched), a fetch `{ tool, args: { url }, result: { url, title? } }` — never the page itself — and either
 * with `error`, Anthropic's code (`max_uses_exceeded`, `url_not_accessible`, …), when it failed. While the answer is
 * written it has no result yet ("searching…"); a stored answer's always has one or the other.
 */
export type AiToolCall = {
    tool: string;
    args: unknown;
    result?: unknown;
    error?: string;
};
/** A tool (`ai.tool(description, fn)`, or `ai.tool<T>(description)`): give it to a request under its name,
 *  `tools: { findOrder }`. */
export interface AiTool {
    /** What it does and when to call it: what the model reads to decide. */
    readonly description: string;
}
/** A web tool Anthropic runs (`ai.webSearch()`, `ai.webFetch()`): give it to a request under the name the app calls
 *  it, `tools: { search: ai.webSearch() }`. */
export interface AiWebTool {
    /** What it does: search the web, or read a page by its link. */
    readonly web: "search" | "fetch";
}
/** What `ai.webSearch` / `ai.webFetch` take. */
export type AiWebOptions = {
    /** The most times the model may use it in one send (default 3, at most 5). */
    maxUses?: number;
    /** Only these sites: bare domains, an optional path, no scheme (`docs.example.com`, `example.com/blog`); at most 20. */
    allowedDomains?: string[];
    /** Never these sites (the same form) — one list or the other, not both. */
    blockedDomains?: string[];
};
/** A page an answer cites: its link and title. */
export type AiSource = {
    url: string;
    title: string;
};
/** A request's tools, by the name the model calls them: letters, digits, `_` and `-`, at most 64 of them. */
export type AiTools = Record<string, AiTool | AiWebTool>;
