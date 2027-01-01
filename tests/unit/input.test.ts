import { afterEach, expect, test, vi } from "vitest";
import { bindKeyboard } from "../../src/core/InputManager";

afterEach(() => {
  vi.unstubAllGlobals();
});

function keyboard() {
  const target = new EventTarget();
  vi.stubGlobal("window", target);
  let guide = false;
  let bag = false;
  let building = false;
  let menu = false;
  const escape = vi.fn(() => {
    menu = !menu;
  });
  const journey = vi.fn(() => {
    guide = true;
  });
  const onSelectBuild = vi.fn();
  const toggleGuide = vi.fn(() => {
    guide = !guide;
  });
  const toggleBag = vi.fn(() => {
    bag = !bag;
  });
  const action = vi.fn();
  const movement = bindKeyboard({
    isBuilding: () => building,
    onToggleBuild: () => {
      building = !building;
    },
    onSelectBuild,
    isPaused: () => guide || bag || menu,
    isMenuOpen: () => menu,
    onEscape: escape,
    onJourney: journey,
    isGuideOpen: () => guide,
    onToggleGuide: toggleGuide,
    onToggleBag: toggleBag,
    onInteract: action,
    onEat: action,
    onRestart: action,
    onToggleMap: action,
    onSelect: action,
    onUse: action,
    onAttack: action,
    onDodge: action,
  });
  function press(key: string, repeat = false) {
    const event = new Event("keydown", { cancelable: true });
    target.dispatchEvent(Object.assign(event, { key, repeat }));
    return event.defaultPrevented;
  }
  return { press, movement, action, toggleBag, toggleGuide, onSelectBuild, escape, journey };
}

test("Mở sổ xóa hướng chạy, phím đọc sổ không điều khiển nhân vật", () => {
  const { press, movement, action, toggleBag } = keyboard();
  press("w");
  press("Shift");
  expect(movement()).toEqual({ x: 0, y: -1, sprint: true });
  press("H");
  expect(press("ArrowDown")).toBe(false);
  for (const key of ["1", "i", "c", "r", "k", "j", "e", "q", "f", "m"]) press(key);
  expect(action).not.toHaveBeenCalled();
  expect(toggleBag).not.toHaveBeenCalled();
  press("Escape");
  expect(movement()).toEqual({ x: 0, y: 0, sprint: false });
  press("3");
  expect(action).toHaveBeenCalledWith(2);
});

test("Giữ H không lặp thao tác mở đóng, Esc đóng đúng sổ", () => {
  const { press, toggleGuide, toggleBag } = keyboard();
  press("h");
  press("h", true);
  expect(toggleGuide).toHaveBeenCalledTimes(1);
  press("Escape");
  expect(toggleGuide).toHaveBeenCalledTimes(2);
  expect(toggleBag).not.toHaveBeenCalled();
  press("h");
  press("h");
  expect(toggleGuide).toHaveBeenCalledTimes(4);
});

test("Khi chế tạo vẫn dùng được phím số và Esc, H không mở chồng sổ", () => {
  const { press, toggleGuide, toggleBag, action } = keyboard();
  press("c");
  expect(toggleBag).toHaveBeenCalledWith(true);
  press("h");
  press("1");
  expect(action).toHaveBeenCalledWith(0);
  press("Escape");
  expect(toggleBag).toHaveBeenCalledTimes(2);
  expect(toggleGuide).not.toHaveBeenCalled();
});

test("Xây dựng dùng riêng phím số và X, Esc đóng sổ trước khi thoát xây", () => {
  const { press, action, onSelectBuild } = keyboard();
  press("B");
  press("3");
  press("x");
  press("j");
  press("h");
  press("1");
  press("Escape");
  press("4");
  expect(onSelectBuild.mock.calls).toEqual([[2], [-1], [3]]);
  expect(action).not.toHaveBeenCalled();
  press("Escape");
  press("1");
  expect(action).toHaveBeenCalledWith(0);
});

test("Esc chỉ mở menu ngoài bảng đang dùng, các phím hành động bị chặn khi tạm dừng", () => {
  const { press, action, movement, toggleGuide, toggleBag, escape, journey } = keyboard();
  press("d");
  press("Escape");
  expect(movement()).toEqual({ x: 0, y: 0, sprint: false });
  for (const key of ["n", "i", "h", "e", "r", "k", "b", "1", "m", "w"]) press(key);
  expect(action).not.toHaveBeenCalled();
  expect(toggleGuide).not.toHaveBeenCalled();
  expect(toggleBag).not.toHaveBeenCalled();
  expect(journey).not.toHaveBeenCalled();
  press("Escape", true);
  expect(escape).toHaveBeenCalledTimes(1);
  press("Escape");
  press("n");
  press("Escape");
  expect(journey).toHaveBeenCalledTimes(1);
  expect(toggleGuide).toHaveBeenCalledTimes(1);
  press("b");
  press("Escape");
  expect(escape).toHaveBeenCalledTimes(2);
  press("m");
  expect(action).toHaveBeenCalledOnce();
});
