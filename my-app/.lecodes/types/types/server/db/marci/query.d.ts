export type ServiceKeys = "$where" | "$order" | "$limit" | "$skip" | "$cursor";
export type JsonValue = string | number | boolean | null | JsonValue[] | {
    [key: string]: JsonValue;
};
export type AggregateKeys = {
    $count: true;
} | {
    $sum: string;
} | {
    $avg: string;
} | {
    $min: string;
} | {
    $max: string;
};
export type GetResult<TModel, TSelect> = TModel extends any ? {
    -readonly [K in keyof Omit<TSelect, ServiceKeys> as TSelect[K] extends false | undefined ? never : K extends keyof TModel ? K : never]: K extends keyof TModel ? TSelect[K] extends true ? TModel[K] : TSelect[K] extends Record<string, any> ? TModel[K] extends readonly object[] ? TSelect[K] extends AggregateKeys ? AggregateResult<NonNullable<TModel[K][number]>, TSelect[K]> : GetResult<NonNullable<TModel[K][number]>, TSelect[K]>[] : GetResult<NonNullable<TModel[K]>, TSelect[K]> | Extract<TModel[K], null> : TModel[K] : never;
} : never;
export type RefUpdate<I> = {
    "$connect"?: I;
};
export type RefUpdateStruct<I, U> = {
    "$update"?: U;
    "$ensure"?: I;
    "$set"?: I;
};
/** Relation to independent rows — link operations only, the rows themselves are never created
 * or deleted. `$set` replaces link membership with exactly the given set (missing links are
 * disconnected, new ones connected); `$connect` links (idempotent); `$remove` unlinks. */
export type RefListUpdate<I> = {
    "$set"?: I[];
    "$connect"?: I | I[];
    "$remove"?: I | I[];
};
/** `@list` relation: an ordered inline id array — a sequence, so the same id may appear several
 * times. `$set` replaces the whole array (also the reorder operation); `$connect` appends at the
 * end (an already-present id gains another occurrence); `$connectUnique` appends only ids not
 * already present; `$remove` removes every occurrence. */
export type RefListUpdateOrdered<I> = {
    "$set"?: I[];
    "$connect"?: I | I[];
    "$connectUnique"?: I | I[];
    "$remove"?: I | I[];
};
/** Owned (struct) list: the children live and die with the parent. `$push` creates children,
 * `$update` edits single children in place (each item is the child's id fields — the shape
 * query results return — plus the changes under `data`), `$remove` deletes children by id,
 * `$set` replaces all children (deletes the current ones, creates the new). */
export type RefListUpdateStruct<I, U, Id> = {
    "$push"?: I | I[];
    "$update"?: (Id & {
        data: U;
    }) | (Id & {
        data: U;
    })[];
    "$remove"?: Id | Id[];
    "$set"?: I[];
};
/** Variable-length primitive array — a sequence, so the same value may appear several times.
 * `$push` appends at the end (duplicates kept); `$pushUnique` appends only values not already
 * present; `$remove` removes every occurrence; `$set` replaces the whole array (also the
 * positional-edit path — send the full new array). One operator per update. */
