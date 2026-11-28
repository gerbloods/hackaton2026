import { Emitter } from "../core/events";
type SocketEvents = {
    open: () => void;
    message: (data: any) => void;
    close: (code?: number) => void;
    error: () => void;
};
export declare class WebSocket extends Emitter<SocketEvents> {
    private _id;
    constructor(url: string);
    /** Send a text frame. */
    send(message: string): void;
    close(): void;
    private _onMessage;
}
export {};
