import { Aspect } from "../core/Aspect";
import type { FieldMeta } from "../core/fields";
import type { Camera } from "./Camera";
import type { Node } from "./Node";
export declare class CameraPlace extends Aspect<"cameraPlace", Node> {
    static readonly aspect = "cameraPlace";
    /** Vertical field of view in degrees (default 60) — smaller is a longer lens. */
    fov: number;
    /** Near clip distance. */
    near: number;
    /** Far clip distance = view range. */
    far: number;
    /** The place that drives `scene.camera` when the file declaring it RUNS. Exactly one per file;
     *  ignored inside prefabs / instantiated subtrees (the host scene owns its camera). */
    active: boolean;
    /** Aspect ratio of the frustum gizmo only (the real aspect is the viewport's). */
    static fields: FieldMeta<CameraPlace>;
    static editor: {
        rebuild: boolean;
    };
    /** Copy this place's projection onto a camera (`camera.follow(place)` does it for you). */
    applyTo(camera: Camera): void;
    /** Edit mode: the frustum marker (−Z = view), anchored on the node so it follows drags live and
     *  clicking it selects the node. Play mode never calls this. */
    rebuild(): void;
}
