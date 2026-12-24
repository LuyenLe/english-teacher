declare module "virtual:draft-media" {
  export const images: Record<string, string>;
  export const packOf: Record<string, number>;
  export const packs: (() => Promise<{ default: Record<string, string> }>)[];
}
