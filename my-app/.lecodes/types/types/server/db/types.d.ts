/**
 * Type layer: projects a `defineDb({ User: model({...}), … })` literal into marcidb's generic query
 * types (./marci/query.ts — vendored from marcidb, see scripts/sync-marcidb.ts): each model becomes the
 * `ModelTypes` bag marcidb's codegen would have emitted, and `db.<model>` is marcidb's own `Query<T>`.
 * Everything here is type-only; the runtime lives in ./defineDb.ts.
 *
 * Naming: `S` = the schema record (model name → Model), `N` = a model name, `F` = a fields record.
 */
import type { Field, FieldMeta } from "./fields";
import type { IdentityPublicFields, SessionPublicFields } from "../auth/models";
import type { FileWrite, StoredFile } from "../files/models";
import type { CompareNumValue, CompareRefListValue, CompareRefValue, CompareStrValue, CompareValue, CustomSearchValue, FullTextSearch, JsonCondition, JsonPathWhere, Op, PrimitiveListUpdate, Query as MarciQuery, RefListUpdate, RefListUpdateOrdered, RefUpdate, RefUpdateStruct, Rows, Sub, UpdateNumValue, VectorSearch, WhereValue } from "./marci/query";
export type Fields = Record<string, Field<any, any>>;
export type Model<F extends Fields = Fields> = {
    readonly fields: F;
    readonly __model: true;
};
export type Schema = Record<string, Model<any>>;
export type FieldsOf<M> = M extends Model<infer F> ? F : never;
type TsOf<Fld> = Fld extends Field<infer T, any> ? T : never;
type StructFieldsOf<Fld> = TsOf<Fld> extends Fields ? TsOf<Fld> : never;
type MetaOf<Fld> = Fld extends Field<any, infer M> ? M : never;
type ModelName<S, Fld> = MetaOf<Fld>["model"] & keyof S & string;
type Nullable<M extends FieldMeta, T> = M["optional"] extends true ? T | null : T;
type Arr<M extends FieldMeta, T> = M["array"] extends true ? T[] : T;
type IsNum<M extends FieldMeta> = M["scalar"] extends "int" | "float" | "date" ? true : false;
/** Explicit `.id()` fields, or a field literally named `id`. */
type IdKeys<F extends Fields> = {
    [K in keyof F]: MetaOf<F[K]>["isId"] extends true ? K : K extends "id" ? K : never;
}[keyof F];
type IdValue<S, Fld> = MetaOf<Fld>["kind"] extends "one" ? Id<S, ModelName<S, Fld>> : TsOf<Fld>;
/** The id object of a model: `{ id: number }` implicitly, or the declared key fields. */
export type Id<S, N extends keyof S> = [
    IdKeys<FieldsOf<S[N]>>
] extends [never] ? {
    id: number;
} : {
    [K in IdKeys<FieldsOf<S[N]>>]: IdValue<S, FieldsOf<S[N]>[K]>;
};
/** What `update`/`delete` accept: the id object, or the bare value when the key is a single scalar. */
export type IdArg<S, N extends keyof S> = Id<S, N> | (Id<S, N> extends {
    id: infer V;
} ? V : never);
type FieldRow<S, Fld, M extends FieldMeta = MetaOf<Fld>> = M["kind"] extends "one" ? Nullable<M, Row<S, ModelName<S, Fld>>> : M["kind"] extends "many" | "list" ? Row<S, ModelName<S, Fld>>[] : M["kind"] extends "struct" ? Nullable<M, StructRow<S, StructFieldsOf<Fld>>> : Nullable<M, Arr<M, TsOf<Fld>>>;
/** Full row type of a model (relations included) — the `TModel` marcidb's `GetResult` selects from. */
export type Row<S, N extends keyof S> = Id<S, N> & {
    [K in Exclude<keyof FieldsOf<S[N]>, IdKeys<FieldsOf<S[N]>>>]: FieldRow<S, FieldsOf<S[N]>[K]>;
};
type StructRow<S, F extends Fields> = {
    [K in keyof F]: FieldRow<S, F[K]>;
};
/** What a query without a selection returns besides the id: the scalars, and the files. */
type ScalarKeys<F extends Fields> = {
    [K in keyof F]: MetaOf<F[K]>["kind"] extends "scalar" | "enum" | "json" | "file" ? K : never;
}[keyof F];
/** The fields a row is ordered and aggregated by. */
type ValueKeys<F extends Fields> = {
    [K in keyof F]: MetaOf<F[K]>["kind"] extends "scalar" | "enum" | "json" ? K : never;
}[keyof F];
type NumKeys<F extends Fields> = {
    [K in keyof F]: IsNum<MetaOf<F[K]>> extends true ? (MetaOf<F[K]>["array"] extends true ? never : K) : never;
}[keyof F];
/** What an empty select returns: id + every scalar field. */
export type Scalars<S, N extends keyof S> = Pick<Row<S, N>, (ScalarKeys<FieldsOf<S[N]>> | keyof Id<S, N>) & keyof Row<S, N>>;
/** The same, as the `{ field: true }` select shape a query starts with. */
export type ScalarSelect<S, N extends keyof S> = {
    [K in (ScalarKeys<FieldsOf<S[N]>> | keyof Id<S, N>) & keyof Row<S, N>]: true;
};
type FieldInsert<S, Fld, FW, M extends FieldMeta = MetaOf<Fld>> = M["kind"] extends "one" ? Nullable<M, Id<S, ModelName<S, Fld>>> : M["kind"] extends "many" | "list" ? Id<S, ModelName<S, Fld>>[] : M["kind"] extends "struct" ? Nullable<M, StructInsert<S, StructFieldsOf<Fld>, FW>> : M["kind"] extends "file" ? Nullable<M, Arr<M, FW>> : Nullable<M, Arr<M, TsOf<Fld>>>;
type RequiredKeys<F extends Fields> = {
    [K in keyof F]: K extends IdKeys<F> ? never : MetaOf<F[K]>["optional"] extends true ? never : MetaOf<F[K]>["hasDefault"] extends true ? never : MetaOf<F[K]>["kind"] extends "many" | "list" ? never : MetaOf<F[K]>["kind"] extends "file" ? (MetaOf<F[K]>["array"] extends true ? never : K) : K;
}[keyof F];
type Simplify<T> = {
    [K in keyof T]: T[K];
} & {};
type InsertOf<S, F extends Fields, FW = FileWrite> = Simplify<{
    [K in RequiredKeys<F>]: FieldInsert<S, F[K], FW>;
} & {
    [K in Exclude<keyof F, RequiredKeys<F>>]?: FieldInsert<S, F[K], FW>;
}>;
/** `FW` is what a file field is written with: an upload of the call; in a seed, a resource of the project as well. */
export type Insert<S, N extends keyof S, FW = FileWrite> = InsertOf<S, FieldsOf<S[N]>, FW>;
type StructInsert<S, F extends Fields, FW = FileWrite> = InsertOf<S, F, FW>;
type FieldUpdate<S, Fld, M extends FieldMeta = MetaOf<Fld>> = M["kind"] extends "one" ? Nullable<M, RefUpdate<Id<S, ModelName<S, Fld>>>> : M["kind"] extends "many" ? RefListUpdate<Id<S, ModelName<S, Fld>>> : M["kind"] extends "list" ? RefListUpdateOrdered<Id<S, ModelName<S, Fld>>> : M["kind"] extends "struct" ? RefUpdateStruct<StructInsert<S, StructFieldsOf<Fld>>, UpdateOf<S, StructFieldsOf<Fld>>> | null : M["kind"] extends "file" ? Nullable<M, Arr<M, FileWrite | StoredFile>> : M["array"] extends true ? TsOf<Fld>[] | PrimitiveListUpdate<TsOf<Fld>> : Nullable<M, TsOf<Fld> | (IsNum<M> extends true ? UpdateNumValue : never)>;
type UpdateOf<S, F extends Fields> = {
    [K in Exclude<keyof F, IdKeys<F>>]?: FieldUpdate<S, F[K]>;
};
export type Update<S, N extends keyof S> = UpdateOf<S, FieldsOf<S[N]>>;
type FieldSelect<S, Fld, M extends FieldMeta = MetaOf<Fld>> = M["kind"] extends "one" ? Select<S, ModelName<S, Fld>> | boolean | Sub<ModelName<S, Fld>> : M["kind"] extends "many" | "list" ? QueryObject<S, ModelName<S, Fld>> | AggregateQuery<S, ModelName<S, Fld>> | boolean | Sub<ModelName<S, Fld>> : M["kind"] extends "struct" ? StructSelect<S, StructFieldsOf<Fld>> | boolean : boolean;
export type Select<S, N extends keyof S> = {
    [K in keyof Row<S, N>]?: K extends keyof FieldsOf<S[N]> ? FieldSelect<S, FieldsOf<S[N]>[K]> : boolean;
};
type StructSelect<S, F extends Fields> = {
    [K in keyof F]?: FieldSelect<S, F[K]>;
};
type ScalarWhere<T, M extends FieldMeta> = Nullable<M, CompareValue<T>> | (IsNum<M> extends true ? CompareNumValue<T> : M["scalar"] extends "string" ? CompareStrValue<T> : never);
type FieldWhere<S, Fld, M extends FieldMeta = MetaOf<Fld>> = M["kind"] extends "one" ? CompareRefValue<Where<S, ModelName<S, Fld>> | null> : M["kind"] extends "many" | "list" ? CompareRefListValue<Where<S, ModelName<S, Fld>>> : M["kind"] extends "struct" ? CompareRefValue<WhereValue<StructWhereFields<S, StructFieldsOf<Fld>>> | null> : M["kind"] extends "json" ? JsonPathWhere | JsonCondition : M["kind"] extends "file" ? never : M["array"] extends true ? TsOf<Fld>[] : ScalarWhere<TsOf<Fld>, M> | CustomSearchValue<FullTextSearch> | CustomSearchValue<VectorSearch>;
type WhereFieldsOf<S, F extends Fields> = {
    [K in keyof F]?: FieldWhere<S, F[K]>;
};
type IdWhere<S, N extends keyof S> = {
    [K in keyof Id<S, N> as K extends keyof FieldsOf<S[N]> ? never : K]?: CompareValue<Id<S, N>[K]> | CompareNumValue<number>;
};
export type Where<S, N extends keyof S> = WhereValue<WhereFieldsOf<S, FieldsOf<S[N]>> & IdWhere<S, N>>;
type StructWhereFields<S, F extends Fields> = WhereFieldsOf<S, F>;
type OrderKeys<S, N extends keyof S> = (ValueKeys<FieldsOf<S[N]>> | keyof Id<S, N>) & keyof Row<S, N>;
/** One field and its direction. Several keys are several of these, in an array (`$order: [{ createdAt: "desc" },
 *  { id: "asc" }]`) or chained `.order()` calls — an object with two keys is refused, since JSON promises no key order. */
