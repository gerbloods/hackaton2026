/**
 * Stored files: `t.file()` on a model.
 *
 * A project never declares where a file lives. A model that has a `t.file()` field makes the db carry
 * one more model, the PLATFORM's `File` — a row per stored file: what it is (name, type, size, an
 * image's dimensions) and whose it is. The owner is a reference FROM the file TO its row, with
 * `onDelete("cascade")`, one optional reference per `t.file()` field of the schema (`postImage`,
 * `userAvatar`): deleting a post — by name, or because its author was deleted — deletes its files in
 * the same transaction, by the database's own rule. The field on the owner is the reverse side of
 * that reference.
 *
 * The bytes are the host's (./host.ts): a file on disk named by the row's id. They go only because
 * the row went — the host reads the deletions from marcidb's journal of this model.
 *
 * What a project sees is a VALUE: it writes a `File` (an upload, an endpoint's parameter) and reads a
 * `StoredFile`. The url is computed when the row is read, never stored.
 */
import { type Field } from "../db/fields";
export declare const FILE_MODEL = "File";
/** A stored file as a project reads it. */
export type StoredFile = {
    /** Where the bytes are served from. Public, not guessable; it never changes for this file. */
    url: string;
    name: string;
    /** The media type: `image/jpeg`, `video/mp4`, `application/pdf`. */
    type: string;
    /** Bytes. */
    size: number;
    /** An image's dimensions in pixels (absent for anything else). */
    width?: number;
    height?: number;
};
/** A stored picture (`t.image()`): its size is always known. */
export type StoredImage = StoredFile & {
    width: number;
    height: number;
};
/**
 * A file as an endpoint receives it — the app's `File` (a picked file, a photo), uploaded with the
 * call. Written to a `t.file()` field, it is stored; an endpoint that writes it nowhere drops it.
 */
export type UploadedFile = {
    readonly name: string;
    readonly size: number;
    readonly type: string;
};
/** What a file field is written with. A project's own type check sees the endpoint's `File` as the
 *  app's (global.d.ts: a name and a size — the type is read from the bytes on arrival), so the write
 *  asks for no more; what arrives is an `UploadedFile`. */
export type FileWrite = {
    readonly name: string;
    readonly size: number;
};
/** One `t.file()` field of the schema; `image` = it is a `t.image()`, with its rule. */
export type FileField = {
    model: string;
    key: string;
    array: boolean;
    owner: string;
    image?: ImageRule;
};
export type ImageRule = {
    max: number;
};
/** What a file became when it was made fit for an image field: the facts its row carries from then on. */
export type ImageFacts = {
    name: string;
    type: string;
    size: number;
    width: number;
    height: number;
};
/** The reference on `File` that says "I am this field of that row": `Post.image` → `postImage`. */
export declare const fileOwnerKey: (model: string, key: string) => string;
/** What a data browser may show of a file (the rest is the platform's bookkeeping). */
export declare const filePublicFields: () => {
    name: Field<string, import("../db/fields").Meta<{
        kind: "scalar";
        scalar: "string";
    }>>;
    type: Field<string, import("../db/fields").Meta<{
        kind: "scalar";
        scalar: "string";
    }>>;
    size: Field<number, import("../db/fields").Meta<{
        kind: "scalar";
        scalar: "int";
    }>>;
    width: Field<number, {
        kind: "scalar";
        scalar: "int";
        optional: true;
        hasDefault: false;
        array: false;
        isId: false;
        model: "";
    }>;
    height: Field<number, {
        kind: "scalar";
        scalar: "int";
        optional: true;
        hasDefault: false;
        array: false;
        isId: false;
        model: "";
    }>;
    createdAt: Field<number, {
        kind: "scalar";
        scalar: "date";
        optional: false;
        hasDefault: true;
        array: false;
        isId: false;
        model: "";
    }>;
};
/** The whole `File` of a schema with these `t.file()` fields. */
export declare const fileFields: (fields: FileField[]) => Record<string, Field<any, any>>;
/**
 * What the host (./host.ts) gives the db layer of a bundle — a global, because the bundle carries its
 * own copy of this module. Absent (a unit test without a host): nothing is an upload, urls are relative.
 */
export type FilesSeam = {
    /** The id of the `File` row behind an upload of the current request; undefined for anything else —
     *  a value the app sent as JSON is never an upload, whatever it looks like. */
    uploaded(value: unknown): string | undefined;
    /** While a seed runs: the id of a `File` row made from a resource of the project named by its path
     *  (what a path literal of the design is in the server bundle); undefined for a path that is no file
     *  of the project. Absent outside a seed: a string the app sent is never a file. */
    resource?(path: string): Promise<string | undefined>;
    url(id: string, name: string): string;
    /** Make the upload `id` fit for a `t.image()` field (its bytes are rewritten in place) and say what
     *  it is now. Throws an `ApiError` for what is no picture. */
    image(id: string, rule: ImageRule): Promise<ImageFacts>;
    /** A write that may have removed rows of `File` went through the db (a delete, a rewritten file field): their bytes are due. */
    dirty: boolean;
};
export declare const filesSeam: () => FilesSeam | undefined;
export declare const setFilesSeam: (value: FilesSeam | null) => void;
/** The row a `StoredFile` the app handed back stands for (by its url); undefined for anything else. */
export declare const storedFileId: (value: unknown) => string | undefined;
export declare const fileUrl: (id: string, name: string) => string;
