import type { Contact, ContactAddress, ContactBirthday, ContactDraft, ContactEmail, ContactField, ContactListOptions, ContactOrganization, ContactPhone, ContactPhotoSize, ContactPickOptions, ContactUrl } from "../contract";
import type { File } from "../../../../plugin";
export type { Contact, ContactAddress, ContactBirthday, ContactDraft, ContactEmail, ContactField, ContactListOptions, ContactOrganization, ContactPhone, ContactPhotoSize, ContactPickOptions, ContactUrl, };
/**
 * The person's address book. `Contacts.supported` reports whether this host registered the service:
 * a native shell with the plugin, or a browser with the Contact Picker (Chrome on Android) — where
 * only `pick()` works.
 */
export declare const Contacts: {
    /** Whether this host registered the "contacts" service. */
    readonly supported: boolean;
    /** The system's contact picker — no permission. Resolves with the contacts the person chose, an
     *  empty list when they chose none. `fields` says what they carry beyond their names;
     *  `multiple` lets the person choose several (Android before 17: always one, and without the
     *  contacts permission it carries only the first of phones / emails / addresses asked).
     *  Rejects "unavailable" (no picker — also on a host without the service), "busy" (a screen of
     *  Contacts is up), "failed". */
    pick(options?: ContactPickOptions): Promise<Contact[]>;
    /** The address book, sorted by name; `query` keeps the contacts whose name matches. Asks the
     *  contacts permission the first time. Rejects "denied", "unavailable" (the web, a host without
     *  the service), "failed". */
    list(options?: ContactListOptions): Promise<Contact[]>;
    /** One contact by its id, null when there is none. Rejects as list(). */
    get(id: string, fields?: ContactField[]): Promise<Contact | null>;
    /** A contact's picture — "thumbnail" (the default) or "full" — null when it has none. A File: an
     *  image's source, an upload. Rejects as list(). */
    photo(id: string, size?: ContactPhotoSize): Promise<File | null>;
    /** OPEN the system's "new contact" editor, filled from `draft`; the person saves, or not. true
     *  when they saved the contact. Nothing is written without them, and no permission is asked.
     *  Rejects "unavailable", "busy", "failed". */
    openEditor(draft: ContactDraft): Promise<boolean>;
    /** OPEN the system's card of a contact — where the person edits or deletes it. Resolves when it
     *  closes. Rejects "notFound", and as list(). */
    openCard(id: string): Promise<void>;
    /** iOS 18+: whether the person gave the app SOME contacts, not the address book. The permission
     *  reads "granted" then, and list() answers with the ones chosen. false everywhere else, and on a
     *  host without the service. Never prompts. */
    limited(): Promise<boolean>;
    /** iOS 18+, while limited() is true: the system's sheet where the person changes which contacts
     *  the app may read; resolves when it closes. Resolves at once everywhere else. */
    manageLimitedAccess(): Promise<void>;
    /** Listen to changes of the address book (by anyone). No payload: list() again. Returns a
     *  function that stops listening. Heard from the app's first call on, while it may read the
     *  address book; never called on a host without the service. */
    onChange(listener: () => void): () => void;
};
