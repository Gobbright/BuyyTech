import assert from "node:assert/strict";
import test from "node:test";
import { isMissingGridFsFileError } from "../src/utils/uploads/gridFsMedia.js";

test("recognizes MongoDB GridFS missing-file errors as safe cleanup misses", () => {
  assert.equal(isMissingGridFsFileError(new Error("File not found for id 6a75d2149dc335d9c4fb6e28")), true);
  assert.equal(isMissingGridFsFileError(new Error("FileNotFound: media is missing")), true);
  assert.equal(isMissingGridFsFileError({ code: "ENOENT" }), true);
  assert.equal(isMissingGridFsFileError(new Error("MongoDB connection failed")), false);
});
