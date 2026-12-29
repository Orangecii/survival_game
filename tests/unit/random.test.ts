import { expect, test } from "vitest";
import { parseSeed } from "../../src/utils/random";

test("Mã đảo chấp nhận cả số 0 và giá trị 32 bit lớn nhất", () => {
  expect(parseSeed("0")).toBe(0);
  expect(parseSeed("00001234")).toBe(1234);
  expect(parseSeed("4294967295")).toBe(0xffffffff);
});

test("Bỏ qua mã đảo còn thiếu, sai định dạng hoặc vượt giới hạn", () => {
  for (const seed of [null, "", "1.5", "-1", "4294967296", "12a", "1e3"]) {
    expect(parseSeed(seed)).toBeUndefined();
  }
});
