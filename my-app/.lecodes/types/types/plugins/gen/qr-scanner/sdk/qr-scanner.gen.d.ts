import { ViewChannel } from "../../../../plugin";
import type { QRScannerEvents, QRScannerParams } from "../contract";
/** What the halves register under. */
export declare const NAME = "qrScanner";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** A method of the contract. */
export type Method = never;
/** Whether this host has the view "qrScanner" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The view "qrScanner" with the wire's methods as its own. */
export declare class QRScannerBase extends ViewChannel<QRScannerEvents> {
    constructor(params?: QRScannerParams);
}
