# tinyfixturez

[![Open on npmx.dev](https://npmx.dev/api/registry/badge/version/tinyfixturez)](https://npmx.dev/package/tinyfixturez)
[![Open on npmx.dev](https://npmx.dev/api/registry/badge/dependencies/tinyfixturez)](https://npmx.dev/package/tinyfixturez)
[![Open on npmx.dev](https://npmx.dev/api/registry/badge/size/tinyfixturez)](https://npmx.dev/package/tinyfixturez)

A tiny library for building and using file fixtures in tests

I tried to keep the same API as [fixturez](https://npmx.dev/package/fixturez) with a few differences:

- The default export is replaced with the named export `getFixtures()`
- More functionality (`build()`, `Symbol.dispose` support)
- Tiny (17kB vs. 190kB), with modern dependencies (no `globby`, `fs-extra`, `tempy`, etc.)

## Usage

You can also check out the [tests](./tests) for working, tested examples.

### Building a temporary file structure

Use `temp()` for an empty directory or `build()` to populate one with files. Neither needs a
`getFixtures()` instance. The directories are cleaned up on process exit.

```ts
import { buildTempDir, newTempDir } from "tinyfixturez"

const emptyDir = newTempDir()
const tempDir = buildTempDir({
	"foo.txt": "hello world",
	"foo.json": { hello: "world" },
	"foo.bin": Buffer.from("hello world", "utf8"),
})

console.log(tempDir) // /tmp/tinyfixturez-1234567890abcdef

// Generates these files:
// /tmp/tinyfixturez-1234567890abcdef/foo.txt
// /tmp/tinyfixturez-1234567890abcdef/foo.json
// /tmp/tinyfixturez-1234567890abcdef/foo.bin
```

### Loading existing fixtures

```ts
// src/fixtures/bar.json
// { "hello": "world" }

// src/foo/bar.test.ts
import { readFileSync } from "node:fs"

import { getFixtures } from "tinyfixturez"
import { expect, it } from "vitest"

import { fn } from "./bar.ts"

// all temporary directories are cleaned up on process exit
const fixtures = getFixtures(import.meta.dirname)

// Searches upwards for the closest `fixtures/bar.json` file from the current directory (import.meta.dirname)

// returns the absolute path to the fixture
const barFixturePath = fixtures.find("bar.json")

// `readString`, `readJSON`, and `readRaw` finds a fixture and returns its contents
const barFixture = fixtures.readJson("bar.json")

it("should look like the fixture", () => {
	expect(fn()).toStrictEqual(barFixture)
})
```
