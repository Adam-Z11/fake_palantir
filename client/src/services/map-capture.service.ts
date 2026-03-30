/**
 * Military Object Recognition - Map Capture Service
 * Purpose: Efficiently captures visible map tiles into an ImageBitmap for processing.
 */
export class MapCaptureService {
  /**
   * Captures the visible Leaflet tiles into an ImageBitmap.
   * This is handled on the main thread as it needs DOM access.
   */
  public static async capture(
    container: HTMLElement,
    rect: DOMRect,
  ): Promise<ImageBitmap | null> {
    const canvas = document.createElement("canvas");
    canvas.width = rect.width;
    canvas.height = rect.height;

    const ctx = canvas.getContext("2d", {
      alpha: false,
      willReadFrequently: true,
    });

    if (!ctx) return null;

    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const tiles = Array.from(
      container.querySelectorAll<HTMLImageElement>("img.leaflet-tile"),
    );

    for (const tile of tiles) {
      if (
        !tile.complete ||
        tile.naturalWidth === 0 ||
        tile.style.display === "none"
      )
        continue;

      const opacity = parseFloat(getComputedStyle(tile).opacity);
      if (opacity < 0.1) continue;

      const tRect = tile.getBoundingClientRect();
      const dx = tRect.left - rect.left;
      const dy = tRect.top - rect.top;

      ctx.drawImage(tile, dx, dy, tRect.width, tRect.height);
    }

    return await createImageBitmap(canvas);
  }
}
