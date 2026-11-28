type AppEventCallback = (data?: string) => void;
export declare const appEventsOn: (event: string, cb: AppEventCallback) => void;
export declare const appEventsOff: (event: string, cb: AppEventCallback) => void;
type KeyboardCallback = (height: number, duration: number) => void;
export declare const keyboardEventsOn: (cb: KeyboardCallback) => void;
export declare const keyboardEventsOff: (cb: KeyboardCallback) => void;
export {};
