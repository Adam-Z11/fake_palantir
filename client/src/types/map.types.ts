export interface Coordinates {
  lat: number;
  lng: number;
}

export interface MapState {
  targetPosition: Coordinates | null;
  targetZoom: number;
  currentPosition: Coordinates;
  currentZoom: number;
  isMoving: boolean;
  moveTo: (coords: Coordinates, zoom?: number) => void;
  updatePosition: (coords: Coordinates, zoom: number) => void;
  clearTargetPosition: () => void;
  setIsMoving: (isMoving: boolean) => void;
}

export interface MapPosition {
  lat: number;
  lng: number;
}

export interface MapState {
  targetPosition: MapPosition | null;
  targetZoom: number;
  isMoving: boolean;
}

export interface TileLayerOptions {
  maxZoom: number;
  maxNativeZoom: number;
  minZoom: number;
  attribution: string;
  keepBuffer: number;
  updateWhenZooming: boolean;
  updateWhenIdle: boolean;
  className: string;
  crossOrigin: string;
}
