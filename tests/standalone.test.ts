import { Buffer } from "node:buffer"
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, statSync } from "node:fs"

import path from "pathe"
import { buildTempDir, getFixtures, newTempDir } from "tinyfixturez"
import { expect, it } from "vitest"

it("creates a temporary directory without a fixture instance", () => {
	const tempDir = newTempDir()

	expect(tempDir).toBeInsideOsTempDir()
	expect(statSync(tempDir).isDirectory()).toBe(true)
})

it("builds root and nested files without a fixture instance", () => {
	const data = Buffer.from([0, 1, 255])
	const tempDir = buildTempDir({
		"hello.txt": "Hello, world!",
		"bar/fixture.json": { hello: "world" },
		"biz/baz/fixture.bin": data,
	})

	expect(tempDir).toBeInsideOsTempDir()
	expect(readFileSync(path.join(tempDir, "hello.txt"), "utf8")).toBe("Hello, world!")
	expect(readFileSync(path.join(tempDir, "bar/fixture.json"), "utf8")).toBe(
		'{\n  "hello": "world"\n}',
	)
	expect(readFileSync(path.join(tempDir, "biz/baz/fixture.bin"))).toStrictEqual(data)
})

it("does not remove standalone directories when a fixture instance is disposed", () => {
	const tempDir = newTempDir()
	const fixtures = getFixtures(import.meta.dirname)
	const fixtureDir = fixtures.build({})

	fixtures.dispose()

	expect(existsSync(fixtureDir)).toBe(false)
	expect(existsSync(tempDir)).toBe(true)
})

it("cleans up standalone directories on process exit", () => {
	const entry = JSON.stringify(import.meta.resolve("tinyfixturez"))
	const output = execFileSync(
		process.execPath,
		[
			"--input-type=module",
			"--eval",
			`import { buildTempDir, newTempDir } from ${entry};
			process.stdout.write(buildTempDir({ "hello.txt": "Hello!" }) + "\\n" + newTempDir());`,
		],
		{ encoding: "utf8" },
	)
	const dirs = output.split("\n")

	expect(dirs).toHaveLength(2)
	expect(dirs.filter((dir) => existsSync(dir))).toStrictEqual([])
})
