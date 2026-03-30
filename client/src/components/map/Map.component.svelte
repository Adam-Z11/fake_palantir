<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { browser } from '$app/environment';
  import type { Map as LeafletMap, TileLayer, TileLayerOptions } from 'leaflet';
  import BBoxRenderer from './BBoxRenderer.component.svelte';
  import { PlanetApiService } from '../../api/planet/planet.service';
  import { mapStore } from '../../stores/map.store';
  import { MapAnalyzerService } from '../../services/map-analyzer.service';
  import { engine } from '../../services/onnx';

  let mapElement: HTMLElement;
  let mapInstance: LeafletMap | null = null;
  let storeUnsubscribe: (() => void) | null = null;

  const TILE_CONFIG = {
    PLANET_URL: PlanetApiService.getTileUrl(),
    FALLBACK_URL: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    OPTIONS: {
      maxZoom: 19,
      maxNativeZoom: 19,
      minZoom: 2,
      attribution: '© Planet Labs | Esri',
      keepBuffer: 2,
      updateWhenZooming: false,
      updateWhenIdle: true,
      className: 'smooth-tiles',
      crossOrigin: 'anonymous' as any
    } as TileLayerOptions
  };

  onMount(() => {
    if (!browser) return;
    initialize();
  });

  onDestroy(() => {
    storeUnsubscribe?.();
    cleanupMap();
  });

  const initialize = async () => {
    const L = await import('leaflet');
    
    setupMap(L);
    setupLayers(L);
    setupStoreSubscription();
    setupEvents();
    
    engine.initialize();
  };

  const setupMap = (L: typeof import('leaflet')) => {
    mapInstance = L.map(mapElement, {
      zoomControl: false,
      attributionControl: false,
      bounceAtZoomLimits: false,
      maxBoundsViscosity: 1.0,
      preferCanvas: true
    }).setView([51.505, -0.09], 4);
  };

  const setupLayers = (L: typeof import('leaflet')) => {
    if (!mapInstance) return;

    const tileLayer = L.tileLayer(TILE_CONFIG.PLANET_URL, TILE_CONFIG.OPTIONS);
    tileLayer.addTo(mapInstance);

    let isUsingFallback = false;
    tileLayer.on('tileerror', () => {
      if (isUsingFallback) return;
      
      console.warn('[Map] Planet API tile error. Switching to Esri fallback.');
      isUsingFallback = true;
      tileLayer.setUrl(TILE_CONFIG.FALLBACK_URL);
    });
  };

  const setupStoreSubscription = () => {
    storeUnsubscribe = mapStore.subscribe((state) => {
      if (!state.targetPosition || !mapInstance) return;

      const { lat, lng } = state.targetPosition;
      
      mapStore.clearTargetPosition();
      mapInstance.setView([lat, lng], state.targetZoom);
    });
  };

  const setupEvents = () => {
    if (!mapInstance) return;

    mapInstance.on('movestart', () => mapStore.setIsMoving(true));
    
    mapInstance.on('move', () => {
      if (!mapInstance || !mapElement) return;
      const center = mapInstance.getCenter();
      mapStore.updatePosition({ lat: center.lat, lng: center.lng }, mapInstance.getZoom());
      MapAnalyzerService.analyzeViewport(mapInstance, mapElement);
    });

    mapInstance.on('moveend', () => {
      mapStore.setIsMoving(false);
      if (!mapInstance || !mapElement) return;
      const center = mapInstance.getCenter();
      mapStore.updatePosition({ lat: center.lat, lng: center.lng }, mapInstance.getZoom());
      MapAnalyzerService.analyzeViewport(mapInstance, mapElement);
    });
  };

  const cleanupMap = () => {
    if (!mapInstance) return;
    mapInstance.off();
    mapInstance.remove();
    mapInstance = null;
  };
</script>

<div 
  class="relative w-full h-full bg-transparent overflow-hidden"
  role="application"
>
  <div class="w-full h-full absolute inset-0 z-[1]" bind:this={mapElement}></div>
  
  <!-- Tactical Vignette Overlay -->
  <div class="vignette-overlay z-[5] pointer-events-none"></div>

  <BBoxRenderer map={mapInstance} />
</div>

<style>
  .vignette-overlay {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(
      circle, 
      rgba(0, 0, 0, 0) 40%, 
      rgba(0, 0, 0, 0.45) 85%, 
      rgba(0, 0, 0, 0.7) 100%
    );
    mix-blend-mode: multiply;
  }

  /* Optional scanline pattern for tactical feel */
  .vignette-overlay::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
      rgba(18, 16, 16, 0) 50%, 
      rgba(0, 0, 0, 0.08) 50%
    ), linear-gradient(
      90deg, 
      rgba(255, 0, 0, 0.02), 
      rgba(0, 255, 0, 0.01), 
      rgba(0, 0, 255, 0.02)
    );
    background-size: 100% 3px, 3px 100%;
    pointer-events: none;
    opacity: 0.15;
  }
</style>

