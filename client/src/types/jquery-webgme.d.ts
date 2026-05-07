/**
 * jQuery / jQuery UI extensions used across the legacy WebGME client (plugins, bootstrap, custom widgets).
 * Keeps `tsc` honest without sprinkling casts through UI code.
 */
/// <reference types="jquery" />
export {};

declare global {
  interface JQuery {
    editInPlace?(options?: any): any;
    modal?(options?: any): any;
    loader?(...args: any[]): any;
    disable?(...args: any[]): any;
    enable?(...args: any[]): any;
    setEnabled?(...args: any[]): any;
    setChecked?(...args: any[]): any;
    isChecked?(): any;
    popover?(options?: any): any;
    csszoom?(options?: any): any;
  }

  interface JQueryStatic {
    notify?(message?: any, ...args: any[]): any;
    ui?: any;
  }

  /** Underscore mutator used by DiagramDesigner controllers. */
  interface Array<T> {
    pushUnique(item: T): boolean;
  }

  /** Optional Karma hook (browser tests). */
  interface Window {
    __karma__?: unknown;
    /** Legacy IE clipboard read during keyboard shortcuts */
    clipboardData?: { getData(format: string): string } | null;
  }

  /** Global Raphael from bundled vendor (see `exclude` for `src/lib/raphael` in `tsconfig.json`). */
  var Raphael: any;
}