export type PrimitiveListUpdate<T> = {
    "$set"?: T[];
    "$push"?: T | T[];
    "$pushUnique"?: T | T[];
    "$remove"?: T | T[];
};
export type Never<T> = {
    [K in keyof T]?: never;
};
export type FieldOps = {
    "$eq": unknown;
    "$ne": unknown;
    "$not": unknown;
    "$in": unknown;
    "$notIn": unknown;
    "$gt": unknown;
    "$gte": unknown;
    "$lt": unknown;
    "$lte": unknown;
    "$startsWith": unknown;
    "$includes": unknown;
    "$every": unknown;
    "$some": unknown;
    "$none": unknown;
    "$near": unknown;
    "$search": unknown;
};
export type Only<K extends keyof FieldOps, V> = {
    [P in K]: V;
} & Never<Omit<FieldOps, K>>;
export type WhereValue<T> = (T & Never<{
    "$and": unknown;
    "$or": unknown;
    "$not": unknown;
}>) | ({
    "$and": WhereValue<T>[];
} & Never<T> & Never<{
    "$or": unknown;
    "$not": unknown;
}>) | ({
    "$or": WhereValue<T>[];
} & Never<T> & Never<{
    "$and": unknown;
    "$not": unknown;
}>) | ({
    "$not": WhereValue<T>;
} & Never<T> & Never<{
    "$and": unknown;
    "$or": unknown;
}>);
export type ValueOps<T> = {
    "$eq"?: T;
    "$ne"?: T;
    "$not"?: T;
    "$in"?: T[];
    "$notIn"?: T[];
};
export type NumOps<T> = {
    "$gt"?: T;
    "$gte"?: T;
    "$lt"?: T;
    "$lte"?: T;
};
export type StrOps = {
    "$includes"?: string;
    "$startsWith"?: string;
};
export type CompareValue<T> = T | (ValueOps<T> & Never<Omit<FieldOps, keyof ValueOps<T>>>);
export type CompareNumValue<T> = ValueOps<T> & NumOps<T> & Never<Omit<FieldOps, keyof ValueOps<T> | keyof NumOps<T>>>;
export type CompareStrValue<T> = ValueOps<T> & StrOps & Never<Omit<FieldOps, keyof ValueOps<T> | keyof StrOps>>;
export type UpdateNumValue = {
    "$increment": number;
};
export type JsonType = "string" | "number" | "boolean" | "object" | "array" | "null";
export type JsonCondition = JsonValue | {
    "$eq"?: JsonValue;
    "$ne"?: JsonValue;
    "$not"?: JsonValue;
    "$gt"?: number | string;
    "$gte"?: number | string;
    "$lt"?: number | string;
    "$lte"?: number | string;
    "$in"?: JsonValue[];
    "$notIn"?: JsonValue[];
    "$startsWith"?: string;
    "$includes"?: string;
    "$contains"?: JsonValue;
    "$exists"?: boolean;
    "$type"?: JsonType;
};
export type JsonPathWhere = {
    [path: string]: JsonCondition;
};
export type CompareRefValue<T> = T | Only<"$not", T>;
export type CompareRefListValue<T> = Only<"$every", T> | Only<"$some", T> | Only<"$none", T>;
export type VectorSearch = {
    vector: number[];
    k?: number;
    threshold?: number;
};
export type FullTextSearch = string | {
    query: string;
    limit?: number;
};
export type CustomSearch = Record<string, any>;
export type CustomSearchValue<P> = Only<"$near", P> | Only<"$search", P>;
export type AggregateResult<TModel, T> = (T extends {
    $count: true;
} ? {
    count: number;
} : {}) & (T extends {
    $sum: string;
} ? {
    sum: number | null;
} : {}) & (T extends {
    $avg: string;
} ? {
    avg: number | null;
} : {}) & (T extends {
    $min: infer F;
} ? {
    min: (F extends keyof TModel ? TModel[F] : never) | null;
} : {}) & (T extends {
    $max: infer F;
} ? {
    max: (F extends keyof TModel ? TModel[F] : never) | null;
} : {});
declare const __op: unique symbol;
/** What a query or an op offers of a promise: `then`, `catch`, `finally` — the runtime object has
 *  all three (`op()` / the collection builder below), so `db.x.insert(…).catch(…)` type-checks. */
