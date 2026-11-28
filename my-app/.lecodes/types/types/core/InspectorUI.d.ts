import type { FieldEditor } from "./fields";
/** One user interaction coming back from the editor panel: the widget's id (+ value for fields). */
export type InspectorEvent = {
    id: string;
    value?: unknown;
};
export type InspectorFieldWidget = {
    kind: "field";
    id: string;
    /** The bound key — an aspect field (doc-bound) or an editor-state key. */
    key: string;
    label: string;
    editor: FieldEditor | undefined;
    value: unknown;
    /** True = persisted to the scene file by the editor; false = transient editor state. */
    doc: boolean;
    /** True = emitted by `ui.auto()` — the editor may overlay its syntactic hints (options/node). */
    auto?: boolean;
    min?: number;
    max?: number;
    step?: number;
    options?: readonly (string | number)[];
};
export type InspectorWidget = InspectorFieldWidget | {
    kind: "button";
    id: string;
    label: string;
} | {
    kind: "toolButton";
    id: string;
    label: string;
    tool: string;
} | {
    kind: "header";
    id: string;
    label: string;
} | {
    kind: "info" | "warn";
    id: string;
    text: string;
};
type FieldOpts = {
    label?: string;
    min?: number;
    max?: number;
    step?: number;
    /** Default for EDITOR-STATE keys (doc keys default from the class field). */
    value?: unknown;
};
/**
 * The widget builder handed to `static inspector(ui, aspect)` (and to editor windows/tools later).
 * One instance lives per card and persists across runs — it carries the card's editor state.
 */
export declare class InspectorUI {
    /** Numeric field (min/max/step render as a slider-style scrub range). */
    number(key: string, opts?: FieldOpts): number;
    /** Alias of `number` — give it min/max/step and the editor renders a scrubable range. */
    slider(key: string, opts?: FieldOpts): number;
    text(key: string, opts?: FieldOpts): string;
    color(key: string, opts?: FieldOpts): string;
    switch(key: string, opts?: FieldOpts): boolean;
    /** Dropdown — `options` may be computed fresh every run (dynamic lists come free). */
    select(key: string, options: readonly (string | number)[], opts?: FieldOpts): string | number;
    vec2(key: string, opts?: FieldOpts): [number, number];
    vec3(key: string, opts?: FieldOpts): [number, number, number];
    vec4(key: string, opts?: FieldOpts): [number, number, number, number];
    /** Scene-node reference (`ref()` fields): name dropdown + pick-in-viewport. Returns the RAW doc
     *  value (`{ $ref }` marker or null) — read the resolved live node off the aspect instance. */
    node(key: string, opts?: FieldOpts): unknown;
    /** Project-asset path (the editor renders a dropdown of the project's GLBs). "" = none picked. */
    asset(key: string, opts?: FieldOpts): string;
    /** True on the run that consumes this button's click — do the action right there. */
    button(label: string, opts?: {
        id?: string;
    }): boolean;
    /** A toggle that activates/deactivates the named viewport tool (`registerEditorTool`). The
     *  editor owns the active-tool state — the click never round-trips into the scene world. */
    toolButton(label: string, tool: string): void;
    header(label: string): void;
    info(text: string): void;
    warn(text: string): void;
    /** Emit the inferred field widgets (all declared aspect fields, or just the named ones) — the
     *  zero-ceremony baseline; append custom widgets around it. */
    auto(...keys: string[]): void;
    private _vec;
    private _field;
}
export {};
