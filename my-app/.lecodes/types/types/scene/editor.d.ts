import { type AspectClassInfo } from "../core/fields";
import { InspectorUI, type InspectorEvent, type InspectorWidget } from "../core/InspectorUI";
import type { Material } from "../gl/Material";
import type { Node } from "../gl/Node";
import { type ModelPartRow, type SceneHandle, type SceneNodeDef } from "./defineScene";
import { GizmoBuffer, type GizmoBatch } from "./gizmos";
type Handle = SceneHandle<any>;
export declare const sceneEditor: {
    patchNode: (handle: Handle, path: string, def: SceneNodeDef | null) => Promise<Node | null>;
    renameNode: (handle: Handle, path: string, newName: string) => string | null;
    reparentNode: (handle: Handle, path: string, newParentPath: string | null) => string | null;
    nodeChanged: (handle: Handle, path: string) => void;
    modelParts: (handle: Handle, path: string) => Promise<ModelPartRow[]>;
    describeAspects: (handle: Handle) => AspectClassInfo[];
    setProp: (handle: Handle, hostPath: string, index: number, key: string, value: unknown) => boolean;
    setMakeArg: (handle: Handle, hostPath: string, key: string, value: unknown) => boolean;
    gizmos: (handle: Handle) => {
        version: number;
        batches: GizmoBatch[];
    };
    inspectorRender: (handle: Handle, hostPath: string, index: number, props: Record<string, unknown>, event?: InspectorEvent) => InspectorWidget[] | null;
    /** The preview pose of a model node (`editor: { clip, time }`) — idempotent; no clip = the rest pose. */
    applyPose: (node: Node, pose: {
        clip?: string;
        time?: number;
    } | undefined) => void;
    isLocked: (node: Node) => boolean;
    setLocked: (node: Node, locked: boolean) => void;
    /** Assign a material def to one slot of a node (a material asset handle, an inline def, a shader). */
    assignMaterial: (node: Node, slot: number, def: import("./material").MaterialDef) => Promise<Material>;
    /** One parameter into a live material: a value, or a texture URL that loads in. */
    setMaterialParam: (material: Material, name: string, value: import("./material").MaterialParamValue | null) => Promise<void>;
    isBuiltinMaterial: (material: Material) => boolean;
    forgetMaterial: (node: Node, slot: number) => void;
    GizmoBuffer: typeof GizmoBuffer;
    withGizmoScope: <T>(buffer: GizmoBuffer, fn: () => T) => T;
    runCard: (ui: InspectorUI, render: (ui: InspectorUI) => void, event?: InspectorEvent) => InspectorWidget[];
    /** The registry `registerEditorWindow` / `registerEditorTool` fill (`*.editor.ts` files). */
    plugins: {
        windows: {
            title: string;
            render: import("./editorPlugins").EditorWindowFn;
        }[];
        tools: {
            name: string;
            hooks: import("./editorPlugins").EditorToolHooks;
        }[];
    };
};
/** The contract of an editor's in-world half with the SDK — the type of the `__sceneEditor` global. */
export type SceneEditorApi = typeof sceneEditor;
export {};
