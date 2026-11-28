/**
 * The db layer's half of stored files (./models.ts): what turns a file FIELD — a value in a row — into
 * operations on the platform's `File` model, and back.
 *
 *   read    the field is selected as the reverse relation it is (the `File` rows that point at the
 *           row, in order) and comes back as a `StoredFile`, or a list of them
 *   insert  the row is inserted without the field; each upload's `File` row is then pointed at it
 *           (`ref` to the insert's id) — one transaction
 *   update  the row's files that are no longer listed are deleted, the uploads are pointed at it —
 *           one transaction with the update itself
 *
 * An upload written to a `t.image()` field is first made a picture fit to show (the host's work,
 * ./host.ts): that is why a plan is awaited. What it became — its type, its size — goes to its row
 * in the operation that attaches it.
 *
 * A file is written from the FILE's side (its reference to the owner): that is the side the database
 * cascades over. Only an upload of the current request is ever attached: a `StoredFile` the app hands
 * back means "keep this one", and one of another row is not moved — a client that knows the url of
 * someone else's file cannot take it.
 */
import type { MarciOp } from "../db/marci/query";
import { type FileField } from "./models";
type Plan = {
    op: MarciOp;
    after: MarciOp[];
};
export type FileLayer = {
    /** The operation as the database runs it, and the ones that follow it in the same transaction.
     *  `index` is the operation's place in that transaction (what `ref` counts from). */
    plan(op: MarciOp, index: number): Promise<Plan>;
    /** The database's answer to a planned operation, as the project reads it. */
    result(op: MarciOp, value: any): any;
};
/**
 * `fields`: the schema's `t.file()` fields. `relations`: model → relation field → its target model.
 * `scalars`: model → what a query without a selection returns (file fields included).
 */
export declare const createFileLayer: (fields: FileField[], relations: Record<string, Record<string, string>>, scalars: Record<string, string[]>) => FileLayer;
export {};
