import type { ChatMessage } from "../server/ai/chat";
import type { Resource } from "./resource";
/** The app's `ai`. */
export declare class AppAi {
    /**
     * The messages of the chat `chatId` names, live — a resource, like a server computed's `view.resource()`:
     * `loading` until the server answered, then `ready` with the last 200 stored messages, in order, and the
     * answer being written (from the start of a turn to its end it is the LAST message, `writing: true` — its text
     * "" at first, then growing, its `calls` as they run — and the stored answer takes its place). A message the
     * server takes back (a turn that got no answer) leaves the list with the answer being written. `failed` when
     * the server refuses: 404 when no chat has that id or it was deleted (`ai.deleteChat`), 400 when it is no UUID.
     *
     * The id is the right to READ the chat: an endpoint returns it (`chat.id`) only to who may read the chat. The
     * app only reads: it writes through the project's endpoints (one that calls `chat.send` on the server).
     *
     * Open it where the screen that shows the chat is built and `close()` it when the screen closes; `reload()`
     * follows it again (after `close()` too: a screen's `onOpen`). Each call is a subscription of its own.
     *
     *   const messages = ai.messagesResource(chatId)          // chatId: what an endpoint returned
     *   const list = dataOf(messages.value, []), last = list[list.length - 1]
     *   const isAnswering = last?.writing === true            // the assistant is writing its answer
     *   const asked = last?.role === "assistant" && !last.writing ? last.calls?.find(c => c.result === undefined && c.error === undefined) : undefined
     *   if (asked) showQuestion((asked.args as Ask).question, (asked.args as Ask).options)   // a question waiting for the person
     */
    messagesResource(chatId: string): Resource<ChatMessage[]>;
}
/** The project's model, in the app: the messages of a chat the server keeps — `ai.messagesResource(id)`. */
export declare const ai: AppAi;
