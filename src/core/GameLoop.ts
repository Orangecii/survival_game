export function startGameLoop(tick: (seconds: number) => void) {
  let last = performance.now();
  function frame(now: number) {
    // Hạn chế bước di chuyển khi trình duyệt vừa hoạt động lại sau một tab nền.
    const seconds = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    tick(seconds);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
