import type { HealthBucket, HealthRange, HealthTotal, HealthType } from "../contract";
export type { HealthBucket, HealthRange, HealthTotal, HealthType };
/**
 * Activity totals from the device's health store — Apple HealthKit, Android Health Connect: steps,
 * distance (meters), active energy (kilocalories), whole or by the hour / the calendar day,
 * de-duplicated across the phone and the watch. `Health.supported` reports whether this host
 * registered the service; `available()` whether the device has the store.
 */
export declare const Health: {
    /** Whether this host registered a "health" service. */
    readonly supported: boolean;
    /** Whether the device has the store: HealthKit's data (an iPhone; an iPad from iPadOS 17), Health
     *  Connect installed and usable on Android. Never prompts. On a host without the service: false. */
    available(): Promise<boolean>;
    /** Show the store's sheet that asks to READ `types` — where the store still has something to ask.
     *  Resolves when it is done and does not say what the person chose: iOS never tells an app whether
     *  it may read (a refused type sums to zeros), on Android sum() rejects "denied" for one. Rejects
     *  "unavailable" (no store — also on a host without the service), "failed" (the sheet could not be
     *  shown). An empty list resolves at once. */
    request(types: HealthType[]): Promise<void>;
    /** The total of `type` (steps: a count, distance: meters, activeEnergy: kilocalories) over
     *  `range` ({ from, to } in ms since the epoch, `to` excluded): one row, or with `bucket` a row
     *  per hour / calendar day from `from`, the last ending at `to` — 0 where nothing was recorded.
     *  De-duplicated across sources. At most 10000 buckets. Rejects "unavailable" (no store — also on
     *  a host without the service), "denied" (Android: reading `type` not granted; iOS: never asked),
     *  "failed" (the store refused the query). */
    sum(type: HealthType, range: HealthRange): Promise<HealthTotal[]>;
};
