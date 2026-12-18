// permite que ts reconozca la importacion personalizada que se configurto en Webpack

declare module '*.mjs?maplibre-worker-source' {
  const source: string;

  export default source;
}
