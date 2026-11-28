export declare const clipboard: {
    /** Put `text` on the system clipboard. Silent no-op on hosts without clipboard access. */
    write(text: string): void;
    /** Read text from the system clipboard. Rejects when the platform has no clipboard access, the
     *  user denied it, or there is nothing readable. */
    read(): Promise<string>;
};
