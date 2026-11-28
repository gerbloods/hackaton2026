import type { AiImage } from "../ai";
import type { StoredImage } from "../files/models";
import { type AiSource, type AiToolCall, type AiTools } from "./tools";
/** What a chat's `send` takes: `ai.send`'s keys, but `messages` — the chat is the conversation. */
export type AiChatSend = {
    /** What the model is told before the conversation, at this answer: who it is, how to answer. */
    system?: string;
    /** Functions the model may call for this answer, by the name it calls them (`ai.tool`; the web tools
     *  `ai.webSearch()` / `ai.webFetch()`, one of each; at most 16 in all). */
    tools?: AiTools;
    /** The user's message; left out, with no `images`, the assistant speaks by itself (at most 8000 characters). */
    text?: string;
    /** The user's pictures: `File`s this call received (at most 5). */
    images?: AiImage[];
    /** The most tokens each model call of this answer may take; absent: the platform's own cap. */
    maxTokens?: number;
    /** A chat is the conversation: there is no `messages` — send the new message's `text` / `images`. */
    messages?: never;
};
/** One message of a chat: what `await chat.messages()` gives the server, and what the app's
 *  `ai.messagesResource(id)` lists. */
export type ChatMessage = {
    /** The stored message's id (they rise with the conversation); the answer being written is `"writing"`. */
    id: number | string;
    role: "user" | "assistant";
    /** "" for a user's message of pictures alone, and for an answer that only called tools. */
    text: string;
    /** The user's pictures, as stored (`t.image()`); an answer has none. */
    images: StoredImage[];
    /**
     * An answer's calls of tools, in the order they happened — absent when it made none. A call with a `result` ran
     * with arguments of its tool's type; one with an `error` did not run (arguments the model got wrong: they are as
     * it wrote them) or threw. A call with NEITHER: in the answer being written (`writing`), a tool still running; in
     * a stored answer, a call of a tool without a function (`ai.tool<T>(description)`) — the answer ended on it, and
     * while it is the chat's LAST message the question waits for the person (their next message, sent by an
     * endpoint's `chat.send({ ...ASSISTANT, text })`, is its answer, and follows it as an ordinary user message):
     *
     *   const list = dataOf(messages.value, []), last = list[list.length - 1]      // messages = ai.messagesResource(id)
     *   const asked = last?.role === "assistant" && !last.writing ? last.calls?.find(c => c.result === undefined && c.error === undefined) : undefined
     *   if (asked) show((asked.args as Ask).question, (asked.args as Ask).options)
     *
     * They are part of the chat — whoever follows it sees their arguments and results — and the model is given them
     * again at the next turns: a tool answers what the conversation may hold.
     */
    calls?: AiToolCall[];
    /** The pages a stored answer's text cites (its web tools': `ai.webSearch()`, `ai.webFetch()`), each once, in the
     *  order of first citation — absent when it cites none, and on the answer being written. Anthropic's terms: an
     *  answer shown to people shows its sources with it. */
    sources?: AiSource[];
    /** When it was stored (ms since 1970); the answer being written: when its turn began. */
    createdAt: number;
    /** The answer being written — in the app's list from the start of the turn (its text "" and no calls yet), its
     *  text and calls growing as the model writes, until the stored answer takes its place; false for every stored
     *  message. */
    writing: boolean;
};
/**
 * A chat with the project's model, as SERVER code holds it (`await ai.createChat()`, `await ai.getChat(id)`). It
 * stays on the server: an endpoint returns its `id` (to who may read the chat), and the app opens
 * `ai.messagesResource(id)`.
 *
 * Limits: a message is at most 8000 characters and 5 pictures; one turn per chat at a time (a `send` while one
 * runs is `ApiError(409)`); a person — the device whose call sent it — sends at most 100 messages a day to all of
 * the project's chats, an answer the assistant gave by itself (a send with no text) counted as one of them
 * (`AiError("limit")`, 429; a turn that got no answer left nothing, so it is not counted), while a send with no
 * call behind it (a timer, the module's load) is not counted; the model is given the chat's last 30 stored
 * messages — an answer's calls with their results among them, a call the person answered with their message as its
 * result (when the 30 begin with that message, it is an ordinary one) — and the 5 newest pictures. A message whose answer
 * never came because the server stopped under it is removed before the chat is next sent to, followed or read.
 */
export interface AiChat {
    /** The chat's id: a UUID — the right to READ it (an app with it may follow its messages,
     *  `ai.messagesResource(id)`): return it only to who may read the chat. Keep it (a `t.uuid()` field) to open the
     *  chat again: `ai.getChat(id)`. */
    readonly id: string;
    /** Send the user's message — `text`, `images` (at most 5: `File`s this call received), or both; neither, and
     *  the assistant speaks by itself — and wait for the model, which may call the `tools` first: resolves with the
     *  answer once it is stored (an answer cut off at `maxTokens` is stored as it is; one that ended on a call of a
     *  tool without a function is stored with that call waiting — neither `result` nor `error` — and the next send's
     *  message is the person's answer to it: nothing else to do). `system`, `tools` and
     *  `maxTokens` are this answer's: the chat keeps none of them. Either the chat has the whole turn or nothing of
     *  it and it threw — what a tool wrote before that stays written. The app's `ai.messagesResource(id)` shows the
     *  message at once, then the answer being written (`writing`) and its calls as they come; a turn that ends with
     *  no answer takes them out of it again. Throws
     *  `AiError` when the model gave no answer — credits, budget, busy, unavailable (always under `lecodes dev`),
     *  incomplete (no text, the server went away mid-answer, the model still calling tools after 8 rounds), `limit`
     *  (the person sent the most messages a day allows), invalid (a request of the wrong shape: a second argument,
     *  `messages`) — and `ApiError` 409 while another turn of the chat runs, 404 when the chat is deleted meanwhile,
     *  400 for a message that is empty or too long. To ask again, call `send` again. */
    send(request: AiChatSend): Promise<ChatMessage>;
    /** Every stored message, in order (an answer being written is none yet): `await chat.messages()` —
     *  `ai.send({ messages: [...history, { role: "user", text }] })` takes them as they are, the user's message
     *  last (5 pictures at most among them). Inside a `computed` the read is followed: a message stored later runs
     *  the computed again. */
    messages(): Promise<ChatMessage[]>;
}
