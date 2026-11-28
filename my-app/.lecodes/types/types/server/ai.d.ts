import type { FileWrite, StoredFile } from "./files/models";
import { type AiChat, type ChatMessage } from "./ai/chat";
import { type AiSource, type AiTool, type AiToolCall, type AiTools, type AiWebOptions, type AiWebTool } from "./ai/tools";
import { type AiAnswers, type AiChoice, type AiQuestion, type AiScore, type AiYesNo } from "./ai/decide";
export { AI_CRITERION_MAX, AI_DECIDE_TEXT_MAX, AI_MAX_LEVELS, AI_MAX_OPTIONS, AI_MAX_QUESTIONS, AI_MIN_LEVELS, AI_OPTION_NAME_MAX, AI_QUESTION_MAX, AI_QUESTION_NAME_MAX } from "./ai/decide";
export type { AiAnswers, AiChoice, AiQuestion, AiScore, AiYesNo } from "./ai/decide";
export { AiError, type AiErrorCode } from "./errors";
export type { AiChat, AiChatSend, ChatMessage } from "./ai/chat";
export { AI_MAX_CALLS, AI_MAX_ROUNDS, AI_MAX_TOOLS, AI_TOOL_DESCRIPTION_MAX, AI_TOOL_RESULT_MAX_BYTES, AI_WEB_DEFAULT_USES, AI_WEB_MAX_DOMAINS, AI_WEB_MAX_USES } from "./ai/tools";
export type { AiSource, AiTool, AiToolCall, AiTools, AiWebOptions, AiWebTool } from "./ai/tools";
/** The most images one request carries — in its `messages` together. */
export declare const AI_MAX_IMAGES = 5;
/** The most messages one request carries. */
export declare const AI_MAX_MESSAGES = 60;
/** The most bytes a typed call's schema takes as JSON — a type larger than that is a compile error. */
export declare const AI_SCHEMA_MAX_BYTES: number;
/** A picture a request carries: a file the endpoint received (a parameter typed `File` — the upload of this
 *  call), or a stored file read from the database (the value of a `t.file()` / `t.image()` field). */
export type AiImage = FileWrite | StoredFile;
/** One message of a conversation: the user's — a text, pictures, or both — or what the model answered before:
 *  its text, and the calls of tools it made for it (`calls`, each with its `result` or `error` — or neither: a call
 *  of a tool without a function, which the message after it answers). A chat's messages (`await chat.messages()`)
 *  are messages too. */
