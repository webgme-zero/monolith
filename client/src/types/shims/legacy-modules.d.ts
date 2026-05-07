/**
 * Ambient modules for legacy AMD names and Vite aliases (no upstream @types package).
 */
declare module 'raphaeljs' {
  type RaphaelExports = ((...args: any[]) => any) & Record<string, any>;
  const Raphael: RaphaelExports;
  export default Raphael;
}

declare module 'urlparse' {
  const urlparse: any;
  export default urlparse;
}

declare module 'jquery-layout' {
  const jqueryLayout: unknown;
  export default jqueryLayout;
}

declare module 'jquery-dataTables-bootstrapped' {
  const _: unknown;
  export default _;
}

declare module 'jquery-contextMenu' {
  const _: unknown;
  export default _;
}

declare module 'jquery-csszoom' {
  const _: unknown;
  export default _;
}

declare module 'jquery-fancytree/jquery.fancytree' {
  const _: unknown;
  export default _;
}

declare module 'jquery-fancytree/jquery.fancytree.edit' {
  const _: unknown;
  export default _;
}

declare module 'jquery-fancytree/jquery.fancytree.filter' {
  const _: unknown;
  export default _;
}

declare module 'blockies' {
  interface BlockiesCanvas {
    toDataURL(): string;
  }
  function blockies(opts: { seed: string; size: number; scale: number }): BlockiesCanvas;
  export default blockies;
}

declare module 'AutoRouterActionApplier' {
  const AutoRouterActionApplier: unknown;
  export default AutoRouterActionApplier;
}

declare module 'assets/line/lineSvgs' {
  const lineSvgs: Record<string, unknown>;
  export default lineSvgs;
}
