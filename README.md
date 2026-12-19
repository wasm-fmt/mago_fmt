[![Test](https://github.com/wasm-fmt/mago_fmt/actions/workflows/test.yml/badge.svg)](https://github.com/wasm-fmt/mago_fmt/actions/workflows/test.yml)

# PHP formatter for WebAssembly

Format PHP with Mago.
Use the JavaScript API or [load the component](#component-hosts) in a host such as Wasmtime.

## Install

[![npm](https://img.shields.io/npm/v/@wasm-fmt/mago_fmt?color=4F5D95)](https://www.npmjs.com/package/@wasm-fmt/mago_fmt)

```bash
npm install @wasm-fmt/mago_fmt
```

[![jsr.io](https://jsr.io/badges/@fmt/mago-fmt?color=4F5D95)](https://jsr.io/@fmt/mago-fmt)

```bash
npx jsr add @fmt/mago-fmt
```

## Usage

### Node.js, Deno and Bun

```javascript
import { format } from "@wasm-fmt/mago_fmt";

const input = `<?php
function hello( $name ) {
    echo "Hello, " . $name;
}
?>`;

const formatted = format(input, "main.php", {
	"use-tabs": false,
	"tab-width": 4,
	"print-width": 120,
});
console.log(formatted);
```

Use `format_with_version` to target a specific PHP version.

```javascript
import { format_with_version } from "@wasm-fmt/mago_fmt";

const input = `<?php
function hello( $name ) {
    echo "Hello, " . $name;
}
?>`;

const formatted = format_with_version(input, "8.3", "main.php", {
	"use-tabs": false,
	"tab-width": 4,
	"print-width": 120,
});
console.log(formatted);
```

### Web

Call `init()` once before formatting. It fetches `mago_fmt_bg.wasm` relative to the web module.

```javascript
import init, { format } from "@wasm-fmt/mago_fmt/web";

await init();

const input = `<?php
function hello( $name ) {
    echo "Hello, " . $name;
}
?>`;

const formatted = format(input, "main.php", {
	"use-tabs": false,
	"tab-width": 4,
	"print-width": 120,
});
console.log(formatted);
```

### Vite

```javascript
import init, { format } from "@wasm-fmt/mago_fmt/vite";

await init();
console.log(format("<?php $x=42;"));
```

## npm entry points

- `.` selects `./node` for Node.js and Bun, `./bundler` for Deno and Webpack, and `./esm` by default.
- `./node` loads the core from disk on import.
- `./esm` and `./bundler` require support for Wasm source phase imports (`import source`).
- `./web` and `./vite` expose `init()` and `initSync(bytesOrModule)`.
- `./factory` exports `createFormatter(bytesOrModule)` to create an independent instance from the core Wasm.
- `./wasm` resolves to `mago_fmt_bg.wasm`, the core used by the JavaScript bindings.
- `./component` resolves to `mago_fmt.component.wasm` for Component Model hosts.

JSR exposes `@fmt/mago-fmt` and its `/node`, `/esm`, `/bundler`, `/web` and `/factory` subpaths.

## Component hosts

Choose a [GitHub release](https://github.com/wasm-fmt/mago_fmt/releases) that includes `mago_fmt.component.wasm`
or extract `package/mago_fmt.component.wasm` from the npm tarball.
Load this file directly in Wasmtime. It embeds `mago_fmt_bg.wasm` and runs without Node.js.

The component implements the [Bridge `plugin` world](https://github.com/wasm-fmt/bridge/blob/v0.2.1/wit/bridge.wit)
from `wasm-fmt:bridge@0.2.0` and requires no host imports.

Call `formatter.format` with `ranges` set to `none` for a whole file. Set `config` to `none` for defaults
or encode a JSON object such as `{"print-width":100}` as UTF-8 bytes for the `inline` variant.

## Build from source

Install Rust with rustup, Node.js (see `.node-version`) and [just](https://just.systems/).
Run these commands from the repository root to build both Wasm files and the JS bindings in `pkg/`.

```sh
npm install --ignore-scripts --no-package-lock
version=$(node -p 'require("./package.json").devDependencies["@wasm-fmt/bindgen"]')
cargo install wasm-fmt-component --locked --version "$version"
just build
just test-node
```

## Credits

[Mago](https://github.com/carthage-software/mago) was created by [Carthage Software](https://github.com/carthage-software).
