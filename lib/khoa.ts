import "server-only";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/**
 * Mật khẩu xem lời giải của từng chủ đề.
 * File lib/khoa-loi-giai.json chỉ chứa mã băm scrypt (không chứa mật khẩu gốc),
 * tạo bằng: node scripts/tao-mat-khau.mjs
 */
const FILE = path.join(process.cwd(), "lib", "khoa-loi-giai.json");

type KhoaMap = Record<string, string>;
let cache: KhoaMap | null = null;
function load(): KhoaMap {
  if (!cache || process.env.NODE_ENV === "development") {
    cache = fs.existsSync(FILE) ? (JSON.parse(fs.readFileSync(FILE, "utf8")) as KhoaMap) : {};
  }
  return cache;
}

/** Chuẩn hoá: bỏ khoảng trắng, dấu gạch; không phân biệt hoa thường. */
export function chuanHoa(pw: string) {
  return pw.replace(/[\s\-_.]/g, "").toUpperCase();
}

export function coKhoa(urlSlug: string) {
  return !!load()[urlSlug];
}

export function kiemTraMatKhau(urlSlug: string, pw: string): boolean {
  const rec = load()[urlSlug];
  if (!rec || !pw) return false;
  const [ver, saltB64, hashB64] = rec.split("$");
  if (ver !== "s1") return false;
  const expected = Buffer.from(hashB64, "base64");
  const got = crypto.scryptSync(chuanHoa(pw), Buffer.from(saltB64, "base64"), expected.length, { N: 16384, r: 8, p: 1 });
  return got.length === expected.length && crypto.timingSafeEqual(got, expected);
}
