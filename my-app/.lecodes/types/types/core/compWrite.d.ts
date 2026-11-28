export type CompAxis = "x" | "y" | "z" | "w";
/** Implemented by a class whose vector getters accept component writes (see above). The class also
 *  carries `static _comps: string[]` naming those getters — compile-time data, absent at runtime. */
export interface CompWriter {
    _writeComp(prop: string, axis: CompAxis, value: number): void;
}
/** `<o>.<prop>.<axis> = value`, routed to the owner when it has the hook. Returns the value. */
export declare const __compWrite: (o: any, prop: string, axis: CompAxis, value: number) => number;
/** `<o>.<prop>.<axis> op= v` — `op`: 0 `+=`, 1 `-=`, 2 `*=`, 3 `/=`. The current component is read
 *  through the normal getter (one fresh vector), the result written like `__compWrite`. */
export declare const __compOp: (o: any, prop: string, axis: CompAxis, op: number, v: number) => number;
