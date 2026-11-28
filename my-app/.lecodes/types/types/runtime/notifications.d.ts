/** What `notifications.schedule` takes. */
export interface NotificationRequest {
    /** Your own id. Scheduling again with the same id REPLACES the earlier notification (pending or
     *  shown). Absent: a generated one, returned by `schedule`. */
    id?: string;
    title: string;
    body?: string;
    /** When it fires: a Date or Unix milliseconds. Absent or in the past: shown now. */
    at?: Date | number;
    /** Fires again every day / every week at the same wall-clock time as `at` (the device's time
     *  zone), until cancelled. Needs `at`; a past `at` first fires at the next occurrence of that
     *  time. A future one: Android waits for `at`, iOS fires at the next occurrence from now (an
     *  `at` more than a period ahead fires early there — it repeats with no start date). */
    repeat?: "daily" | "weekly";
    /** A deep link, for the app to open itself from the tap (it does not ride `app.launchUrl`). */
    url?: string;
    /** Your own JSON object, at most 2 KB serialized; handed back with the tap. */
    data?: {
        [key: string]: unknown;
    };
}
/** A tapped notification, as `onTap` hears it. */
export interface NotificationTap {
    id: string;
    title: string;
    body?: string;
    url?: string;
    data?: {
        [key: string]: unknown;
    };
}
/** A scheduled notification that has not fired yet (a repeating one: its next time). */
export interface PendingNotification extends NotificationTap {
    /** Unix milliseconds. */
    at: number;
    repeat?: "daily" | "weekly";
}
export type NotificationTapHandler = (tap: NotificationTap) => void;
export declare const notifications: {
    /** Whether this host schedules notifications (iOS, Android). False on the desktop, the web and
     *  in headless tests: `schedule` rejects there, the rest is inert. */
    readonly supported: boolean;
    /** Schedule a notification — shown at `at`, or now without one; `repeat` fires it again every
     *  day / week at that time. Asks the OS permission the first time. Resolves with the id (yours,
     *  or a generated one); the same id scheduled again replaces the earlier notification. Rejects
     *  with `e.message === "denied"` when the permission was refused, `"unavailable"` where it cannot
     *  schedule. */
    schedule(request: NotificationRequest): Promise<string>;
    /** Cancel a pending notification by id (and clear it from the shade when it was shown). */
    cancel(id: string): void;
    /** Cancel every pending notification of this app and clear its shown ones. */
    cancelAll(): void;
    /** The notifications scheduled and not fired yet (a repeating one: its next time). */
    pending(): Promise<PendingNotification[]>;
    /** Hear the taps on this app's notifications — while it runs, and the one that started it
     *  (delivered to the first handler right after the code that attached it). Returns the
     *  subscription; `close()` stops it. Inert on a host without notifications. */
    onTap(handler: NotificationTapHandler): {
        close(): void;
    };
};
