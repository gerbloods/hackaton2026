export { t, model, defineDb, ref } from "./db";
export { ApiError } from "./errors";
export { env, type Env } from "./env";
export { channel } from "./channel";
export { computed } from "./computed";
export { pushChannel, type PushChannel, type GroupedPushChannel, type UserPushChannel, type PushMessage, type PushNotification, type PushTarget } from "./pushChannel";
export { request } from "./context";
export { ordered } from "./ordered";
export { ai, AiError, type AiRequest, type AiReply, type AiDataReply, type AiImage, type AiMessage, type AiTool, type AiTools, type AiToolCall, type AiWebTool, type AiWebOptions, type AiSource } from "./ai";
export type { AiQuestion, AiAnswers, AiYesNo, AiChoice, AiScore } from "./ai";
export type { AiChat, AiChatSend, ChatMessage } from "./ai";
export type { StoredFile, StoredImage } from "./files/models";
/** The value an SVG source is to the client (`assetIcon(…)` compiles to `SvgSource(…)`): a shared module of
 *  the design that names an icon per row loads on the server too. The server draws nothing with it. */
export declare const SvgSource: (svg: string) => {
    svg: string;
    tintColor: string | null;
};
