import { ServiceChannel, type File } from "../../../../plugin";
import type { Contact, ContactDraft, ContactField, ContactListOptions, ContactPhotoSize, ContactPickOptions, ContactsEvents, ContactsParams } from "../contract";
/** What the halves register under. */
export declare const NAME = "contacts";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** iOS 18+: the person gave the app SOME contacts, not the address book — the `contacts`
 *  permission reads "granted" all the same, and list() answers with the ones chosen. False
 *  everywhere else (and while the permission is not granted). Never prompts. */
export declare const limited: (service: ServiceChannel<ContactsEvents>) => Promise<boolean>;
/** iOS 18+, while limited() is true: the system's sheet where the person changes which contacts
 *  the app may read; resolves when it closes. Resolves at once everywhere else.
 *  Rejects with "busy". */
export declare const manageLimitedAccess: (service: ServiceChannel<ContactsEvents>) => Promise<void>;
/** The system's picker. No permission. Resolves with what the person chose — an empty list when
 *  they chose nothing (cancelled).
 *  Android before 17 has a picker of ONE contact that hands over one kind of data: with several
 *  `fields` asked and no `contacts` permission granted, the picked contact carries the first of
 *  phones / emails / addresses asked (the one number, address the person tapped) and the other
 *  fields empty; with the permission granted it carries every field asked.
 *  `busy`: a screen of this plugin is up. `unavailable`: the device has no picker. `failed`: it
 *  could not be shown (the app is in the background).
 *  Rejects with "busy" / "unavailable" / "failed". */
export declare const pick: (service: ServiceChannel<ContactsEvents>, options?: ContactPickOptions) => Promise<Contact[]>;
/** The address book, sorted by name. With iOS's limited access: the contacts the person chose.
 *  `unavailable`: the host has no address book to read (the web).
 *  Needs the "contacts" permission: the host asks before the call, "denied" when refused.
 *  Rejects with "denied" / "unavailable" / "failed". */
export declare const list: (service: ServiceChannel<ContactsEvents>, options?: ContactListOptions) => Promise<Contact[]>;
/** One contact by its id; null when there is none (deleted, or not among the ones the app may read).
 *  Needs the "contacts" permission: the host asks before the call, "denied" when refused.
 *  Rejects with "denied" / "unavailable" / "failed". */
export declare const get: (service: ServiceChannel<ContactsEvents>, id: string, fields?: ContactField[]) => Promise<Contact | null>;
/** A contact's picture (JPEG or PNG, as stored); null when it has none. "thumbnail" (the default)
 *  is the small one a list shows.
 *  Needs the "contacts" permission: the host asks before the call, "denied" when refused.
 *  Rejects with "denied" / "unavailable" / "failed". */
export declare const photo: (service: ServiceChannel<ContactsEvents>, id: string, size?: ContactPhotoSize) => Promise<File | null>;
/** The system's "new contact" editor, opened with `draft`. Resolves with true when the person
 *  saved the contact, false when they left without saving. No permission of the plugin's.
 *  `unavailable`: the device has no contacts app.
 *  Rejects with "busy" / "unavailable" / "failed". */
export declare const openEditor: (service: ServiceChannel<ContactsEvents>, draft: ContactDraft) => Promise<boolean>;
/** The system's card of a contact: where the person sees it, edits it, deletes it. Resolves when
 *  the card closes (`changed` says whether anything was written).
 *  `notFound`: no such contact.
 *  Needs the "contacts" permission: the host asks before the call, "denied" when refused.
 *  Rejects with "denied" / "busy" / "notFound" / "unavailable" / "failed". */
export declare const openCard: (service: ServiceChannel<ContactsEvents>, id: string) => Promise<void>;
/** A method of the contract. */
export type Method = "limited" | "manageLimitedAccess" | "pick" | "list" | "get" | "photo" | "openEditor" | "openCard";
/** Whether this host has the service "contacts" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The service "contacts" with the wire's methods as its own. */
export declare class ContactsBase extends ServiceChannel<ContactsEvents> {
    constructor(params?: ContactsParams);
    /** iOS 18+: the person gave the app SOME contacts, not the address book — the `contacts`
     *  permission reads "granted" all the same, and list() answers with the ones chosen. False
     *  everywhere else (and while the permission is not granted). Never prompts. */
    limited(): Promise<boolean>;
    /** iOS 18+, while limited() is true: the system's sheet where the person changes which contacts
     *  the app may read; resolves when it closes. Resolves at once everywhere else.
     *  Rejects with "busy". */
    manageLimitedAccess(): Promise<void>;
    /** The system's picker. No permission. Resolves with what the person chose — an empty list when
     *  they chose nothing (cancelled).
     *  Android before 17 has a picker of ONE contact that hands over one kind of data: with several
     *  `fields` asked and no `contacts` permission granted, the picked contact carries the first of
     *  phones / emails / addresses asked (the one number, address the person tapped) and the other
     *  fields empty; with the permission granted it carries every field asked.
     *  `busy`: a screen of this plugin is up. `unavailable`: the device has no picker. `failed`: it
     *  could not be shown (the app is in the background).
     *  Rejects with "busy" / "unavailable" / "failed". */
    pick(options?: ContactPickOptions): Promise<Contact[]>;
    /** The address book, sorted by name. With iOS's limited access: the contacts the person chose.
     *  `unavailable`: the host has no address book to read (the web).
     *  Needs the "contacts" permission: the host asks before the call, "denied" when refused.
     *  Rejects with "denied" / "unavailable" / "failed". */
    list(options?: ContactListOptions): Promise<Contact[]>;
    /** One contact by its id; null when there is none (deleted, or not among the ones the app may read).
     *  Needs the "contacts" permission: the host asks before the call, "denied" when refused.
     *  Rejects with "denied" / "unavailable" / "failed". */
    get(id: string, fields?: ContactField[]): Promise<Contact | null>;
    /** A contact's picture (JPEG or PNG, as stored); null when it has none. "thumbnail" (the default)
     *  is the small one a list shows.
     *  Needs the "contacts" permission: the host asks before the call, "denied" when refused.
     *  Rejects with "denied" / "unavailable" / "failed". */
    photo(id: string, size?: ContactPhotoSize): Promise<File | null>;
    /** The system's "new contact" editor, opened with `draft`. Resolves with true when the person
     *  saved the contact, false when they left without saving. No permission of the plugin's.
     *  `unavailable`: the device has no contacts app.
     *  Rejects with "busy" / "unavailable" / "failed". */
    openEditor(draft: ContactDraft): Promise<boolean>;
    /** The system's card of a contact: where the person sees it, edits it, deletes it. Resolves when
     *  the card closes (`changed` says whether anything was written).
     *  `notFound`: no such contact.
     *  Needs the "contacts" permission: the host asks before the call, "denied" when refused.
     *  Rejects with "denied" / "busy" / "notFound" / "unavailable" / "failed". */
    openCard(id: string): Promise<void>;
}
