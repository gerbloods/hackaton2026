import type { TransitionPose, TransitionSpec } from "./presentable";
/** Wire ids: a registered transition is > 0. */
export declare const TRANSITION_NONE = 0;
/** "The caller names none": the runtime plays what the stack entry remembers (a pop), or keeps
 *  what the replaced entry remembered (a replace's way back). */
export declare const TRANSITION_UNSET = -1;
/** Who a track moves. The ALONE roles play next to a destination that cannot move (a scene, a
 *  native view, a video) or next to nothing (close(), the first open): only the screen plays, above. */
export declare const ROLE_ENTER = 0;
export declare const ROLE_EXIT = 1;
export declare const ROLE_ENTER_ALONE = 2;
export declare const ROLE_EXIT_ALONE = 3;
/** `defineTransition` flags. */
export declare const TRANSITION_ENTER_ON_TOP = 1;
/** The way back of a spec: the ROLES swap — the screen that came leaves into its `enter` pose, the
 *  one that left comes back from its `exit` pose, the same screen stays on top — and the timing and
 *  the curves stay as written. Not a rewind: that would turn an ease-out into a slow start. */
export declare const mirrored: (s: TransitionSpec) => TransitionSpec;
export declare const _widgetPoseId: (pose: TransitionPose | null) => number;
