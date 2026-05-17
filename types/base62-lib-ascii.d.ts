// base62-lib-ascii.d.ts

declare module "base62/lib/ascii" {
  const base62: {
    encode: (num: number | string) => string;
    decode: (str: string) => number;
  };
  export default base62;
}