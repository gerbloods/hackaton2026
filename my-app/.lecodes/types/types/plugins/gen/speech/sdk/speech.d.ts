import { Emitter } from "../../../../plugin";
import type { SpeechErrorCode, SpeechOptions, SpeechResult } from "../contract";
export type { SpeechErrorCode, SpeechOptions, SpeechResult };
export type SpeechRecognizerEvents = {
    /** A result: partials while the user speaks (`interimResults`), then the final one. */
    result: (result: SpeechResult) => void;
    /** The user started speaking. */
    speechStart: () => void;
    /** The user stopped speaking: the final result follows. */
    speechEnd: () => void;
    /** The listening is over — after the final result, after `stop()` / `abort()`, after an error. */
    end: () => void;
    /** The listening failed; `end` follows. */
    error: (code: SpeechErrorCode, message: string) => void;
};
/**
 * Recognizes speech from the microphone. `SpeechRecognizer.supported` reports whether this host
 * registered the service — check it before showing a dictation button.
 *
 * ```ts
 * const speech = new SpeechRecognizer()
 * speech.addEventListener('result', r => input.value = r.transcript)
 * speech.addEventListener('end', () => micButton.style({ opacity: 1 }))
 * await speech.start({ language: 'en-US' })
 * ```
 */
export declare class SpeechRecognizer extends Emitter<SpeechRecognizerEvents> {
    /** Whether this host registered a "speech" service. */
    static get supported(): boolean;
    private _session;
    /** Whether a listening is under way. */
    get listening(): boolean;
    /** Start listening. The host asks for the permissions first; rejects `"denied"` when refused,
     *  `"unavailable"` when there is no recognizer for the language or on the device, and before
     *  touching the host when the plugin is not there or a listening is under way. */
    start(options?: SpeechOptions): Promise<void>;
    /** Stop listening and finish: the final result of what was heard, then `end`. */
    stop(): void;
    /** Stop and drop what was heard: `end`, no result. */
    abort(): void;
    /** The languages this host recognizes (BCP-47), sorted; empty when it cannot say (the web). */
    static supportedLanguages(): Promise<string[]>;
    private _drop;
}
