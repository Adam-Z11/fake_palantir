export type PlanetFormat = 'png' | 'jpeg' | 'webp';

export interface PlanetTileOptions {
  mosaicName?: string;
  format?: PlanetFormat;
}

export interface PlanetMosaicMetadata {
  id: string;
  name: string;
  description: string;
  coordinate_system: string;
}
