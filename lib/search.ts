/** Chuẩn hoá chuỗi tiếng Việt để tìm kiếm không dấu, không phân biệt hoa thường. */
export function normalize(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export interface Hit {
  index: number;
  snippet: string;
  /** vị trí bắt đầu/kết thúc phần khớp trong snippet */
  mark: [number, number];
}

/**
 * Tìm tất cả vị trí khớp của query trong text (so sánh không dấu) và trả về đoạn trích.
 * Vì bỏ dấu có thể làm lệch độ dài chuỗi, ta tạo bản đồ vị trí ký tự.
 */
export function findHits(text: string, query: string, max = 3, radius = 60): Hit[] {
  const q = normalize(query);
  if (!q) return [];
  const { norm, map } = normalizeWithMap(text);
  const hits: Hit[] = [];
  let from = 0;
  while (hits.length < max) {
    const i = norm.indexOf(q, from);
    if (i < 0) break;
    const start = map[i];
    const end = map[Math.min(i + q.length, map.length - 1)] ?? text.length;
    const s0 = Math.max(0, start - radius);
    const s1 = Math.min(text.length, end + radius);
    const prefix = s0 > 0 ? "…" : "";
    const snippet = prefix + text.slice(s0, s1) + (s1 < text.length ? "…" : "");
    hits.push({ index: i, snippet, mark: [prefix.length + start - s0, prefix.length + end - s0] });
    from = i + q.length;
  }
  return hits;
}

function normalizeWithMap(text: string) {
  let norm = "";
  const map: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const n = normalize(text[i]) || (text[i] === " " ? " " : "");
    for (let k = 0; k < n.length; k++) {
      norm += n[k];
      map.push(i);
    }
  }
  map.push(text.length);
  return { norm, map };
}
