import { DetectionClass } from "./detections.types";

export interface SidebarCounts extends Record<DetectionClass, number> {}

export interface QuickNavLocation {
  id: string;
  label: string;
  lat: number;
  lng: number;
  zoom: number;
}

export interface DetectionLabelConfig {
  label: string;
}

export const DETECTION_LABEL_CONFIG: Record<
  DetectionClass,
  DetectionLabelConfig
> = {
  [DetectionClass.PLANE]: { label: "Airplanes" },
  [DetectionClass.SHIP]: { label: "Ships" },
  [DetectionClass.STORAGE_TANK]: { label: "Storage Tanks" },
  [DetectionClass.BASEBALL_DIAMOND]: { label: "Baseball Diamonds" },
  [DetectionClass.TENNIS_COURT]: { label: "Tennis Courts" },
  [DetectionClass.BASKETBALL_COURT]: { label: "Basketball Courts" },
  [DetectionClass.GROUND_TRACK_FIELD]: { label: "Ground Track Fields" },
  [DetectionClass.HARBOR]: { label: "Harbors" },
  [DetectionClass.BRIDGE]: { label: "Bridges" },
  [DetectionClass.LARGE_VEHICLE]: { label: "Large Vehicles" },
  [DetectionClass.SMALL_VEHICLE]: { label: "Small Vehicles" },
  [DetectionClass.HELICOPTER]: { label: "Helicopters" },
  [DetectionClass.ROUNDABOUT]: { label: "Roundabouts" },
  [DetectionClass.SOCCER_BALL_FIELD]: { label: "Soccer Fields" },
  [DetectionClass.SWIMMING_POOL]: { label: "Swimming Pools" },
};

export const QUICK_NAV_LOCATIONS: QuickNavLocation[] = [
  {
    id: "chopin-airport",
    label: "Chopin Airport",
    lat: 52.169776,
    lng: 20.973024,
    zoom: 15,
  },
  {
    id: "gdansk-port",
    label: "Gdańsk Port",
    lat: 54.38,
    lng: 18.66,
    zoom: 14,
  },
];

