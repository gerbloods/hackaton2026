/**
 * `model({...})` + `defineDb({ User, Post })` — the schema registry and the typed db handle.
 *
 * Runtime responsibilities: validate relation names, resolve `t.many()` back-fields, emit the `.marci`
 * schema text (`db.$schema`), and turn collection calls into lazy `Op`s over a `MarciTransport`
 * (`marcidb-embedded` handle, HTTP client, or a test fake). The transport is either passed to
 * `defineDb(models, { transport })` or provided by the host through `setDbTransport()` — user code
 * never sees a connection string.
 */
import { type FieldDef } from "./fields";
import { type MarciTransport } from "./marci/query";
import type { Db, Fields, Model, Schema, ValidateRefs } from "./types";
export declare const model: <F extends Fields>(fields: F) => Model<F>;
/** Host hook: the runner/dev-server installs the project's transport before loading user code. */
export declare const setDbTransport: (transport: MarciTransport | null) => void;
/**
 * Every `defineDb` call registers its handle here so the host finds the schema whether or not the
 * project exports `db` (`const db = defineDb(...)` used only inside endpoints is the common case).
 * The host reads and clears the list after evaluating a bundle (`loadServerModules`).
 */
export declare const takeRegisteredDbs: () => Db<any>[];
/** A reference to a previous operation's result inside `$transaction` (resolved server-side): `ref("0.id")`. */
export declare const ref: (path: string) => any;
type ModelMeta = {
    name: string;
    fields: Record<string, FieldDef>;
    idKeys: string[];
    /** id is a single uuid key we generate on insert. */
    uuidId: boolean;
};
export declare const toMarci: (metas: Record<string, ModelMeta>) => string;
export type DefineDbOptions = {
    transport?: MarciTransport;
};
/**
 * The schema registry: model name = key (`db.user` ← `User`). Relation strings are checked against the
 * keys both at the type level (`ValidateRefs`) and at runtime.
 *
 * A db is SEALED by its first use — a query, a read of its schema, the host taking it after the file
 * has loaded. Until then `.withAuth({ model })` may still change what it holds: it adds the platform's
 * `Session` and `Identity` models (../auth/models.ts) pointing at the project's model of a user, and
 * gives the db its `auth`. So `withAuth` belongs to the definition, written on `defineDb(...)` itself;
 * on a db that has been used it throws.
 *
 * A database whose server code uses chats — `ai.createChat(`, `ai.getChat(`, `ai.deleteChat(` (the compile says so: ../ai/chatConfig.ts) carries the platform's
 * `AiChat` and `AiChatMessage` too (../ai/chatModels.ts) — reached by the chat host through `$aiChat`, never as
 * `db.<model>`; a message's pictures make the platform's `File` come with them.
 */
export declare const defineDb: <const S extends Schema>(declared: S & ValidateRefs<S>, options?: DefineDbOptions) => Db<S>;
export {};
