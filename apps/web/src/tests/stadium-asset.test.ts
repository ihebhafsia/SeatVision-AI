import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("Procedural stadium asset", () => {
  it("contains a valid glTF 2.0 GLB under the documented public path", () => {
    const assetPath = path.join(
      process.cwd(),
      "public",
      "assets",
      "stadium",
      "bernabeu-2024-v1.glb",
    );

    expect(fs.existsSync(assetPath)).toBe(true);

    const asset = fs.readFileSync(assetPath);
    expect(asset.length).toBeLessThan(15 * 1024 * 1024);
    expect(asset.subarray(0, 4).toString("ascii")).toBe("glTF");
    expect(asset.readUInt32LE(4)).toBe(2);
    expect(asset.readUInt32LE(8)).toBe(asset.length);
  });
});
