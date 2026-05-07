/// <reference lib="dom" />

export {};

declare module '*?raw' {
  const raw: string;
  export default raw;
}

declare module '*.json?raw' {
  const raw: string;
  export default raw;
}
