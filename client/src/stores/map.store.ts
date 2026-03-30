import { createStore } from "zustand/vanilla";
import type { MapState, Coordinates } from "../types/map.types";

/**
 * Internal store using Zustand for efficient state management outside Svelte components.
 */
const vanillaStore = createStore<MapState>((set, get) => ({
  targetPosition: null,
  targetZoom: 14,
  currentPosition: { lat: 51.505, lng: -0.09 },
  currentZoom: 4,
  isMoving: false,

  /**
   * Action: moveTo - Updates the targeted map position and zoom level.
   * Prevents redundant state updates if values haven't changed.
   */
  moveTo: (coords: Coordinates, zoom: number = 14) => {
    const { targetPosition, targetZoom } = get();

    const isSamePosition =
      targetPosition?.lat === coords.lat && targetPosition?.lng === coords.lng;
    const isSameZoom = targetZoom === zoom;

    if (isSamePosition && isSameZoom) return;

    set({ targetPosition: coords, targetZoom: zoom, isMoving: true });
  },

  /**
   * Action: updatePosition - Updates the current real-time map position and zoom level.
   */
  updatePosition: (coords: Coordinates, zoom: number) => {
    const { currentPosition, currentZoom } = get();
    if (
      currentPosition.lat === coords.lat &&
      currentPosition.lng === coords.lng &&
      currentZoom === zoom
    )
      return;

    set({ currentPosition: coords, currentZoom: zoom });
  },

  /**
   * Action: clearTargetPosition - Resets target position to prevent infinite flyTo loops.
   */
  clearTargetPosition: () => {
    if (get().targetPosition) {
      set({ targetPosition: null });
    }
  },

  /**
   * Action: setIsMoving - Explicitly set the movement status (e.g. from Leaflet events).
   */
  setIsMoving: (isMoving: boolean) => {
    if (get().isMoving !== isMoving) {
      set({ isMoving });
    }
  },
}));

/**
 * Re-exporting action types to ensure correct typing.
 */
export type MapStoreActions = Pick<
  MapState,
  "moveTo" | "clearTargetPosition" | "setIsMoving" | "updatePosition"
>;

/**
 * Svelte-compatible Store Wrapper (Map Feature)
 *
 * Provides:
 * - subscribe: standard Svelte store integration ($mapStore)
 * - Actions: direct method calls for updating state
 * - getState: snapshot access for non-reactive logic
 */
export const mapStore = {
  subscribe: (fn: (value: MapState) => void) => {
    fn(vanillaStore.getState());
    return vanillaStore.subscribe(fn);
  },

  moveTo: (coords: Coordinates, zoom?: number) =>
    vanillaStore.getState().moveTo(coords, zoom),
  updatePosition: (coords: Coordinates, zoom: number) =>
    vanillaStore.getState().updatePosition(coords, zoom),
  clearTargetPosition: () => vanillaStore.getState().clearTargetPosition(),
  setIsMoving: (isMoving: boolean) =>
    vanillaStore.getState().setIsMoving(isMoving),

  getState: () => vanillaStore.getState(),
};