export type AiMessage = {
    role: "user";
    text?: string;
    images?: AiImage[];
} | {
    role: "assistant";
    text: string;
    calls?: AiToolCall[];
    sources?: AiSource[];
};
/** What `ai.send` takes: a text, pictures, or both — or a conversation (`messages`), the one or the other. */
export type AiRequest = {
    /** What the model is told before the text: who it is, how to answer. */
    system?: string;
    /** Functions the model may call before it answers, by the name it calls them: `{ findOrder }`, each made by
     *  `ai.tool(description, fn)` — or `ai.tool<T>(description)`, a call the person answers — and the web tools,
     *  `ai.webSearch()` / `ai.webFetch()`, one of each (at most 16 in all). */
    tools?: AiTools;
    /** The most tokens the answer may take (a token is a word or a piece of one) — each model call's, when tools
     *  make it several; past it `stop` is "length" (a typed call: `AiError("incomplete")`). Absent: the platform's
     *  own cap. */
    maxTokens?: number;
} & ({
    /** What it answers. */
    text: string;
    /** Pictures it looks at with the text (at most 5). */
    images?: AiImage[];
    messages?: undefined;
} | {
    text?: string;
    images: AiImage[];
    messages?: undefined;
} | {
    /** The conversation so far, the user's message last: the answer is the model's next one (at most 60
     *  messages, 5 pictures in them together). `await chat.messages()` fits as it is. */
    messages: readonly (AiMessage | ChatMessage)[];
    text?: undefined;
    images?: undefined;
});
/** Why the answer ended: it was done, it ran into `maxTokens`, the model would not answer. */
export type AiStop = "end" | "length" | "refusal";
/** What `ai.send` answers. */
export type AiReply = {
    /** The answer — with tools, all the text the model wrote between its calls, in one (it may be "" when the answer
     *  ended on a call the person answers). */
    text: string;
    /** "end" too when the answer ended on a call of a tool without a function: see `calls`. */
    stop: AiStop;
    /** The tokens of the request (`input`, its system text and pictures included) and of the answer (`output`) —
     *  with tools, of every model call together. */
    usage: {
        input: number;
        output: number;
    };
    /** The calls of `tools` the model made, in the order they ran; absent when it made none. One with neither
     *  `result` nor `error` is a call of a tool without a function: the answer ended on it, waiting for the person —
     *  give the conversation back with their answer as the next user message (`messages: [...before, { role:
     *  "assistant", text: reply.text, calls: reply.calls }, { role: "user", text: answer }]`). */
    calls?: AiToolCall[];
    /** The pages the answer's text cites (a web tool's: `ai.webSearch()`, `ai.webFetch()`), each once, in the order
     *  of their first citation; absent when it cites none. Anthropic's terms: an answer shown to people shows its
     *  sources with it. */
    sources?: AiSource[];
};
/** What a typed `ai.send<T>` answers: the model's answer AS a `T` — checked against the type, so it is one. */
export type AiDataReply<T> = {
    data: T;
    /** Always "end": an answer that stopped otherwise is `AiError("incomplete")`. */
    stop: "end";
    usage: {
        input: number;
        output: number;
    };
    /** The calls of `tools` the model made before it answered; absent when it made none. */
    calls?: AiToolCall[];
};
/** The `ai` global. */
export type Ai = {
    /** Ask the project's model: `text` (and `images`) — or the `messages` of a conversation — with `system` told
     *  before it → the answer. With `tools` the model may call them first (each run as `ai.tool` says) and
     *  answers once it has what it needs. Throws `AiError` when it is refused (`code`: credits, budget, busy,
     *  unavailable, invalid; incomplete when the model was still calling tools after 8 rounds or 24 calls). */
    send(request: AiRequest): Promise<AiReply>;
    /** Ask for an answer of a type: `ai.send<{ items: { name: string, price: number }[] }>({ text })` → `{ data }`,
     *  a value of `T`. The type is the model's instructions too — name the properties for what they hold. `T` is an
     *  object type the compile can describe as JSON (no Date, Map, class, function, any, index signature, tuple,
     *  recursion). Throws `AiError` as the untyped call does, and `incomplete` when the answer is not a whole `T`.
     *  Its tools all have a function: one the person answers would end the answer with no data (`invalid`). */
    send<T extends object>(request: AiRequest): Promise<AiDataReply<T>>;
    /**
     * A tool the PERSON answers — it has no function: `ai.tool<{ question: string, options: string[] }>("Ask the
     * client a question with answer options")`, given to a request under its name like any tool (`tools: { ask }`).
     * The type argument is its arguments — what the model fills in and the app shows (the compile tells the model
     * their JSON from it, as for `ai.send<T>`; with no type argument and no function it is a compile error).
     *
     * The rule: a tool with a function — the code answers; a tool without one — the person answers. When the model's
     * answer calls it, the tools with a function called in that same answer still run, in order, and then the answer
     * ENDS — the model is not asked again: `chat.send` resolves with the stored answer (its text, whatever the model
     * wrote before the call, maybe ""; its `calls`, where this one has neither `result` nor `error`), `ai.send` with
     * the reply (`stop: "end"`, the call in `calls` the same way). The person's NEXT message is the call's result for
     * the model: in a chat, simply the next `chat.send({ ...ASSISTANT, text })` — a typed answer and a button's alike,
     * stored as an ordinary user message; with `ai.send`, the conversation given back in `messages` with their answer
     * as the user's message after the call (their pictures go with it). Several such calls in one answer: the one
     * message answers each. A send with no text then (the assistant speaks by itself) answers it with "no message".
     * Arguments that do not match the type are an `error` like any tool's, and the model goes on.
     *
     * In the app, a call with neither `result` nor `error` in the LAST message of a chat — once it is stored, not
     * `writing` (while the answer is written, a call without a result is a tool still running) — is the question
     * waiting for the person:
     *
     *   const messages = ai.messagesResource(chatId)
     *   const list = dataOf(messages.value, []), last = list[list.length - 1]
     *   const asked = last?.role === "assistant" && !last.writing ? last.calls?.find(c => c.result === undefined && c.error === undefined) : undefined
     *   if (asked) show((asked.args as Ask).question, (asked.args as Ask).options)   // answered by an endpoint's chat.send({ ...ASSISTANT, text })
     *
     * A send whose tools do not carry the waiting call's tool (renamed, left out) gives the model the person's
     * message as an ordinary message after the call, the call without an answer.
     */
    tool<A extends object>(description: string): AiTool;
    /**
     * A function the model may call: `ai.tool("Find an order by its number", ({ number }: { number: string }) =>
     * db.order.where({ number }).first())`, given to a request under its name — `tools: { findOrder }`. The
     * description is what the model reads to decide when to call it. The function takes ONE object of arguments
     * (or none), typed: the compile tells the model their JSON from that type (as for `ai.send<T>`: objects,
     * arrays, strings, numbers, booleans, literal unions — a type it cannot describe, or a parameter with no type,
     * is a compile error; a type argument beside the function too — the type is the parameter's). It answers any
     * value JSON can hold (at most 16 KB as JSON), sync or async.
     *
     * It runs where the `send` was made: in the endpoint's call, so `request` and `db.auth` are the caller's, and
     * a tool made inside the endpoint sees what the endpoint sees. Arguments the model gives that do not match the
     * type are not run — the model is told why — and a throw is the model's to hear too: an `ApiError`'s message
     * as it is, any other as "The tool failed" (the error itself in the server console). Several calls of one
     * answer run one after another. What a tool did stays done: when the send fails after it (a chat's turn
     * among them), its writes are not taken back. In a chat its calls — their arguments and results — are stored
     * with the answer and seen by whoever follows the chat: answer what the conversation may hold, not a whole row.
     */
    tool<A extends object>(description: string, fn: (args: A) => unknown): AiTool;
    /**
     * Web search, run by Anthropic: `tools: { search: ai.webSearch() }`, in `ai.send` and `chat.send` alike. The model
     * searches when the question needs what it does not know (news, prices, a product page); its calls are in the
     * answer's `calls` — `{ tool: "search", args: { query }, result: { sources: [{ url, title }] } }`, or `error`
     * (Anthropic's code) — and the pages its text cites in `sources`, which an answer shown to people must show. A
     * search costs the owner about $0.01 on top of the tokens its results take. `maxUses`: the most searches of one
     * send (default 3, at most 5); `allowedDomains` or `blockedDomains` (bare domains, no scheme, at most 20). One a
     * send; not with a typed `ai.send<T>` (`invalid`).
     */
    webSearch(options?: AiWebOptions): AiWebTool;
    /**
     * Reading a page by its link, run by Anthropic: `tools: { page: ai.webFetch() }`. The model may read only a link
     * that is in the conversation already — the user's message, a tool's result, an earlier search's — never one it
     * wrote itself, nor one only in `system` (put it in the user's message). Its call: `{ tool: "page", args: { url },
     * result: { url, title? } }`, or `error` (`url_not_accessible`, `url_not_in_prior_context`, …); the page itself
     * is the model's alone, at most ~20 000 tokens of it, paid as tokens. Options and limits as `ai.webSearch`.
     */
    webFetch(options?: AiWebOptions): AiWebTool;
    /**
     * Ask the platform's DECISION model about a text: `await ai.decide(review, ai.yesNo("Is this review spam?"))` →
     * `{ probability }`. It writes no text — it answers a question of a kind (`ai.yesNo`, `ai.choice`, `ai.score`)
     * with how likely each answer is, in about a second, for far less than an `ai.send`: use it to sort, route,
     * filter and rate; use `ai.send` to write, explain, or reason over several steps.
     *
     * Several questions go by name and answer under the same names — one request, each question asked of the same
     * text by itself (one says nothing to another):
     *
     *   const { spam, topic } = await ai.decide(review, {
     *     spam: ai.yesNo("Is this review spam or an advertisement?"),
     *     topic: ai.choice("What is it mostly about?", { food: null, service: "Staff, waiting time", price: null }),
     *   })
     *   if (spam.probability > 0.8) …        // topic.choice: "food" | "service" | "price"
     *
     * Ask narrow questions: one thing each, answerable from the text alone. A judgment of several factors is several
     * questions put together in code. The model always answers — it has no "I do not know": act on a
     * `probability` / `confidence` past a threshold of your own, and treat the rest as undecided.
     *
     * `text` is a string of at most 200 000 characters (an object: `JSON.stringify` it); at most 32 questions. The
     * project's owner pays for the tokens of the text and the questions; which model decides is the platform's.
     * Throws `AiError` as `ai.send` does (`code`: credits, budget, busy, unavailable,
     * invalid: a wrong argument, or a text and questions too long for the model). One decide is one request of the
     * caller's limits, however many questions it asks.
     */
    decide<Q extends AiQuestion | Record<string, AiQuestion>>(text: string, question: Q): Promise<AiAnswers<Q>>;
    /**
     * A yes / no question for `ai.decide`: `ai.yesNo("Is this review spam?")` → `{ probability }`, how likely the
     * answer is yes (0 … 1). The criteria say what counts as each, where the question alone leaves room:
     * `ai.yesNo("Is this review spam?", { yes: "Advertising, links, the same text repeated", no: "An opinion about
     * the cafe, even a rude one" })` — either, both or none. A probability is how SURE the model is, not how much:
     * "is the customer angry?" at 0.9 is "almost certainly angry", not "very angry" — a degree is an `ai.score`.
     */
    yesNo(question: string, criteria?: {
        yes?: string;
        no?: string;
    }): AiQuestion<AiYesNo>;
    /**
     * A choice among named options for `ai.decide`: `ai.choice("What is the review about?", { food: null, service:
     * "Staff, waiting time, delivery", price: null })` → `{ choice, confidence, probabilities }`. An option is its
     * name and a description, or `null` when the name says it; 1 to 255 of them. `choice` is the likeliest option's
     * name — typed as the names written here — `probabilities` each option's likelihood by name, `confidence` how
     * far ahead the choice is (0: all alike … 1). The model always picks one: for "none of these", ask an
     * `ai.yesNo` beside it ("Does it name any of these topics?") or act only past a confidence of your own. Options
     * built at run time (`Record<string, string | null>`, a table's rows) work the same, `choice` then a `string`.
     */
    choice<K extends string>(question: string, options: Record<K, string | null>): AiQuestion<AiChoice<K>>;
    /**
     * A rating on ordered levels for `ai.decide`: `ai.score("How useful is this review to other customers?", ["No
     * information", "A general impression", "Specific details"])` → `{ score, confidence, probabilities }`. The
     * levels are described lowest first, 2 to 10 of them; `score` is where the text sits on them — 0 the first,
     * fractional (1.7: between the second and the third, nearer the third; `Math.round(score)` is a level's index) —
     * and `probabilities` each level's likelihood, in order. One dimension a score: rate "useful" and "polite" as
     * two questions.
     */
    score(question: string, levels: readonly string[]): AiQuestion<AiScore>;
    /** A new conversation the platform keeps — its messages stored in the project's database. Resolves once the
     *  chat is written: its `id` is safe to store (a `t.uuid()` field). A chat keeps only its messages: who the
     *  assistant is (`system`, `tools`, `maxTokens`) is said at each `chat.send`. Only server code writes to it;
     *  the chat itself stays on the server — an endpoint returns `chat.id` (to who may read the chat), and the
     *  app follows its messages with `ai.messagesResource(id)`. Inside a `computed` it is refused (a write). */
    createChat(): Promise<AiChat>;
    /** The conversation `id` names. Rejects with `ApiError(400)` when `id` is no UUID and `ApiError(404, "No such
     *  chat")` when no chat has it: a kept id may be gone — catch it and `createChat`. It writes nothing: inside a
     *  `computed` it is allowed (it reads nothing the computed follows). */
    getChat(id: string): Promise<AiChat>;
    /** Remove the conversation `id` names, its messages and their pictures with it. Resolves `true` once it is gone
     *  and `false` when no chat has that id — a kept id that is gone already is no error: deleting writes nothing
     *  then, so calling it twice is safe. Rejects with `ApiError(400)` when `id` is no UUID. A `send` of that chat
     *  waiting for its answer rejects with `ApiError(404, "No such chat")`, and an app's `ai.messagesResource(id)`
     *  of it turns `failed` (404, `No such chat`). Inside a `computed` it is refused (a write). */
    deleteChat(id: string): Promise<boolean>;
};
/** The project's model (server global). Its app side, `ai.messagesResource`, is no member here: reached anyway
 *  (the compile refuses it), it throws saying so — not enumerable, out of the type. */
export declare const ai: Ai;