export type Order<S, N extends keyof S> = {
    [K in OrderKeys<S, N>]: {
        [P in K]: "asc" | "desc";
    } & {
        [P in Exclude<OrderKeys<S, N>, K>]?: never;
    };
}[OrderKeys<S, N>];
/** The query object — marcidb's wire form: a select shape plus the `$`-clauses. */
export type QueryObject<S, N extends keyof S> = Select<S, N> & {
    $where?: Where<S, N>;
    $order?: Order<S, N> | Order<S, N>[];
    $limit?: number;
    $skip?: number;
    $cursor?: Id<S, N>;
};
export type AggregateQuery<S, N extends keyof S> = {
    $where?: Where<S, N>;
    $count?: true;
    $sum?: NumKeys<FieldsOf<S[N]>> & string;
    $avg?: NumKeys<FieldsOf<S[N]>> & string;
    $min?: (ValueKeys<FieldsOf<S[N]>> | keyof Id<S, N>) & string;
    $max?: (ValueKeys<FieldsOf<S[N]>> | keyof Id<S, N>) & string;
};
/** The per-model type bag marcidb's generic `Query<T>` is parametrised by (what its codegen emits as `UserTypes`). */
export type Types<S, N extends keyof S, FW = FileWrite> = {
    name: N & string;
    model: Row<S, N>;
    id: Id<S, N>;
    scalars: ScalarSelect<S, N>;
    select: Select<S, N>;
    query: QueryObject<S, N>;
    where: Where<S, N>;
    order: Order<S, N>;
    insert: Insert<S, N, FW>;
    update: Update<S, N>;
    aggregate: AggregateQuery<S, N>;
    reindex: false;
};
/**
 * `db.<model>` — marcidb's lazy, immutable query over one model: clauses (`where/order/limit/skip/after`)
 * return a new query, `select(shape)` sets the projection, `await` runs it, `first/count/aggregate` terminate,
 * `updateMany(data)`/`deleteMany()` write through the chain's `where`; a query placed in another query's
 * select is a sub-query. `Sel` is the projection: id + scalars until `select(...)` sets a shape.
 */
