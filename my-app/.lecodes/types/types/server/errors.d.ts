/**
 * `throw new ApiError(404, "Not found")` inside an endpoint → the client's promise rejects with the
 * same status + message. A write the database refused for a reason a person could have caused reaches
 * the app the same way, in the database's words: a taken unique value, a pointer at no row, a delete
 * other rows forbid are 409, a row that is gone 404. So does an `AiError` the endpoint does not catch:
 * credits and budget 402, busy and limit 429, unavailable 503, incomplete 502, its code on the
 * client's `RpcError.ai`. Any other throw — an `AiError("invalid")` among them — is a 500 (message
 * hidden, logged to the server console).
 */
export declare class ApiError extends Error {
    readonly status: number;
    constructor(status: number, message?: string);
}
/** Why the model did not answer — an `AiError`'s `code`:
 *  - `credits`      the project's owner has no AI credits left (402)
 *  - `budget`       the project's AI budget, its limit on le.codes, is spent (402)
 *  - `busy`         too many requests at once — this caller's, the project's, or the platform's (429)
 *  - `unavailable`  no model answered: this backend reaches none (`lecodes dev`), or the platform did not answer (503)
 *  - `invalid`      the request is wrong, and the message says what — the code's own mistake (a 500)
 *  - `incomplete`   no whole answer: a typed answer that is not a whole value, a chat's answer that was not
 *                   written (cut off before any text, or the server went away mid-answer), or a model still
 *                   calling tools after 8 rounds (502)
 *  - `limit`        a chat's message past the daily limit of the person whose call sent it (429) */
export type AiErrorCode = "credits" | "budget" | "busy" | "unavailable" | "invalid" | "incomplete" | "limit";
/** The model did not answer — `ai.send` was refused, or a chat's `send` got no answer (and changed nothing):
 *  `code` says why, `message` in words. Not caught, it refuses the endpoint's call with the status of its code (credits and
 *  budget 402, busy and limit 429, unavailable 503, incomplete 502; `invalid` is a 500), the code itself on the
 *  app's `RpcError.ai`. */
export declare class AiError extends Error {
    readonly code: AiErrorCode;
    constructor(code: AiErrorCode, message: string);
}
