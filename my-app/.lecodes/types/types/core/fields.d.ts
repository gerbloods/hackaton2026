/** Editor widget kinds the inspector knows how to render. `"node"` = a scene-node reference
 *  (`ref('name')` in the file, name dropdown + pick-in-viewport in the inspector) — declare it via
 *  `static fields` on fields typed `Node | null`; a `Node | null` type annotation is also picked
 *  up syntactically by the editor's source scan. `"asset"` = a project-asset path (the editor
 *  fills the dropdown with the project's GLBs — `ui.asset()` in windows/tools/cards). */
export type FieldEditor = "number" | "text" | "color" | "switch" | "select" | "vec2" | "vec3" | "vec4" | "node" | "asset";
export type FieldMetaEntry = {
    /** Inspector label (default: the field name). */
    label?: string;
    min?: number;
    max?: number;
    step?: number;
    /** Allowed values — renders a dropdown (editor "select"). */
    options?: readonly (string | number)[];
    /** Override the editor inferred from the default value. */
    editor?: FieldEditor;
    /** Exclude the field from the inspector. */
    hidden?: boolean;
};
/** Declared on an aspect class as `static fields: FieldMeta<MyAspect> = { … }`. All optional. */
export type FieldMeta<T = unknown> = {
    [K in Extract<keyof T, string>]?: FieldMetaEntry;
};
/** One editable field: key + default value + resolved editor + merged metadata. */
export type FieldDescriptor = {
    key: string;
    label: string;
    /** The default value (from a freshly constructed instance; undefined if only declared in meta). */
    value: unknown;
    /** Resolved editor kind; undefined = no editor known (inspector shows it read-only). */
    editor: FieldEditor | undefined;
    min?: number;
    max?: number;
    step?: number;
    options?: readonly (string | number)[];
};
export type AspectClassInfo = {
    /** The accessor name (`static aspect`, injected by chisel for user aspects). */
    name: string;
    className: string;
    fields: FieldDescriptor[];
    /** True for editor-run classes (`static editor` — generators). The editor routes their
     *  structural changes through a re-run instead of a live patch. */
    editor?: boolean;
    /** True when the class declares a custom `static inspector(ui, aspect)` card. */
    inspector?: boolean;
};
/** Infer the editor widget from a default value's shape. */
export declare const inferFieldEditor: (value: unknown) => FieldEditor | undefined;
/**
 * Enumerate the editable fields of a class: construct a default instance, take its own enumerable
 * non-underscore fields (minus the Aspect base plumbing), infer editors from the default values, and
 * merge the class's optional `static fields` metadata (which can also add keys that have no runtime
 * default, e.g. fields declared without an initializer).
 */
export declare const describeFields: (ctor: abstract new () => unknown) => FieldDescriptor[];
/** Describe an aspect class for the inspector: accessor name + class name + editable fields. */
export declare const describeAspect: (ctor: abstract new () => unknown) => AspectClassInfo;
