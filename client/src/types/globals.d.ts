/// <reference types="underscore" />
/// <reference types="angular" />

/**
 * Browser globals for the WebGME client port.
 * `WebGMEGlobal` is populated at bootstrap and holds many legacy, loosely shaped values;
 * using `any` here matches runtime behavior and avoids thousands of `unknown` errors while
 * the AMD→ESM port is still in progress. Tighten named fields incrementally as modules get real types.
 */
export {};

/** Populated at runtime by `main.ts` / `start.ts`; mirrors legacy `main.js` globals. */
type WebGMEGlobalContainer = Record<string, any> & {
  gmeConfig?: any;
  version?: string;
  webgmeVersion?: string;
  /** Legacy touch detection (`main.js`); coerced to boolean in UI code. */
  SUPPORTS_TOUCH?: boolean | number;
  userInfo?: any;
  State?: any;
};

declare global {
  /** Browser `globalThis` / `window` — explicit so `globalThis.WebGMEGlobal` typechecks. */
  interface GlobalThis {
    WebGMEGlobal?: WebGMEGlobalContainer;
  }

  var WebGMEGlobal: WebGMEGlobalContainer;

  var DEBUG: boolean;

  /** Set by tests / harness when assertions should skip noisy logging. */
  var TESTING: boolean | undefined;

  var _: _.UnderscoreStatic;
  var angular: angular.IAngularStatic;

  /** AMD loader bridges (legacy WebGME + wasm-shim loaders). */
  var requirejs: any;

  /**
   * AMD `require` (RequireJS paths) — 3-arg errback form. Overloaded with CommonJS-style `require(id)` stubs.
   */
  function require(
    deps: readonly string[],
    factory: (...args: any[]) => void,
    errback?: (err: any) => void
  ): void;
  function require(id: string): any;
  /** Rust wasm shim: callable loader plus `hash()` once the wasm module initialized (see `common/util/key.ts`). */
  var wasm_bindgen: any;

  /** IE-era APIs referenced only by Raphael’s VML/hex helpers. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  var ActiveXObject: any;
  function createPopup(): { document: Document };

  /** Deprecated touch API retained for `instanceof DocumentTouch` in Raphael feature checks. */
  class DocumentTouch {
    constructor(win: Window);
  }

  /** Optional extension global used by tooling-only autorouter asserts. */
  var chrome:
    | {
        runtime?: unknown;
      }
    | undefined;

  /** AMD interop for legacy UMD bundles (Raphael, DataTables, etc.). */
  var define: {
    (deps: readonly string[], factory: (...args: unknown[]) => unknown): void;
    (factory: () => unknown): void;
    amd?: true;
  };

  interface Window {
    WebGMEGlobal?: WebGMEGlobalContainer;
    /** IE-only; omitted in modern browsers. */
    ActiveXObject?: unknown;
  }
}
