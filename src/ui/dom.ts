export function element(id: string) {
  const node = document.getElementById(id);
  if (!node) throw new Error("Thiếu phần tử #" + id);
  return node;
}

export function button(id: string) {
  const node = element(id);
  if (!(node instanceof HTMLButtonElement)) throw new Error("#" + id + " phải là nút.");
  return node;
}

export function clickedButton(event: Event) {
  return event.target instanceof Element ? event.target.closest("button") : null;
}

export function dialog(id: string) {
  const node = element(id);
  if (!(node instanceof HTMLDialogElement)) throw new Error("#" + id + " phải là hộp thoại.");
  return node;
}
