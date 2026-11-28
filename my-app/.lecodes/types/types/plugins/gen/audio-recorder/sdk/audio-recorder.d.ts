import { Emitter } from "../../../../plugin";
import type { EndReason, RecordOptions, Recording } from "../contract";
export type { EndReason, RecordOptions, Recording };
/** `"stopped"` = the recording ended on its own (`ended` fired): `stop()` still returns it. */
export type RecorderState = "inactive" | "recording" | "paused" | "stopped";
/** What the `pitch` event says: the note that is heard. */
export type AudioPitch = {
    /** Hz; 0 when there is no clear note (silence, noise). */
    frequency: number;
    /** 0..1, how sure the detector is of the note. */
    clarity: number;
};
/** A note as a musician reads it — of a frequency (`AudioRecorder.note`) or of a MIDI number
 *  (`AudioRecorder.midiNote`). */
export type AudioNote = {
    /** "C", "C#", "D", … "B". */
    name: string;
    /** The octave in scientific pitch notation: A4 = 440 Hz, C4 = middle C. */
    octave: number;
    /** The MIDI number of the nearest note (A4 = 69): `midi % 12` compares notes across octaves. */
    midi: number;
    /** How far the frequency is from that note, −50..50 cents (negative = flat); 0 for a note made
     *  of its MIDI number. */
    cents: number;
    /** The frequency of the note itself, Hz: what a tuner aims at, what a reference tone plays. */
    frequency: number;
};
export type AudioRecorderEvents = {
    /** The volume, 0..1: the loudest moment since the previous event, `rate` times a second while
     *  recording (10 by default) — a meter, a waveform. */
    level: (value: number) => void;
    /** The note that is heard, on the tick of `level`. The host looks for it only while this event
     *  has a listener. */
    pitch: (pitch: AudioPitch) => void;
    /** The recording stopped on its own: the limit, an interruption (a call came in), a failure.
     *  `stop()` returns what was recorded. */
    ended: (reason: EndReason) => void;
};
/**
 * The microphone: records it to a file, and says what it hears. `AudioRecorder.supported` reports
 * whether this host registered the service — check it before showing a record button.
 *
 * ```ts
 * const recorder = new AudioRecorder()
 * recorder.addEventListener('level', v => meter.style({ width: v * 100 }))
 * await recorder.start({ maxDuration: 60_000 })
 * const { file, duration, mimeType } = await recorder.stop()
 * ```
 *
 * A tuner — no file, the raw microphone, the note:
 *
 * ```ts
 * recorder.addEventListener('pitch', p => {
 *   const note = AudioRecorder.note(p.frequency)
 *   if (note) label.text = note.name + note.octave
 * })
 * await recorder.start({ file: false, raw: true })
 * ```
 */
export declare class AudioRecorder extends Emitter<AudioRecorderEvents> {
    /** Whether this host registered an "audioRecorder" service. */
    static get supported(): boolean;
    /** A frequency as a note: its name, octave, MIDI number and how many cents off it is. null for
     *  no frequency (a `pitch` event without a note). `a4` = the tuning's A, 440 Hz by default. */
    static note(frequency: number, a4?: number): AudioNote | null;
    /** The note of a MIDI number (A4 = 69, middle C = 60; rounded to a whole one): its name, octave
     *  and frequency — a target to show or to play. `a4` = the tuning's A, 440 Hz by default. */
    static midiNote(midi: number, a4?: number): AudioNote;
    private _session;
    private _state;
    /** Whether the session hears `pitch` — it does exactly while the recorder has a listener of it. */
    private _pitchHeard;
    private readonly _onPitch;
    get state(): RecorderState;
    addEventListener<K extends keyof AudioRecorderEvents>(channel: K, callback: AudioRecorderEvents[K]): void;
    removeEventListener<K extends keyof AudioRecorderEvents>(channel: K, callback: AudioRecorderEvents[K]): void;
    /** Start a recording. The host asks for the microphone first; rejects `"denied"` when refused,
     *  `"failed"` when the recorder could not start, and before touching the host when it is not
     *  supported or a recording is under way. */
    start(options?: RecordOptions): Promise<void>;
    /** Pause: the events stop, the duration does not grow. */
    pause(): Promise<void>;
    resume(): Promise<void>;
    /** Stop and get the recording — also after `ended`. Its `file` is null when the recording was
     *  started with `file: false`. Rejects `"failed"` when nothing could be encoded. The recorder
     *  is ready for another `start()` afterwards. */
    stop(): Promise<Recording>;
    /** Stop and discard. Nothing under way is not an error. */
    cancel(): void;
    /** The session listens to `pitch` while the recorder has a listener of it, and only then: a
     *  listener of the session is what tells the host to look for the note. */
    private _syncPitch;
    private _drop;
}
