import type { TorchInfo, TorchState } from "../contract";
export type { TorchInfo, TorchState };
type ChangeListener = (state: TorchState) => void;
/**
 * The device's flashlight. `Torch.supported` reports whether this host registered the service (a
 * native shell with the plugin); `available()` whether the device has a torch.
 */
export declare const Torch: {
    /** Whether this host registered the "torch" service: false on the web, in Web Lite, in the
     *  headless renderer and in a shell built without the plugin. */
    readonly supported: boolean;
    /** What the torch can do: `{ available, dimmable }`. On a host without the service:
     *  `{ available: false, dimmable: false }`. Never rejects. */
    info(): Promise<TorchInfo>;
    /** Whether the device has a torch the app can light. false on a host without the service, in the
     *  iOS simulator, on most tablets. Never rejects. */
    available(): Promise<boolean>;
    /** Whether the torch is lit and how bright (`level` 0..1; 0 when off). Off on a host without the
     *  service. Never rejects. */
    state(): Promise<TorchState>;
    /** Light the torch at `level` (0..1, clamped; 0 turns it off; left out: the platform's default —
     *  full on iOS, the flash's default strength on Android), or turn it off. Resolves with the state after it.
     *  Rejects "unavailable" (no torch — also on a host without the service — or iOS holds it back
     *  while the LED is too hot), "busy" (Android: the camera has it), "failed". */
    set(on: boolean, level?: number): Promise<TorchState>;
    /** Turn a lit torch off, a dark one on at the level this app last lit it at. Rejects as set(). */
    toggle(): Promise<TorchState>;
    /** Listen to the torch's changes — by this app, another app, the camera, the system. Returns a
     *  function that stops listening. Never called on a host without the service. */
    onChange(listener: ChangeListener): () => void;
};
