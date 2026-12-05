// Written with AI assistance (Claude Code). See AI_USE.md.
// The part of pngjs (MIT) the tests use: decoding a PNG to RGBA bytes.
declare module "pngjs" {
  export class PNG {
    width: number;
    height: number;
    data: Uint8Array;
    static sync: { read(buffer: Uint8Array): PNG };
  }
}
