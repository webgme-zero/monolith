/// <reference types="jquery" />

/** DataTables jQuery plugin (legacy UMD); narrow when wiring real typings. */
interface JQuery<TElement = HTMLElement> {
  dataTable(options?: unknown): JQuery<TElement>;
}

export {};
