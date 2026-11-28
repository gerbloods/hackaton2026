import { Vec2, type Vec2Like } from "../math/vec";
import type { CompAxis, CompWriter } from "../core/compWrite";
export declare class Camera2D implements CompWriter {
    private _x;
    private _y;
    private _zoom;
    private _rotation;
    private readonly sceneId;
    constructor(sceneId: number);
    get position(): Vec2;
    set position(v: Vec2Like);
    _writeComp(_prop: string, axis: CompAxis, v: number): void;
    get zoom(): number;
    set zoom(z: number);
    get rotation(): number;
    set rotation(deg: number);
    screenToWorld(screenX: number, screenY: number): Vec2;
    worldToScreen(worldX: number, worldY: number): Vec2;
}
