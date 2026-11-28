import { File, type FetchResponse } from "./fetch";
type OpenFilePickerOptions = {
    accept?: string;
};
export declare function openFilePicker(options?: OpenFilePickerOptions & {
    multiple?: false;
}): Promise<File | null>;
export declare function openFilePicker(options: OpenFilePickerOptions & {
    multiple: true;
}): Promise<File[]>;
/** Anything writable as-is: text, raw bytes, or a buffer the host already holds
 *  (a picked `File`, a `FetchResponse`, a `Canvas.toFile()` snapshot). */
export type FileData = string | Uint8Array | ArrayBuffer | File | FetchResponse;
/** One directory entry, as `files.ls` / `files.stat` report it. */
export type FileEntry = {
    /** The last path segment. */
    name: string;
    /** Relative to the listed directory, `/`-separated — equal to `name` unless the listing was
     *  recursive. Join it onto the directory you listed to read the file. */
    path: string;
    kind: "file" | "dir";
    /** Bytes; 0 for a directory. */
    size: number;
    /** Last modification, ms since the epoch (a `Date` value). */
    modified: number;
};
export declare const files: {
    /** Is there a filesystem here (desktop)? False on web/mobile, where every other call rejects. */
    readonly supported: boolean;
    /** Replace the file's contents, creating the parent folders on the way. */
    write(path: string, data: FileData): Promise<void>;
    /** Add to the end of the file, creating it (and the parent folders) when it isn't there yet. */
    append(path: string, data: FileData): Promise<void>;
    /** The whole file as UTF-8 text — null when there is no such file. */
    readText(path: string): Promise<string | null>;
    /** The whole file as bytes — null when there is no such file. */
    readBytes(path: string): Promise<Uint8Array | null>;
    /** Delete a file, or a directory (empty, or any directory with `{ recursive: true }`). Deleting
     *  something already gone is success — what's promised is that the path is free afterwards. */
    rm(path: string, options?: {
        recursive?: boolean;
    }): Promise<void>;
    /** Create a directory and any missing parents. An existing directory is fine. */
    mkdir(path: string): Promise<void>;
    /** The entries of a directory, sorted by path — null when there is no such directory (an empty
     *  one is `[]`, so `(await files.ls("saves")) ?? []` covers both). `{ recursive: true }` walks
     *  the subfolders too; each entry's `path` is then relative to the directory listed. A path that
     *  is a file, not a directory, rejects. Filter in JS — `entries.filter(e => e.name.endsWith(".json"))`. */
    ls(path: string, options?: {
        recursive?: boolean;
    }): Promise<FileEntry[] | null>;
    /** What is at `path`: a file or a directory entry (`path` equal to `name`), or null when nothing
     *  is there — `(await files.stat(p)) !== null` is the exists check. */
    stat(path: string): Promise<FileEntry | null>;
};
export {};
