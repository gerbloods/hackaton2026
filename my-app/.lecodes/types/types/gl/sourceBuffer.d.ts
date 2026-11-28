/** Whether `src` is there at once (see above); false = `withSourceBuffer` answers later. */
export declare const sourceIsStaged: (src: string) => boolean;
/**
 * The buffer id of `src` handed to `use`: now for a staged file or a name, once fetched for an
 * address. `current` is asked when the answer arrives: false (the option was set again meanwhile,
 * the scene closed) drops it. A fetch that fails is said once and changes nothing.
 */
export declare const withSourceBuffer: (src: string, what: string, use: (id: number) => void, current?: () => boolean) => void;
