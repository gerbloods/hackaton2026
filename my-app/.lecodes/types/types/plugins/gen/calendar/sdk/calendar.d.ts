import type { CalendarEvent, CalendarEventDraft, CalendarInfo, CalendarListOptions } from "../contract";
export type { CalendarEvent, CalendarEventDraft, CalendarInfo, CalendarListOptions };
/**
 * The device's calendars. `Calendar.supported` reports whether this host registered the service —
 * a native shell with the plugin.
 */
export declare const Calendar: {
    /** Whether this host registered the "calendar" service: false on the web, on the desktop, in the
     *  headless renderer and in a shell built without the plugin. */
    readonly supported: boolean;
    /** The device's calendars. Asks the calendar permission the first time. Rejects "denied",
     *  "unavailable" (a host without the service), "failed". */
    calendars(): Promise<CalendarInfo[]>;
    /** The events that overlap [from, to) — ms since the epoch, at most four years apart — sorted by
     *  start; a recurring event once per occurrence. `calendars` keeps those calendars' events.
     *  Rejects as calendars(). */
    list(options: CalendarListOptions): Promise<CalendarEvent[]>;
    /** One event by its id (a recurring one: its first occurrence), null when there is none.
     *  Rejects as calendars(). */
    get(id: string): Promise<CalendarEvent | null>;
    /** OPEN the system's "new event" editor, filled from `draft`; the person saves, or not. true when
     *  they saved the event (Android: false when its calendar app does not say). Nothing is written
     *  without them. No permission, except on iOS 15 / 16.
     *  Rejects "unavailable", "busy" (a screen of Calendar is up), "denied" (iOS 15 / 16), "failed". */
    openEditor(draft: CalendarEventDraft): Promise<boolean>;
    /** OPEN the system's card of an event — where the person edits or deletes it; `start` names the
     *  occurrence of a recurring one. Resolves when it closes. Rejects "notFound", and as calendars(). */
    openEvent(id: string, start?: number): Promise<void>;
    /** Listen to changes of the calendars (by anyone, a sync included). No payload: list() again.
     *  Returns a function that stops listening. Heard from the app's first call on, while it may read
     *  the calendars; never called on a host without the service. */
    onChange(listener: () => void): () => void;
};
