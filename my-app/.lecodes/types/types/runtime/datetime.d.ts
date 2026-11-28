export type Locale = "en" | "ru";
export type DateInput = Date | number | string | DateValue;
export type Unit = "ms" | "second" | "minute" | "hour" | "day" | "week" | "month" | "year";
/**
 * An immutable moment in time — the value returned by [`date()`]. Wraps a single epoch-millisecond
 * scalar (`t`); every method returns a new `DateValue` or a plain scalar, never mutating. Construct
 * it with `date(...)`, not `new`.
 */
export declare class DateValue {
    /** Epoch milliseconds — the one canonical scalar. Prefer `valueOf()`; this is public so `date(a)`
     *  can read it back cheaply and so tooling can treat it as the value's single component. */
    readonly t: number;
    constructor(ms: number);
    /**
     * Format against a `day.js`-style token pattern (default `"D MMMM YYYY"`). Locale defaults to the
     * current device language.
     *
     * Tokens: `YYYY`/`YY` year · `MMMM`/`MMM`/`MM`/`M` month · `DD`/`D` day · `dddd`/`ddd` weekday ·
     * `HH`/`H` 24-hour · `hh`/`h` 12-hour · `mm`/`m` minute · `ss`/`s` second · `A`/`a` AM/PM.
     *
     * ```ts
     * date().format()                     // "10 July 2026"  /  "10 июля 2026"
     * date(ts).format("DD.MM.YYYY HH:mm") // "10.07.2026 14:05"
     * date(ts).format("MMMM YYYY", "ru")  // "Июль 2026"  (nominative — no day token)
     * ```
     */
    format(pattern?: string, locale?: Locale): string;
    /**
     * Human relative time vs `now` (default: the current time) — "5 minutes ago", "in 2 days",
     * "5 минут назад", "через 2 дня". Reads as "just now" under ~45 seconds; handles Russian number
     * agreement (`1 минуту` / `2 минуты` / `5 минут`). Locale defaults to the device language.
     */
    timeAgo(locale?: Locale, now?: DateInput): string;
    /** Add `n` of a unit, returning a new value. Linear units (`ms`…`week`) are scalar ms math;
     *  `month`/`year` are calendar-aware (clamp on short months, like day.js). */
    add(n: number, unit: Unit): DateValue;
    /** Subtract `n` of a unit. Equivalent to `add(-n, unit)`. */
    subtract(n: number, unit: Unit): DateValue;
    /** Snap down to the start of a unit (local time): start of day/hour/month/year, etc. */
    startOf(unit: Unit): DateValue;
    /** Snap up to the end of a unit (local time): the last millisecond of the day/hour/month/… */
    endOf(unit: Unit): DateValue;
    /** Epoch milliseconds. Enables `+date(x)`, `date(a) < date(b)`, `date(a) - date(b)` via coercion. */
    valueOf(): number;
    /** Whole seconds since the epoch (Unix time). */
    unix(): number;
    /** Signed difference to `other`, in whole `unit`s (default `ms`), truncated toward zero. */
    diff(other: DateInput, unit?: Unit): number;
    isBefore(other: DateInput): boolean;
    isAfter(other: DateInput): boolean;
    isSame(other: DateInput): boolean;
    year(): number;
    /** 0-based month (0 = January), matching `Date.getMonth`. */
    month(): number;
    /** Day of the month, 1–31. */
    day(): number;
    /** Day of the week, 0 (Sunday)–6 (Saturday), matching `Date.getDay`. */
    weekday(): number;
    hour(): number;
    minute(): number;
    second(): number;
    /** A native `Date` snapshot of this value. */
    toDate(): Date;
}
/**
 * Create a `DateValue` — a locale-aware, immutable moment, dayjs-style. Accepts a `Date`, a
 * millisecond timestamp (`Date.now()`), a parseable string, or another `DateValue`; with no argument
 * it's the current time. Chain arithmetic and finish with `format` / `timeAgo`, both of which
 * understand **English** and **Russian** and default to the current device language
 * ([`device.language`](../runtime/device.ts)).
 *
 * ```ts
 * date().format("dddd, D MMMM")            // "Friday, 10 July"  /  "Пятница, 10 июля"
 * date(ts).timeAgo()                       // "5 minutes ago"    /  "5 минут назад"
 * date().add(3, "day").startOf("day").format("D MMMM")
 * date(a).diff(b, "hour")                  // signed whole hours
 * date(a).isBefore(b)                      // boolean
 * ```
 */
export declare const date: (value?: DateInput) => DateValue;
