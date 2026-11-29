import os from "node:os"

import path from "pathe"
import { expect, type Matcher } from "vitest"

export const relativeToCwd = (input: string): string => path.relative(process.cwd(), input)

declare module "vitest" {
	interface Matchers<R> {
		toBeInsideOsTempDir: () => R
	}
}

const toBeInsideOsTempDir: Matcher = function (received: string) {
	if (!path.isAbsolute(received)) {
		return {
			pass: false,
			message: () =>
				`Can not check if "${received}" is in the OS's temp dir as it is not an absolute path.`,
		}
	}

	const tempDirPath = path.normalize(os.tmpdir())
	const normalizedPath = path.normalize(received)
	const isInside = normalizedPath.startsWith(tempDirPath)

	return {
		pass: isInside,
		message: () =>
			`Expected "${received}" ${this.isNot ? "not " : ""}to be inside the OS's temp dir "${tempDirPath}".`,
		actual: normalizedPath,
		expected: path.join(tempDirPath, "**"),
	}
}

expect.extend({
	toBeInsideOsTempDir,
})
