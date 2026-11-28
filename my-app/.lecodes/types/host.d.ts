// JS-runtime globals provided by the host engine (web viewer / desktop / iOS), NOT by the SDK.
// Declared only so SDK and user code type-check — never bundled or injected.

// The SDK types the macros return: an SVG image source, the same `SvgSource` a project has as a
// global, and the lightmap def `bake()` compiles to (build-types.ts points these imports into
// dist/types when it copies the file).
import type { SvgSource } from "./types/runtime/misc"
import type { LightmapDef, LightmapOptions } from "./types/gl/Lightmap"

declare global {
  /** As in the browser, but the delay is REQUIRED (the native runtime throws without it) and no
   *  extra argument reaches the handler. Timers tick with the frame on every native host: one
   *  frame is the resolution. */
  function setTimeout(handler: () => void, timeout: number): number
  function setInterval(handler: () => void, timeout: number): number
  function clearTimeout(id: number): void
  function clearInterval(id: number): void
  /** Per-frame loop, driven by the host (viewer RAF / desktop runTick). `dt` is **seconds** since
   *  the previous frame. */
  function setLoop(handler: (dt: number) => void): number
  function clearLoop(id: number): void

  /** π/180 — substituted at compile time (bundler `define`). */
  var DEG2RAD: number
  /** 180/π — substituted at compile time (bundler `define`). */
  var RAD2DEG: number

  /** Compile-time boolean: `true` in scene-editor bundles, `false` (const-folded + DCE'd) in
   *  shipped ones — `if (EDITOR) { … }` costs zero bytes in production. `*.editor.ts` files are
   *  the file-level form. */
  var EDITOR: boolean

  var console: {
    log(...data: any[]): void
    warn(...data: any[]): void
    info(...data: any[]): void
    error(...data: any[]): void
  }

  /** Compile-time macro: `asset('./data.json')` yields the file's PARSED data (a .json file is
   *  data, not code — it ships inside the bundle). See the `string` overload for everything else. */
  function asset(path: `${string}.json`): any
  /** Compile-time macro: `asset('./logo.svg')` yields the file as an SVG image source — for
   *  `UIImage(...)` and `bgImage`. */
  function asset(path: `${string}.svg`): SvgSource
  /** Compile-time macro: `asset('./levels.csv')` yields a text file's TEXT (.txt, .csv, .md, .css,
   *  .html, .xml, .yml — it ships inside the bundle). Parse it yourself. */
  function asset(path: `${string}.${"txt" | "csv" | "md" | "css" | "html" | "xml" | "yml" | "yaml"}`): string
  /** Compile-time macro: `asset('./hero.png')` is desugared by the bundler into the module import
   *  for that resource. The file must exist — a path that resolves to nothing fails the compile
   *  (`asset not found: ./hero.png (main.ts:3)`); there is no runtime fallback. Calls inside
   *  comments and string literals are text, not macros. */
  function asset(path: string): string

  /** THE LEVEL'S BAKE: `lecodes lightmap bake` writes `<stem>.bake` (a JSON manifest) and the files it names next to
   *  it. Compile-time macro: the manifest is read, every file it names is staged, and the call becomes the literal
   *  `Lightmap.load` takes — `env: { lightmap: bake('./assets/lightmap/level.bake') }` in a scene file. The path is a
   *  string literal, relative to the file that calls it (`./`, `../`), else to the project root. No file yet →
   *  `{ data: null, path }`: the level runs unbaked and says so; under `lecodes lightmap bake` this is the target the
   *  bake writes. A file the manifest names that is missing fails the compile. `options` (an object literal, copied
   *  as written) are the level's bake / load options. */
  function bake(path: `${string}.bake`, options?: LightmapOptions): LightmapDef

  /** Compile-time macro: installs a font and returns its family name — using a font IS declaring
   *  it. A registry id (`font("manrope")`) resolves against the font registry; a project path
   *  (`font("./fonts/Brand.ttf")`) reads family/weight/italic from the file itself. `opts`
   *  narrows/extends the face set (default: the family's standard weights). String-literal
   *  argument only. No awaiting — faces load with app boot and the host holds first paint for
   *  them. */
  function font(id: string, opts?: { weights?: number[], italic?: boolean }): string

  /** Compile-time macro: resolves one icon from the icon registry at build time and inlines it as
   *  an image source for `UIImage(...)` — offline, identical on every host. `id` is `"pack:name"`
   *  (e.g. `"lucide:bell"`), string literal only. Recolor via `{ color }`: a hex LITERAL is baked
   *  into the SVG at compile time, a token/expression is applied as a tint (as is the `tintColor`
   *  style prop). */
  function assetIcon(id: string, opts?: { color?: string }): SvgSource

  /** Type-only editor convenience: the style object type of a UI element. `Style<UIButton>` (or
   *  `Style<typeof myButton>`) is what you'd pass to `el.style(...)` — for typing reusable style
   *  presets. Deliberately no `Partial<>` wrapper: every style prop is already optional, and
   *  Partial over ClassStyles' `$`-index signature adds `| undefined`, breaking assignability back
   *  into `.style(...)`. Round-trip guarded by sdk/tests/ui/types.test.ts. */
  type Style<T> = T extends { style: (s: infer S) => any } ? S : never
}

export {}
