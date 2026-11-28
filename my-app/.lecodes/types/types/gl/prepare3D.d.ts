/**
 * Bring the 3D engine up now — for an app whose 3D is one screen among many, so that the app
 * opens without the engine's start-up time and memory and the engine starts with that screen.
 *
 * A bundle that calls it anywhere takes the engine's start upon itself: nothing creates the engine
 * at launch for it, so `prepare3D()` MUST have run before the first scene, node, model, texture or
 * material is made (in the function that opens the 3D screen, before it builds anything). Once per
 * run is enough: later calls do nothing. A bundle that never calls it has the engine from its
 * first line, as always.
 *
 * Throws when the device refuses the engine (a GPU without what it needs). Does nothing on a host
 * without a 3D engine (`Scene.supported` is false there).
 *
 * @example
 * const openGallery = () => {
 *   prepare3D()
 *   const scene = new Scene()
 *   scene.open()
 * }
 */
export declare const prepare3D: () => void;
