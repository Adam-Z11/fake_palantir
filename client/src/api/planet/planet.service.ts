import type { PlanetTileOptions, PlanetMosaicMetadata } from './planet.types';

/**
 * Service for interacting with Planet Labs Basemaps API.
 * Follows SOLID and DRY principles.
 */
export class PlanetApiService {
  private static readonly BASE_TILE_URL = 'https://tiles.planet.com/basemaps/v1/planet-tiles';
  private static readonly BASE_API_URL = 'https://api.planet.com/basemaps/v1';
  private static readonly DEFAULT_MOSAIC = 'global_monthly_2020_01_mosaic';
  private static readonly DEFAULT_FORMAT = 'png';

  /**
   * Generates a XYZ tile URL for Planet Basemaps.
   * Uses VITE_PLANET_API from environment variables.
   * 
   * @param options - Mosaic configuration (mosaicName, format)
   * @returns URL string with Leaflet tokens {z}, {x}, {y} or empty string if API key is missing
   */
  public static getTileUrl(options: PlanetTileOptions = {}): string {
    const apiKey = import.meta.env.VITE_PLANET_API;
    
    if (!apiKey) {
      console.warn('[PlanetAPI] VITE_PLANET_API missing. Map tiles will fail to load.');
      return '';
    }

    const { 
      mosaicName = this.DEFAULT_MOSAIC, 
      format = this.DEFAULT_FORMAT 
    } = options;
    
    // Format required by Planet: /v1/planet-tiles/{mosaic}/gmap/{z}/{x}/{y}.png?api_key=...
    return `${this.BASE_TILE_URL}/${mosaicName}/gmap/{z}/{x}/{y}.${format}?api_key=${apiKey}`;
  }

  /**
   * Fetches available mosaics from Planet Basemaps API.
   * Intended for use with @tanstack/svelte-query.
   * 
   * @throws Error if API key is missing or request fails
   * @returns List of mosaic metadata
   */
  public static async fetchMosaics(): Promise<PlanetMosaicMetadata[]> {
    const apiKey = import.meta.env.VITE_PLANET_API;
    
    if (!apiKey) {
      throw new Error('[PlanetAPI] API Key is not configured in .env');
    }

    try {
      const response = await fetch(`${this.BASE_API_URL}/mosaics?api_key=${apiKey}`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message = errorData.message || response.statusText;
        throw new Error(`[PlanetAPI] Fetch failed (${response.status}): ${message}`);
      }

      const data = await response.json();
      return (data.mosaics as PlanetMosaicMetadata[]) || [];
    } catch (error) {
      console.error('[PlanetAPI] Fetch error:', error);
      throw error;
    }
  }
}