export type Settles<T> = PromiseLike<T> & {
    catch<R = never>(onRejected?: ((reason: any) => R | PromiseLike<R>) | null): Promise<T | R>;
    finally(onFinally?: (() => void) | null): Promise<T>;
};
export type Op<T> = Settles<T> & {
    readonly [__op]: T;
};
/** A running watch — see `ReadOp.watch`. */
export interface Watch {
    /** Stops it: no callback after this returns. Idempotent. */
    close(): void;
}
export type WatchOptions = {
    /** Gets what a read of the watch failed with (an op the database refuses — after a migration, say),
     *  and what the callback threw. Without it, they are logged. */
    error?: (error: unknown) => void;
};
/** A read (`select`, `first`, `count`, `aggregate`): an op that can also be watched. */
export type ReadOp<T> = Op<T> & {
    /**
     * Calls `callback` with the result at once, then again each time a commit changed it. The database signals
     * every commit that may have changed it; the client reads again and calls back only when the result
     * differs (as JSON) from the one it delivered last. Signals that arrive during a read make one more read.
     * A dropped connection is reopened and read again by the client — nothing to handle outside.
     */
    watch(callback: (result: T) => void, options?: WatchOptions): Watch;
};
/** What a transport tells a watch it holds (internal: `op.watch` is built on it). */
export type WatchListener = {
    /** A commit may have changed the result — or the transport recovered a lost connection. */
    changed(): void;
    /** The database refused the op when the transport registered it again. */
    failed(error: unknown): void;
};
/** A watch registered with a transport: `ready` settles once the database has it (it rejects with the
 *  refusal), `close` drops it. */
export type WatchRegistration = {
    ready: Promise<void>;
    close(): void;
};
export type MarciOp = {
    model: string;
    action: string;
    query?: any;
    data?: any;
    id?: any;
    key?: any;
    onInsert?: any;
    journal?: JournalArgs;
};
/** The arguments of a journal action (`$journalOpen` / `$journalRead` / `$journalDrop`). `wait` is in seconds. */
export type JournalArgs = {
    name: string;
    on?: readonly JournalOp[];
    after?: number;
    limit?: number;
    wait?: number;
};
export type MarciTransport = {
    exec(op: MarciOp): Promise<any>;
    batch(ops: MarciOp[]): Promise<any[]>;
    /** The binary read fast path, if the transport has one. `schemaHash` is the fingerprint of the schema the
     *  calling client was generated from; the transport answers with the binary result buffer only for a
     *  database on the same schema. `{ json }` is an already-parsed JSON answer (HTTP, when the server declined
     *  binary); `null` means "no binary answer" and the client falls back to `exec`. */
    queryBinary?(op: MarciOp, schemaHash: string): Promise<Uint8Array | {
        json: any;
    } | null>;
    /** Watches, if the transport has them: registers the read `op` and tells `listener` whenever a commit may
     *  have changed its result. Only signals — the re-read and the comparison are the query layer's. */
    watch?(op: MarciOp, listener: WatchListener): WatchRegistration;
};
export type ModelTypes = {
    name: string;
    model: any;
    id: Record<string, any>;
    /** What an empty select returns: id + every scalar field, as a `{ field: true }` shape. */
    scalars: Record<string, true>;
    select: Record<string, any>;
    query: Record<string, any>;
    where: any;
    order: Record<string, any>;
    insert: any;
    update: any;
    aggregate: Record<string, any>;
    reindex: boolean;
};
declare const __sub: unique symbol;
declare const __sel: unique symbol;
export type Sub<Name extends string, Shape = any> = {
    readonly [__sub]: Name;
    readonly [__sel]: Shape;
};
export type Effective<T extends ModelTypes, S> = [Exclude<keyof S, ServiceKeys>] extends [never] ? T["scalars"] : S;
export type Resolve<S> = S extends {
    readonly [__sel]: infer X;
} ? Resolve<X> : S extends object ? {
    [K in keyof S]: K extends `$${string}` ? S[K] : Resolve<S[K]>;
} : S;
export type Rows<T extends ModelTypes, Sel> = GetResult<T["model"], Resolve<Effective<T, Sel>>>;
export type BareId<I> = I extends {
    id: infer V;
} ? V : never;
export type IdArg<I> = I | BareId<I>;
/**
 * A lazy, immutable query over one model — `db.user` itself is one. Every clause returns a new query, so
 * queries compose (`const active = db.user.where({ active: true })`). `await` runs it as `findMany`; passing
 * it to `$transaction` batches it; placing it in another query's select makes it a sub-select. `Sel` is the
 * projection: id + scalars until `select(...)` sets a shape.
 */
