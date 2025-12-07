import { describe, expect, test } from "@jest/globals";
import { partOne, partTwo } from "./solution";

import { readFile } from "fs/promises";

describe("Day 7", () => {
	test("Laboratories - Part one - test data", async () => {
		const input: string = await readFile(__dirname + "/test-input.txt", "utf8");
		const data = input.split("\n");

		expect(partOne(data)).toBe(21);
	});

	test("Laboratories - Part one - main data", async () => {
		const input: string = await readFile(__dirname + "/input.txt", "utf8");
		const data = input.split("\n");

		expect(partOne(data)).toBe(1573);
	});

	test("Laboratories - Part two - test data", async () => {
		const input: string = await readFile(__dirname + "/test-input.txt", "utf8");
		const data = input.split("\n");

		expect(partTwo(data)).toBe(40);
	});

	test("Laboratories - Part two - main data", async () => {
		const input: string = await readFile(__dirname + "/input.txt", "utf8");
		const data = input.split("\n");

		expect(partTwo(data)).toBe(15093663987272);
	});
});
