export function playbackCommand(
  action: string,
  position: number,
  duration: number,
) {
  switch (action) {
    case "seek":
      if (!Number.isFinite(position) || position < 0 || position >= duration)
        return null;
      return {
        path: "seek?position_ms=" + Math.floor(position),
        method: "PUT",
      };
    case "next":
    case "previous":
      return { path: action, method: "POST" };
    case "play":
    case "pause":
      return { path: action, method: "PUT" };
    default:
      return null;
  }
}
