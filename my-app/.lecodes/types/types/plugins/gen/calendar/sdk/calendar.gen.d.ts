import { ServiceChannel } from "../../../../plugin";
import type { CalendarEvent, CalendarEventDraft, CalendarEvents, CalendarInfo, CalendarListOptions, CalendarParams } from "../contract";
/** What the halves register under. */
export declare const NAME = "calendar";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** The device's calendars.
 *  Needs the "calendar" permission: the host asks before the call, "denied" when refused.
 *  Rejects with "denied" / "failed". */
export declare const calendars: (service: ServiceChannel<CalendarEvents>) => Promise<CalendarInfo[]>;
/** The events of a range, sorted by `start`; a recurring event once per occurrence in it.
 *  Needs the "calendar" permission: the host asks before the call, "denied" when refused.
 *  Rejects with "denied" / "failed". */
export declare const list: (service: ServiceChannel<CalendarEvents>, options: CalendarListOptions) => Promise<CalendarEvent[]>;
/** One event by its id — of a recurring one, its first occurrence; null when there is none.
 *  Needs the "calendar" permission: the host asks before the call, "denied" when refused.
 *  Rejects with "denied" / "failed". */
export declare const get: (service: ServiceChannel<CalendarEvents>, id: string) => Promise<CalendarEvent | null>;
/** The system's "new event" editor, opened with `draft`. Resolves with true when the person
 *  saved the event, false when they left without saving. No permission of the plugin's — except
 *  on iOS 15 / 16, where the system's editor itself needs the calendar permission: it is asked
 *  first there, and a refusal is `denied`.
 *  Android cannot always tell: its editor is another app's, and one that does not say whether it
 *  saved answers false.
 *  `unavailable`: the device has no calendar app.
 *  Rejects with "busy" / "denied" / "unavailable" / "failed". */
export declare const openEditor: (service: ServiceChannel<CalendarEvents>, draft: CalendarEventDraft) => Promise<boolean>;
/** The system's card of an event: where the person sees it, edits it, deletes it. `start` names
 *  the occurrence of a recurring event (left out: its first). Resolves when the card closes
 *  (`changed` says whether anything was written).
 *  `notFound`: no such event.
 *  Needs the "calendar" permission: the host asks before the call, "denied" when refused.
 *  Rejects with "denied" / "busy" / "notFound" / "unavailable" / "failed". */
export declare const openEvent: (service: ServiceChannel<CalendarEvents>, id: string, start?: number) => Promise<void>;
/** A method of the contract. */
export type Method = "calendars" | "list" | "get" | "openEditor" | "openEvent";
/** Whether this host has the service "calendar" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The service "calendar" with the wire's methods as its own. */
export declare class CalendarBase extends ServiceChannel<CalendarEvents> {
    constructor(params?: CalendarParams);
    /** The device's calendars.
     *  Needs the "calendar" permission: the host asks before the call, "denied" when refused.
     *  Rejects with "denied" / "failed". */
    calendars(): Promise<CalendarInfo[]>;
    /** The events of a range, sorted by `start`; a recurring event once per occurrence in it.
     *  Needs the "calendar" permission: the host asks before the call, "denied" when refused.
     *  Rejects with "denied" / "failed". */
    list(options: CalendarListOptions): Promise<CalendarEvent[]>;
    /** One event by its id — of a recurring one, its first occurrence; null when there is none.
     *  Needs the "calendar" permission: the host asks before the call, "denied" when refused.
     *  Rejects with "denied" / "failed". */
    get(id: string): Promise<CalendarEvent | null>;
    /** The system's "new event" editor, opened with `draft`. Resolves with true when the person
     *  saved the event, false when they left without saving. No permission of the plugin's — except
     *  on iOS 15 / 16, where the system's editor itself needs the calendar permission: it is asked
     *  first there, and a refusal is `denied`.
     *  Android cannot always tell: its editor is another app's, and one that does not say whether it
     *  saved answers false.
     *  `unavailable`: the device has no calendar app.
     *  Rejects with "busy" / "denied" / "unavailable" / "failed". */
    openEditor(draft: CalendarEventDraft): Promise<boolean>;
    /** The system's card of an event: where the person sees it, edits it, deletes it. `start` names
     *  the occurrence of a recurring event (left out: its first). Resolves when the card closes
     *  (`changed` says whether anything was written).
     *  `notFound`: no such event.
     *  Needs the "calendar" permission: the host asks before the call, "denied" when refused.
     *  Rejects with "denied" / "busy" / "notFound" / "unavailable" / "failed". */
    openEvent(id: string, start?: number): Promise<void>;
}
