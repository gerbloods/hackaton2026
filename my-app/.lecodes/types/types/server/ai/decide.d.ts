/** The most characters of the text a decide reads. The model itself takes about 64 000 tokens a request and
 *  32 000 with any one question: past that the call is `invalid`. */
export declare const AI_DECIDE_TEXT_MAX = 200000;
/** The most questions one decide asks. */
export declare const AI_MAX_QUESTIONS = 32;
/** The most characters of a question's name (its key). */
export declare const AI_QUESTION_NAME_MAX = 64;
/** The most characters of a question. */
export declare const AI_QUESTION_MAX = 10000;
/** The most characters of one criterion: what counts as yes / no, an option's description, a level. */
export declare const AI_CRITERION_MAX = 2000;
/** The most options of a choice, and the most characters of an option's name. */
export declare const AI_MAX_OPTIONS = 255;
export declare const AI_OPTION_NAME_MAX = 200;
/** The fewest and the most levels of a score. */
export declare const AI_MIN_LEVELS = 2;
export declare const AI_MAX_LEVELS = 10;
declare const answers: unique symbol;
/** A question for `ai.decide`, made by `ai.yesNo`, `ai.choice` or `ai.score`; `A` is what it answers. */
export interface AiQuestion<A = unknown> {
    /** The question, as it was written. */
    readonly question: string;
    /** Its kind. */
    readonly kind: "yesNo" | "choice" | "score";
    /** Type only — what the question answers; no such key exists. */
    readonly [answers]?: A;
}
/** What a yes / no question answers. */
export type AiYesNo = {
    /** How likely the answer is yes: 0 (no) … 1 (yes). Near 0.5 the model does not know — act on it past a
     *  threshold of your own (`probability > 0.8`). */
    probability: number;
};
/** What a choice answers. `K`: the names of its options. */
export type AiChoice<K extends string = string> = {
    /** The likeliest option, by its name. */
    choice: K;
    /** How far ahead of the others it is: 0 (all alike) … 1 (certain). */
    confidence: number;
    /** How likely each option is, by its name — together about 1. */
    probabilities: Record<K, number>;
};
/** What a score answers. */
export type AiScore = {
    /** Where on the levels: 0 is the first (lowest), `levels.length - 1` the last — fractional, the levels weighed
     *  by how likely each is (`Math.round(score)` is a level's index). */
    score: number;
    /** How narrowly the likelihood sits around one level: 0 (spread evenly) … 1 (certain). */
    confidence: number;
    /** How likely each level is, in the order of the levels. */
    probabilities: number[];
};
/** What `ai.decide` answers for `Q`: a question's answer, or the answers of several under their names. */
export type AiAnswers<Q> = Q extends AiQuestion<infer A> ? A : {
    [K in keyof Q]: Q[K] extends AiQuestion<infer A> ? A : never;
};
export {};