export type Query<S, N extends keyof S, Sel = ScalarSelect<S, N>, FW = FileWrite> = MarciQuery<Types<S, N, FW>, Sel>;
/** The rows a query with projection `Q` resolves to (no field keys = id + scalars; sub-queries resolved). */
export type Result<S, N extends keyof S, Q> = Rows<Types<S, N>, Q>;
/** `db.<model>` — the root query of a model. */
export type Collection<S, N extends keyof S> = Query<S, N>;
/** The platform's models a project's own may point at (`t.one("Session")`) — see ../auth/models.ts. */
type PlatformModels = {
    Session: Model<SessionPublicFields>;
};
/** What a db's queries are typed against: the project's models and what they may point at. */
type Full<S> = S & PlatformModels;
type DbBase<S extends Schema> = {
    [N in keyof S & string as Uncapitalize<N>]: Query<Full<S>, N>;
} & {
    /** Atomic batch: all ops commit or none. `ref("0.id")` feeds a generated id into a later op. */
    $transaction<P extends readonly Op<any>[]>(ops: [...P]): Promise<{
        [K in keyof P]: P[K] extends Op<infer T> ? T : never;
    }>;
    /** The `.marci` schema text this db syncs with. */
    readonly $schema: string;
    /**
     * The first rows of this database: run by the host ONCE, on a database that is empty, wherever the
     * database opens (a check, a dev backend, the first deploy). Part of the definition, like sign-in:
     * written on `defineDb(...)` itself. Inside, a file field takes a resource of the project — the path
     * of a picture the design shows (`photo: row.photo`) — and stores it the way an upload is stored.
     */
    seed(fn: (db: SeedDb<S>) => Promise<void>): Db<S>;
};
/** The db a seed writes through: the same queries, a file field taking a resource of the project (its path) too. */
export type SeedDb<S extends Schema> = {
    [N in keyof S & string as Uncapitalize<N>]: Query<Full<S>, N, ScalarSelect<Full<S>, N>, FileWrite | string>;
} & Pick<DbBase<S>, "$transaction">;
export type Db<S extends Schema> = DbBase<S> & {
    /**
     * Sign-in for this database: `model` is the project's model of a user. Adds the platform's `Session`
     * and `Identity` models beside it and gives the db its `auth`. Part of the definition — call it on
     * `defineDb(...)` itself, before the db is used. Every field of the user model must be optional or
     * have a default: the platform creates the row the first time someone signs in.
     */
    withAuth<N extends keyof S & string>(options: {
        model: N;
    }): DbWithAuth<S, N>;
};
export type DbWithAuth<S extends Schema, N extends keyof S & string> = Omit<DbBase<S>, "seed"> & {
    readonly auth: Auth<S, N>;
    seed(fn: (db: SeedDb<S>) => Promise<void>): DbWithAuth<S, N>;
};
/**
 * The user of the current request, as a query over the project's user model: `select(shape)` picks the
 * fields (id + scalars without it), `await` runs it. Nothing happens until it is awaited — a query that
 * is never awaited checks nothing, which is why the compiler refuses one.
 */
