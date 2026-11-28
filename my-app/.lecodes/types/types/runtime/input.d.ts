/** Continuous channel ids — the `_creatorInput.read` contract (sdk/src/bridges/input.d.ts). */
export declare const InputChannel: {
    readonly MouseX: 0;
    readonly MouseY: 1;
    readonly MouseDX: 2;
    readonly MouseDY: 3;
    readonly WheelX: 4;
    readonly WheelY: 5;
    readonly PointerLocked: 6;
    readonly GamepadCount: 7;
    readonly PointerOnUI: 8;
    readonly GamepadBase: 16;
    readonly GamepadStride: 16;
    readonly PadConnected: 0;
    readonly PadLeftX: 1;
    readonly PadLeftY: 2;
    readonly PadRightX: 3;
    readonly PadRightY: 4;
    readonly PadLeftTrigger: 5;
    readonly PadRightTrigger: 6;
};
export type InputEventName = "keydown" | "keyup" | "gamepadconnected" | "gamepaddisconnected";
/** `keydown` / `keyup` payload. `code` is the same string `Input.key()` takes. */
export interface InputKeyEvent {
    readonly type: "keydown" | "keyup";
    /** Button code: KeyboardEvent.code ('KeyW', 'Space'), 'MouseLeft|Right|Middle|Back|Forward', or
     *  'GamepadSouth|East|West|North|L1|R1|L2|R2|Select|Start|L3|R3|Up|Down|Left|Right'. */
    readonly code: string;
    /** Which device: 'keyboard' | 'mouse' | 'gamepad'. */
    readonly source: "keyboard" | "mouse" | "gamepad";
    /** Pad index (0..3) for gamepad buttons, undefined otherwise. */
    readonly gamepad?: number;
    /** OS auto-repeat keydown (key still held) — ignore for one-shot actions. */
    readonly repeat: boolean;
}
export interface InputGamepadEvent {
    readonly type: "gamepadconnected" | "gamepaddisconnected";
    readonly gamepad: number;
}
type Listener<E> = (e: E) => void;
type InputEventMap = {
    keydown: InputKeyEvent;
    keyup: InputKeyEvent;
    gamepadconnected: InputGamepadEvent;
    gamepaddisconnected: InputGamepadEvent;
};
/** Mouse state — polled. Position is the cursor inside the viewport in logical px; `delta` is the
 *  motion during the previous frame (raw where the OS offers it) and keeps counting while locked —
 *  that's FPS look. Hosts without a mouse report zeros. */
export declare const mouse: {
    readonly position: {
        x: number;
        y: number;
    };
    readonly delta: {
        x: number;
        y: number;
    };
    /** Wheel notches during the previous frame (+y = wheel toward you / scroll down). */
    readonly wheel: {
        x: number;
        y: number;
    };
    /** Pointer lock: cursor hidden + confined, `delta` keeps flowing. Web grants it only from a user
     *  gesture (call it in a 'keydown' handler for MouseLeft); hosts drop it on focus loss and
     *  re-acquire on focus. Escape does NOT unlock by itself on native hosts — call `unlock()`. */
    readonly locked: boolean;
    /** The primary button went down on a UI element (a button, a scrollable, an input, a modal
     *  backdrop) and is still held. Stays true wherever the cursor drifts until the release, so
     *  `if (!Input.mouse.onUI) look(Input.mouse.delta)` never turns a HUD drag into camera look.
     *  Always false while `locked`. A press that fell through to the scene reads false. */
    readonly onUI: boolean;
    lock(): boolean;
    unlock(): void;
};
export type GamepadAxisName = "leftX" | "leftY" | "rightX" | "rightY" | "leftTrigger" | "rightTrigger";
export interface GamepadState {
    readonly index: number;
    readonly connected: boolean;
    /** Stick axes −1..1 (+Y = down, like the web Gamepad API), triggers 0..1. `deadzone` (default
     *  0.15) zeroes small stick drift — pass 0 for the raw value. */
    axis(name: GamepadAxisName, deadzone?: number): number;
    /** Held? Same as `Input.key(code, index)`. */
    button(code: string): boolean;
    /** Rumble: `strong` = the heavy low-frequency motor, `weak` = the light high-frequency one, both
     *  0..1, for `durationMs` (default 200, hosts cap at 5000). A new call replaces the running
     *  effect. The host stops the motors by itself — after the duration, on focus loss and when the
     *  project is swapped — so there is nothing to clean up. False when the pad or host has no motors. */
    rumble(strong: number, weak?: number, durationMs?: number): boolean;
    /** Stop the running rumble now. */
    stopRumble(): void;
}
export declare const Input: {
    /**
     * Is a button held? `code` is the physical key (`KeyboardEvent.code`: 'ArrowRight', 'KeyW',
     * 'Space'), a mouse button ('MouseLeft', 'MouseRight', 'MouseMiddle') or a gamepad button
     * ('GamepadSouth' = A/Cross, 'GamepadR2' = right trigger as a button …). Poll inside setLoop for
     * frame-independent movement. `gamepad` scopes a Gamepad* code to one pad; omitted = any pad.
     */
    key(code: string, gamepad?: number): boolean;
    /** Listen for a discrete input moment. `keydown`/`keyup` cover EVERY button — keyboard, mouse,
     *  gamepad — filter on `e.code`. Use these for one-shot actions (jump, shoot, charge-release);
     *  `Input.key` for continuous ones (walk). */
    on<K extends InputEventName>(name: K, listener: Listener<InputEventMap[K]>): void;
    off<K extends InputEventName>(name: K, listener: Listener<InputEventMap[K]>): void;
    mouse: {
        readonly position: {
            x: number;
            y: number;
        };
        readonly delta: {
            x: number;
            y: number;
        };
        /** Wheel notches during the previous frame (+y = wheel toward you / scroll down). */
        readonly wheel: {
            x: number;
            y: number;
        };
        /** Pointer lock: cursor hidden + confined, `delta` keeps flowing. Web grants it only from a user
         *  gesture (call it in a 'keydown' handler for MouseLeft); hosts drop it on focus loss and
         *  re-acquire on focus. Escape does NOT unlock by itself on native hosts — call `unlock()`. */
        readonly locked: boolean;
        /** The primary button went down on a UI element (a button, a scrollable, an input, a modal
         *  backdrop) and is still held. Stays true wherever the cursor drifts until the release, so
         *  `if (!Input.mouse.onUI) look(Input.mouse.delta)` never turns a HUD drag into camera look.
         *  Always false while `locked`. A press that fell through to the scene reads false. */
        readonly onUI: boolean;
        lock(): boolean;
        unlock(): void;
    };
    /** Gamepad `index` (0..3). Always returns an object — check `.connected`. */
    gamepad(index?: number): GamepadState;
    /** Indices of the currently connected gamepads. */
    gamepads(): number[];
    /** @internal — hosts/tests: deliver an event exactly as the host listener would. */
    _emit(kind: number, code: string, gamepad: number, repeat: number): void;
};
export {};
