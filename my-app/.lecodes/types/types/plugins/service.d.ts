export interface Service {
    /** Invoke a method on the service (`battery.call("level")`). Arguments and the result are
     *  JSON-serialized; rejects when the host has no such service or the method reports an
     *  error. The host session opens lazily on the first call. */
    call(method: string, ...args: any[]): Promise<any>;
    /** Subscribe to an event the service emits while a session is open
     *  (`battery.on("change", data => …)`). Payloads are JSON-decoded. */
    on(event: string, callback: (data?: any) => void): this;
    /** Remove a previously added listener. */
    off(event: string, callback: (data?: any) => void): this;
    /** Close the host session (stops whatever the service was doing). Listeners stay
     *  registered — a later `call()` opens a fresh session that delivers to them again. */
    close(): void;
}
/**
 * A host-registered headless service — the UI-less sibling of `NativeView`. Use it for
 * services without a typed wrapper: native code registered in your app shell
 * (`engine.registerService("app.battery") { … }`) or a third-party plugin's channel.
 * **Host-optional** — gate on `Service.supported` (the web editor registers none of them).
 *
 * ```ts
 * if (Service.supported("app.battery")) {
 *   const battery = Service("app.battery")
 *   battery.on("change", data => { level.text = data.level + "%" })
 *   const { level } = await battery.call("level")
 * }
 * ```
 */
export declare const Service: {
    (name: string, params?: any): Service;
    /** Whether this host registered a service under `name`. */
    supported(name: string): boolean;
};
