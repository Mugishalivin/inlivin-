import { describe, expect, it } from "vitest";
import { appendPostFiles } from "./post-files";

describe("post media selection", () => {
  it("combines images and videos in selection order, keeping existing media", () => {
    const first = new File(["1"], "first.png", { type: "image/png" });
    const second = new File(["2"], "second.mp4", { type: "video/mp4" });
    const third = new File(["3"], "third.jpg", { type: "image/jpeg" });
    expect(appendPostFiles([first], [second, third])).toEqual([first, second, third]);
  });
  it("does not add unsupported files to a photo/video post", () => {
    expect(appendPostFiles([], [new File(["x"], "notes.txt", { type: "text/plain" })])).toEqual([]);
  });
});