export interface Query<T extends ModelTypes, Sel = T["scalars"]> extends Settles<Rows<T, Sel>[]> {
    readonly [__op]: Rows<T, Sel>[];
    /** The rows now, then each time a commit changed them — see `ReadOp.watch`. */
    watch(callback: (rows: Rows<T, Sel>[]) => void, options?: WatchOptions): Watch;
    readonly [__sub]: T["name"];
    readonly [__sel]: Effective<T, Sel>;
    /** Filter (marcidb `$where`). Repeated calls are ANDed. */
    where(where: T["where"]): Query<T, Sel>;
    /** Sort: `order("age", "desc")` or `order({ age: "desc" })`. A second `order()` adds the next key — ties on
     *  the first are broken by it (`order("createdAt", "desc").order("id")`); the keys may also come as an array
     *  in one call. Several keys sort in memory. */
    order(field: keyof T["order"] & string, direction?: "asc" | "desc"): Query<T, Sel>;
    order(order: T["order"] | T["order"][]): Query<T, Sel>;
    limit(n: number): Query<T, Sel>;
    skip(n: number): Query<T, Sel>;
    /** Keyset cursor: rows strictly after this id in the current order (`$cursor`). */
    after(id: IdArg<T["id"]>): Query<T, Sel>;
    /**
     * The projection. Values are `true`, a nested shape, or a sub-query of the relation's model
     * (`posts: db.post.limit(5)`, `posts: db.post.where({ published: true }).count()`). No argument, or no
     * field keys, selects id + every scalar. `$`-clauses are accepted here too (the object form).
     */
    select<S extends T["query"] = T["scalars"]>(shape?: S): Query<T, S>;
    /** The first matching row or `null`. */
    first(): ReadOp<Rows<T, Sel> | null>;
    /** Row count; inside a select it becomes `{ count }` for the relation. */
    count(): ReadOp<number> & Sub<T["name"], {
        $count: true;
    }>;
    /** @deprecated pass the filter through the chain: `db.user.where(w).count()` (removed in the next minor). */
    count(query: {
        $where?: T["where"];
    }): ReadOp<number> & Sub<T["name"], {
        $count: true;
    }>;
    aggregate<A extends T["aggregate"]>(query: A): ReadOp<AggregateResult<T["model"], A>> & Sub<T["name"], NoInfer<A>>;
    insert(data: T["insert"]): Op<T["id"]>;
    /** The new row by `select`'s shape — its defaults, dates and files as stored: one call, nothing to read back. */
    insert<S extends T["query"]>(data: T["insert"], options: {
        select: S;
    }): Promise<Rows<T, S>>;
    update(id: IdArg<T["id"]>, data: T["update"]): Op<void>;
    /** Writes the row `key` names — the id, or the fields of ONE unique index (a `@unique` field, all the fields of
     *  a `@unique(<name>)` group): an update of `data` when it exists, an insert of key + data when not. `data` is
     *  in the insert form (plain values, `{ id }` for a relation; no `$` operators). `onInsert` adds fields used
     *  only when the row is created. Resolves to the id, like `insert`. */
    upsert<K extends Partial<T["insert"]> | T["id"]>(key: K, data: Omit<T["insert"], keyof K>, options?: {
        onInsert?: Partial<T["insert"]>;
    }): Op<T["id"]>;
    /** The row written, by `select`'s shape — as stored, whichever path the upsert took. */
    upsert<K extends Partial<T["insert"]> | T["id"], S extends T["query"]>(key: K, data: Omit<T["insert"], keyof K>, options: {
        onInsert?: Partial<T["insert"]>;
        select: S;
    }): Promise<Rows<T, S>>;
    /** Applies `data` to every row the chain's `where` matches (all rows without one); resolves to the number of rows. */
    updateMany(data: T["update"]): Op<number>;
    /** @deprecated pass the filter through the chain: `db.user.where(w).updateMany(data)` (removed in the next minor). */
    updateMany(query: {
        $where?: T["where"];
    }, data: T["update"]): Op<number>;
    delete(id: IdArg<T["id"]>): Op<void>;
    /**
     * Deletes every row the chain's `where` matches (cascades apply, as for `delete`); resolves to the number
     * deleted. Refuses to run without a `where` — write `.where({})` to mean "every row".
     */
    deleteMany(): Op<number>;
    /** @deprecated use `.select(query)` — it takes the same object, merged with the chain (removed in the next minor). */
    findMany<Q extends T["query"] = {}>(query?: Q): ReadOp<Rows<T, Q>[]>;
    /** @deprecated use `.select(query).first()` (removed in the next minor). */
    findFirst<Q extends T["query"] = {}>(query?: Q): ReadOp<Rows<T, Q> | null>;
}
/** What a journal can record. Only deletes so far. */
export type JournalOp = "delete";
/** One recorded change. `row` is the row as it last was: its id and every scalar field. */
export type JournalEntry<T extends ModelTypes, O extends JournalOp = JournalOp> = {
    seq: number;
    op: O;
    row: Rows<T, T["scalars"]>;
};
export type JournalOptions<O extends JournalOp> = {
    /** The operations to record. A journal that exists with other ones is an error, not a redefinition. */
    on: O | readonly O[];
    /** `false`: the loop ends when the journal is read through. By default it waits for the next entry. */
    wait?: boolean;
};
/**
 * A named, durable log of a model's changes. It starts recording when it is first asked for and keeps
 * every entry until the loop that reads it has moved past it — an entry whose loop body threw, or that
 * was never reached, is delivered again to the next reader of the same name.
 */
