/// <reference types="vite/client" />

declare module '*.dsp?raw' {
  const content: string;
  export default content;
}
