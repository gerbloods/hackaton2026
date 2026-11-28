/**
 * The two models a chat (`ai.createChat` / `ai.getChat`) adds to a database (../ai.ts, the host: ./chatHost.ts):
 *
 *   AiChat         one conversation: its id (a UUID — the right to read it), when it was made and when its last
 *                  message came (none yet = no message). Nothing of who the assistant is: that is each send's.
 *   AiChatMessage  one message of it: the user's or the assistant's, its text and pictures (a `t.image()`
 *                  list — stored as any picture is, ../files/models.ts), an answer's calls of tools (JSON, each
 *                  `{ tool, args, result | error }`) and the pages it cites (JSON, `{ url, title }` each — of its web
 *                  tools; never their pages), when, and whose call sent it (the caller of ./host.ts
 *                  `aiCaller`: what the daily limit counts; "server" for the server's own `chat.send`; on an
 *                  assistant's message only when no user's message came before it — the assistant spoke by itself)
 *
 * They are the PLATFORM's, as `Session` and `File` are: a project never declares them (`defineDb` refuses the
 * names) and never reaches them as `db.<model>` — the chat host works on them through the db's `$aiChat`.
 * They come only into a database whose server code opens a chat — the compile says so (./chatConfig.ts).
 * A message goes with its chat (`onDelete: cascade`), its pictures with it (File's own cascade).
 */
export {};