export interface Journal<T extends ModelTypes, O extends JournalOp = JournalOp> extends AsyncIterable<JournalEntry<T, O>> {
    /** Drops the journal with whatever it still holds; the model's writes stop paying for it. */
    drop(): Promise<void>;
}
/**
 * `db.<model>`: the root query, plus `reindex()` for models with a `@custom` (vector / full-text) index and
 * `$journal(name, { on })` — the journal of this model's changes under that name, created on first use.
 */
export type Collection<T extends ModelTypes> = Query<T> & (T["reindex"] extends true ? {
    reindex(): Op<{
        ok: boolean;
        indexed: number;
    }>;
} : {}) & {
    $journal<O extends JournalOp>(name: string, options: JournalOptions<O>): Journal<T, O>;
};
/** One field of a model, in slot order: `n` name, `k` key | body | one | many, `m` the relation's target model. */
export type FieldDesc = {
    n: string;
    k: "key" | "body" | "one" | "many";
    t?: string | null;
    m?: string;
};
/** Model name → its field descriptors (structs included, as relation targets). */
export type ModelsMeta = Record<string, readonly FieldDesc[]>;
export type QueryLayerOptions = {
    models: ModelsMeta;
    /** Runs one operation (a query, or a write) and resolves its result. */
    run(op: MarciOp): Promise<any>;
    /** Hook for `insert` payloads (the lecodes SDK generates uuid ids here). */
    prepareInsert?(model: string, data: any): any;
    /** Hook for the `onInsert` part of an `upsert` — the fields used only when the row is created (the lecodes SDK
     *  puts a uuid id here). Receives what the caller gave (or undefined), returns what is sent. */
    prepareUpsert?(model: string, onInsert: any): any;
    /** The transport's watches (`MarciTransport.watch`); without it `op.watch` throws. */
    watch?(op: MarciOp, listener: WatchListener): WatchRegistration;
};
/**
 * The query builder over a set of models and a `run` function. Returns `op(descriptor)` — a lazy operation
 * (`await` runs it, `$transaction` takes its `__op`) — and `collection(model)`, the immutable `db.<model>`
 * root query. Transport-agnostic: the generated client and the embedded/HTTP transports supply `run`.
 */
export declare function createQueryLayer(options: QueryLayerOptions): {
    op: (descriptor: MarciOp) => any;
    collection: (model: string) => any;
};
export {};
