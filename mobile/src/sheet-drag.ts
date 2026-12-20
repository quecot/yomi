// Use the same grabber gesture on the public sign-in sheet and the player.
export function sheetDrag(
  sheet: HTMLDialogElement,
  handle: HTMLElement,
  dismiss: () => void,
  busy: () => boolean = () => false,
) {
  let y: number | undefined,
    dy = 0;
  handle.onpointerdown = (e) => {
    if ((e.target as Element).closest("button") || busy()) return;
    y = e.clientY;
    dy = 0;
    handle.setPointerCapture?.(e.pointerId);
  };
  handle.onpointermove = (e) => {
    if (y === undefined) return;
    dy = Math.max(0, e.clientY - y);
    sheet.style.transform = "translateY(" + dy + "px)";
  };
  handle.onpointerup = handle.onpointercancel = (e) => {
    if (y === undefined) return;
    sheet.style.transform = "";
    y = undefined;
    if (e.type === "pointerup" && dy > 85) dismiss();
  };
}
