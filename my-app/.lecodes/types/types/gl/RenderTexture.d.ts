import { Texture } from "./Texture";
/**
 * A texture a render view draws into — made by `camera.renderToTexture({ width, height })` (a 2D picture: the
 * tone-mapped image as the screen would show it) or by a `ReflectionProbe` (`probe.texture`: a cube of linear HDR light).
 * It IS a `Texture`: a 2D one goes wherever an image does (`material.map` — a monitor, a rear-view mirror), a cube
 * wherever a cubemap does (`scene.environment` takes the probe itself).
 *
 * ROW ORDER: a 2D render texture's first texel row is the BOTTOM of the camera's picture (OpenGL's order, on every
 * backend) — an image's first row is its top. A mesh whose v runs UP its face (`Mesh.plane`) shows it upright as is; one
 * laid out like a glTF (v down) samples it with v flipped. A cube face is laid out as every GPU's cube lookup reads it.
 *
 * LIFETIME: the texture lives while something holds it — the camera or probe that made it (each keeps its texture), a
 * material showing it — and keeps its last picture when its view stops (`enabled = false`, the camera's next
 * `renderToTexture`, the camera gone).
 */
export declare class RenderTexture extends Texture {
    /** A cube (a `ReflectionProbe`'s) rather than a 2D picture (a `Camera`'s). A cube's `width` and `height` are both its
     *  edge. */
    readonly cubemap: boolean;
    /**
     * RGBA8 bytes (`width × height × 4`) of a rectangle of the texture as the NEXT frame drawn leaves it — a GPU
     * readback, for checks and tools, not a per-frame path. Rows come in the texture's own order: the first is texel row
     * `y`, which for a 2D texture counts from the picture's BOTTOM. `face` 0..5 = +X −X +Y −Y +Z −Z of a cube (0 for a 2D
     * picture). A camera's (LDR) texture gives its stored sRGB bytes, a probe's (HDR) its linear light clamped to 0..1 —
     * a prefiltered probe its sharpest level. Rejects on a host without the call, or when the host refuses the read (the
     * rectangle outside the texture, the engine gone first).
     */
    readPixels(x: number, y: number, width: number, height: number, face?: number): Promise<Uint8Array>;
}
