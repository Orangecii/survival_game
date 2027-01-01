import { Discoveries } from "../../features/discovery/Discoveries";

const key = "survival-game.discoveries.v1";

// Khi trình duyệt chặn lưu trữ, vẫn dùng chung sổ tay giữa các ván trong cùng trang.
export function loadDiscoveries() {
  let saved: unknown;
  try {
    saved = JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    saved = null;
  }
  const book = new Discoveries(saved);
  book.changed.subscribe(() => {
    try {
      localStorage.setItem(key, JSON.stringify(book.snapshot()));
    } catch {
      // Chế độ riêng tư hoặc bộ nhớ đầy.
    }
  });
  return book;
}
