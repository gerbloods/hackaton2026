/**
 * The JSON Schema of a typed `ai.send<T>` (../ai.ts): what the compile derives from `T` (src/compile/serverTypes.ts),
 * what the call sends with its request, and what the host checks the model's answer against (./host.ts). It is the
 * part of JSON Schema that Anthropic's structured outputs take and that a TypeScript type of JSON says, nothing more:
 *
 *   { type: "string" } { type: "number" } { type: "boolean" } { type: "null" }
 *   { enum: [...] }                 a union of string / number / boolean literals
 *   { type: "array", items }        no tuples, no lengths
 *   { type: "object", properties, required, additionalProperties: false }
 *                                   every object; an optional property is one left out of `required`
 *   { anyOf: [...] }                a union (`T | null` among them), alone in its object
 *
 * Everything is inline (no `$ref`, so nothing recursive) and there are no constraints (no `minimum`, no
 * `minLength`, no `minItems`).
 */
export type AiSchema = {
    type: "string";
} | {
    type: "number";
} | {
    type: "boolean";
} | {
    type: "null";
} | {
    enum: (string | number | boolean)[];
} | {
    type: "array";
    items: AiSchema;
} | {
    type: "object";
    properties: Record<string, AiSchema>;
    required: string[];
    additionalProperties: false;
} | {
    anyOf: AiSchema[];
};
