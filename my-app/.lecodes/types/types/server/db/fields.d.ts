/**
 * `t` — field builders for `model({...})`. Each builder returns an immutable `Field` carrying a runtime
 * `FieldDef` (what `.marci` is emitted from) and two phantom type parameters: the TS value type and a
 * `FieldMeta` record (kind / optional / default / …) that `defineDb`'s type layer projects into row,
 * insert, update, select and where types. Chained modifiers return a NEW field (builders are never
 * mutated), so `const s = t.string(); { a: s, b: s.optional() }` behaves as expected.
 */
import type { JsonValue } from "./marci/query";
import type { StoredFile, StoredImage } from "../files/models";
export type ScalarKind = "string" | "int" | "float" | "bool" | "date" | "uuid" | "";
export type FieldKind = "scalar" | "json" | "enum" | "struct" | "one" | "many" | "list" | "file";
export type OnDelete = "cascade" | "setNull" | "restrict";
/** Phantom metadata — the type-level twin of `FieldDef`. */
export type FieldMeta = {
    kind: FieldKind;
    scalar: ScalarKind;
    optional: boolean;
    hasDefault: boolean;
    array: boolean;
    isId: boolean;
    /** Related model name for one/many/list; "" otherwise. */
    model: string;
};
type DefaultMeta = {
    kind: "scalar";
    scalar: "";
    optional: false;
    hasDefault: false;
    array: false;
    isId: false;
    model: "";
};
export type Meta<O extends Partial<FieldMeta>> = {
    [P in keyof FieldMeta]: P extends keyof O ? O[P] : DefaultMeta[P];
};
type SetMeta<M extends FieldMeta, K extends keyof FieldMeta, V> = {
    [P in keyof FieldMeta]: P extends K ? V : M[P];
};
/** Runtime field definition — everything the `.marci` emitter and the runtime need. */
export type FieldDef = {
    kind: FieldKind;
    scalar?: ScalarKind;
    optional: boolean;
    /** `true` = `@unique`; a string = `@unique(<group>)`: the fields of a model sharing the group are unique together. */
    unique: boolean | string;
    index: boolean;
    hasDefault: boolean;
    default?: unknown;
    array: boolean;
    isId: boolean;
    onDelete?: OnDelete;
    fulltext?: "multi" | "english" | "russian";
    vector?: {
        size: number;
        metric: "cosine" | "euclidean";
    };
    /** enum */
    values?: readonly string[];
    /** struct */
    fields?: Record<string, Field<any, any>>;
    /** one / many / list */
    model?: string;
    /** file: a picture (`t.image()`) — `max` is the most its longer side may be, px. */
    image?: {
        max: number;
    };
    /** many: the field on the related model that holds the reference (`@bind`); resolved by defineDb when omitted. */
    back?: string;
};
type DefaultOf<T, M extends FieldMeta> = M["scalar"] extends "date" ? "now" | number : M["array"] extends true ? T[] : T;
export interface Field<T, M extends FieldMeta = FieldMeta> {
    /** phantom (type-level only — never set at runtime) */ readonly __t?: T;
    /** phantom (type-level only — never set at runtime) */ readonly __m?: M;
    readonly def: FieldDef;
    /** Nullable column (`String?`). */
    optional(): Field<T, SetMeta<M, "optional", true>>;
    /** `@unique` (on a relation: one-to-one). With a group name, the fields of the model that share it are
     *  unique TOGETHER — `user: t.one("User").unique("pair"), post: t.one("Post").unique("pair")` is one
     *  like per user and post; a null part is not constrained. */
    unique(group?: string): Field<T, M>;
    /** `@index` — used by `$where`, `$order`, aggregations. */
    index(): Field<T, M>;
    /** `@default(...)`; `"now"` on `t.date()` → `now()`, a number is milliseconds since 1970; a json's is
     *  any JSON value (`t.json<number[]>().default([])`). Makes the field optional on insert. */
    default(value: DefaultOf<T, M>): Field<T, SetMeta<M, "hasDefault", true>>;
    /** Primitive list (`String[]`). */
    array(): Field<T, SetMeta<M, "array", true>>;
    /** `@id` — primary key (several → composite). A field literally named `id` is the key implicitly. */
    id(): Field<T, SetMeta<M, "isId", true>>;
    /** Referential policy for `t.one()` (defaults: required → restrict, optional → setNull). */
    onDelete(policy: OnDelete): Field<T, M>;
    /** `@fulltext(...)` module index on a string field; query with `$search`. */
    fulltext(lang?: "multi" | "english" | "russian"): Field<T, M>;
    /** `Float[n] @vector(metric)` — nearest-neighbour index; query with `$near`. */
    vector(size: number, metric?: "cosine" | "euclidean"): Field<T, M>;
}
export declare const t: {
    string: () => Field<string, Meta<{
        kind: "scalar";
        scalar: "string";
    }>>;
    /** 64-bit signed integer. */
    int: () => Field<number, Meta<{
        kind: "scalar";
        scalar: "int";
    }>>;
    /** 64-bit float. */
    float: () => Field<number, Meta<{
        kind: "scalar";
        scalar: "float";
    }>>;
    bool: () => Field<boolean, Meta<{
        kind: "scalar";
        scalar: "bool";
    }>>;
    /** Epoch milliseconds — reads and writes as `number`. */
    date: () => Field<number, Meta<{
        kind: "scalar";
        scalar: "date";
    }>>;
    /** UUID string (16 bytes in storage). On an `id` field the runtime generates it on insert. */
    uuid: () => Field<string, Meta<{
        kind: "scalar";
        scalar: "uuid";
    }>>;
    /** Any JSON value; `J` is TS-only (marcidb stores it schemaless). Filter by dot-path in `$where`. */
    json: <J = JsonValue>() => Field<J, Meta<{
        kind: "json";
    }>>;
    /** String enum: `t.enum("draft", "published")`. */
    enum: <const V extends readonly [string, ...string[]]>(...values: V) => Field<V[number], Meta<{
        kind: "enum";
    }>>;
    /** Owned nested object (marcidb `struct`): created/updated with the parent, no id of its own. */
    struct: <F extends Record<string, Field<any, any>>>(fields: F) => Field<F, Meta<{
        kind: "struct";
    }>>;
    /** Reference to one row of `model` (by id). Required unless `.optional()`. */
    one: <N extends string>(model: N) => Field<never, Meta<{
        kind: "one";
        model: N;
    }>>;
    /** Reverse side of a `t.one()` on `model` (the field is inferred when unambiguous). Read-only list. */
    many: <N extends string>(model: N, backField?: string) => Field<never, Meta<{
        kind: "many";
        model: N;
    }>>;
    /**
     * A stored file: written as a `File` (an upload — an endpoint's parameter), read as
     * `{ url, name, type, size, width?, height? }`. `.optional()` = may be empty, `.array()` = an ordered
     * list of files. It is deleted with its row — or when the field is given another file, or `null`.
     */
    file: () => Field<StoredFile, Meta<{
        kind: "file";
    }>>;
    /**
     * A stored PICTURE — a `t.file()` that takes images only and keeps them fit to show: turned the way
     * the camera meant, without its metadata (a photo's place and time), as WebP, and no larger than
     * `max` px on its longer side (2048 when not said; a picture is never enlarged).
     * Read as a `StoredFile` whose `width` and `height` are always there. A GIF is kept as it is.
     */
    image: (options?: {
        max?: number;
    }) => Field<StoredImage, Meta<{
        kind: "file";
    }>>;
    /** Ordered relation list stored inline (`@list`) — hand-arranged collections, duplicates allowed. */
    list: <N extends string>(model: N) => Field<never, Meta<{
        kind: "list";
        model: N;
    }>>;
};
export type T = typeof t;
export {};
