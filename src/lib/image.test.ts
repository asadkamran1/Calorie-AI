import assert from "node:assert/strict";
import test from "node:test";
import { validateFoodImage } from "@/lib/image";

test("rejects unsupported image formats before decoding", () => {
  assert.throws(() => validateFoodImage({ type: "image/gif", size: 12 }), /Choose a JPEG, PNG, or WebP image/);
});

test("rejects oversized image files before decoding", () => {
  assert.throws(() => validateFoodImage({ type: "image/jpeg", size: 20 * 1024 * 1024 + 1 }), /smaller than 20 MB/);
});
