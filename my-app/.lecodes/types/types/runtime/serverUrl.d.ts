/**
 * The URL of the project's backend, as the compile was given it (`serverUrl`, the same the stubs of the
 * `*.server.ts` modules carry — ../compile/serverSplit.ts `serverStubSource`): what the app's own globals that
 * reach the backend without a stub ask (`ai.messagesResource`, ./ai.ts). "" = no backend. A placeholder:
 * compileProject.ts writes the real one at `SERVER_URL_PATH`, as it does the env values (./envValues.ts).
 */
export declare const serverUrl: string;
