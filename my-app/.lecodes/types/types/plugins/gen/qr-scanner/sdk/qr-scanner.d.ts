import { type NativeView, type PresentOptions } from "../../../../plugin";
export interface QRScanner extends NativeView {
    /** Fires per decoded camera frame: the decoded string, or `null` for a frame with no readable
     *  code (expect those repeatedly while the user aims). The same code can be reported more than
     *  once — `close()` or debounce once you have what you need. */
    onScan(callback: (data: string | null) => void): this;
    /** Request the camera permission, then present the scanner. The current destination (and its
     *  loading state) stays visible until the scanner is ready; rejects if the camera is denied,
     *  the host can't scan, or another navigation superseded this one. */
    open(options?: PresentOptions): Promise<void>;
}
/**
 * Create a QR scanner view. `QRScanner.supported` reports whether this host can scan at all —
 * check it before offering the feature.
 */
export declare const QRScanner: {
    (): QRScanner;
    /** Whether this host registered a "qrScanner" view. */
    readonly supported: boolean;
};