export interface UserQuery<S, N extends keyof S, Sel, Nil> extends PromiseLike<Result<S, N, Sel> | Nil> {
    select<Q extends Select<S, N>>(shape: Q): UserQuery<S, N, Q, Nil>;
}
type AuthTables = {
    Session: Model<SessionPublicFields>;
    Identity: Model<IdentityPublicFields>;
};
/** `db.auth` — see ../auth/api.ts. */
export type Auth<S extends Schema, N extends keyof S & string> = {
    /** The signed-in user, or `null` for a guest. */
    user(): UserQuery<Full<S>, N, ScalarSelect<Full<S>, N>, null>;
    /**
     * The signed-in user; a guest is a 401. With `where` it is a check of access too: a user the filter
     * does not match is a 403 — `await db.auth.requireUser({ role: "admin" }).select({ id: true })`.
     */
    requireUser(where?: Where<Full<S>, N>): UserQuery<Full<S>, N, ScalarSelect<Full<S>, N>, never>;
    /** The device's session — there from the first request, before any sign-in (a guest's cart points at it). */
    readonly sessionId: number;
    /** A new account: `login` is an email or a name (3–32 letters, digits, `. _ -`), `data` the fields of the
     *  user's row. 409 when the login is taken. Signs this device in. */
    signUpWithPassword(login: string, password: string, data?: Insert<Full<S>, N>): Promise<void>;
    /** Signs this device in; 401 on any failure (rate-limited per login and ip). */
    signInWithPassword(login: string, password: string): Promise<void>;
    /** Sets the current user's password; every other device is signed out. */
    setPassword(password: string): Promise<void>;
    /** Emails a 6-digit code (always resolves — no "email exists" oracle; rate-limited). */
    sendCode(email: string): Promise<void>;
    /** Checks the code sent to this device, finds or creates the user, signs this device in. */
    signInWithCode(email: string, code: string): Promise<void>;
    /** For a person the project verified itself (a provider's sign-in, Telegram initData, SSO): binds this device to the user. */
    signIn(userId: number): Promise<void>;
    /** The device stays, as a guest. */
    signOut(): Promise<void>;
    /** The current user's devices, as a query: `await`, `.select()`, `.where(...).updateMany({ revoked: true })`. */
    readonly sessions: Query<AuthTables, "Session">;
    /** How the current user signs in, as a query: provider (`"email"` | `"login"`), subject, verifiedAt. */
    readonly identities: Query<AuthTables, "Identity">;
};
type RelKinds = "one" | "many" | "list";
type CheckField<S, Fld> = MetaOf<Fld>["kind"] extends RelKinds ? MetaOf<Fld>["model"] extends keyof S | keyof PlatformModels ? Fld : `Unknown model "${MetaOf<Fld>["model"]}" — not a key of defineDb({...})` : Fld;
/** Intersected with `S` in `defineDb`'s parameter: an unknown relation target fails to type-check on that field. */
export type ValidateRefs<S extends Schema> = {
    [N in keyof S]: {
        readonly fields: {
            [K in keyof FieldsOf<S[N]>]: CheckField<S, FieldsOf<S[N]>[K]>;
        };
    };
};
export {};
