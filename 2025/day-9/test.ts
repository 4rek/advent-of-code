import { describe, expect, test } from "@jest/globals";
import { partOne, partTwo } from "./solution";

import { readFile } from "fs/promises";

describe("Day 9", () => {
	test("Movie Theater - Part one - test data", async () => {
		const input: string = await readFile(__dirname + "/test-input.txt", "utf8");
		const data = input.split("\n");

		expect(partOne(data)).toBe(50);
	});

	test("Movie Theater - Part one - main data", async () => {
		const input: string = await readFile(__dirname + "/input.txt", "utf8");
		const data = input.split("\n");

		expect(partOne(data)).toBe(4715966250);
	});

	test("Movie Theater - Part two - test data", async () => {
		const input: string = await readFile(__dirname + "/test-input.txt", "utf8");
		const data = input.split("\n");

		expect(partTwo(data)).toBe(24);
	});

	test("Movie Theater - Part two - main data", async () => {
		const input: string = await readFile(__dirname + "/input.txt", "utf8");
		const data = input.split("\n");

		expect(partTwo(data)).toBe(1530527040);
	});
});
