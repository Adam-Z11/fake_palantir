<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import type { Map as LeafletMap } from 'leaflet';
  import { detectionsStore } from '../../stores/detections.store';
  import type { Detection } from '../../types/detections.types';
  import { DETECTION_LABEL_CONFIG } from '../../types/sidebar.types';
  import { browser } from '$app/environment';

  // @ts-ignore
  export let map: LeafletMap | null = null;

  let detections: Detection[] = [];
  let projectedDetections: Array<{
    id: string;
    class: string;
    confidence: number;
    x: number;
    y: number;
    w: number;
    h: number;
  }> = [];

  const updateProjections = () => {
    if (!map || !browser) return;

    projectedDetections = detections.map((det) => {
      if (!det.bbox.geo) {
        return {
          id: det.id,
          class: det.class,
          confidence: det.confidence,
          x: det.bbox.x,
          y: det.bbox.y,
          w: det.bbox.width,
          h: det.bbox.height
        };
      }

      const tl = map!.latLngToContainerPoint(det.bbox.geo.tl);
      const br = map!.latLngToContainerPoint(det.bbox.geo.br);

      return {
        id: det.id,
        class: det.class,
        confidence: det.confidence,
        x: tl.x,
        y: tl.y,
        w: br.x - tl.x,
        h: br.y - tl.y
      };
    });
  };

  const unsubscribe = detectionsStore.subscribe((state) => {
    detections = Array.from(state.detections.values());
    updateProjections();
  });

  $: if (map) {
    map.on('move zoom viewreset resize', updateProjections);
  }

  onMount(() => {
    updateProjections();
  });

  onDestroy(() => {
    unsubscribe();
    if (map) {
      map.off('move zoom viewreset resize', updateProjections);
    }
  });
</script>

<div class="absolute inset-0 pointer-events-none z-[100] overflow-hidden">
  {#each projectedDetections as det (det.id)}
    <div 
      class="absolute" 
      style="
        left: {det.x}px; 
        top: {det.y}px; 
        width: {det.w}px; 
        height: {det.h}px;
      "
    >
      <!-- Label -->
      <span class="absolute top-[-22px] left-0 bg-hud-primary/80 backdrop-blur-sm text-black text-[0.6rem] font-bold py-1 px-2 whitespace-nowrap [clip-path:polygon(0_0,92%_0,100%_100%,0_100%)] z-[110]">
        {(DETECTION_LABEL_CONFIG as any)[det.class]?.label || det.class} | {Math.round(det.confidence * 100)}%
      </span>

      <!-- Box -->
      <div class="absolute inset-0 border border-hud-primary bg-hud-primary/10">
        <!-- Corner Brackets -->
        <div class="absolute inset-[-4px] [background:linear-gradient(to_right,var(--color-hud-primary)_2px,transparent_2px)_0_0,linear-gradient(to_right,var(--color-hud-primary)_2px,transparent_2px)_0_100%,linear-gradient(to_left,var(--color-hud-primary)_2px,transparent_2px)_100%_0,linear-gradient(to_left,var(--color-hud-primary)_2px,transparent_2px)_100%_100%,linear-gradient(to_bottom,var(--color-hud-primary)_2px,transparent_2px)_0_0,linear-gradient(to_bottom,var(--color-hud-primary)_2px,transparent_2px)_100%_0,linear-gradient(to_top,var(--color-hud-primary)_2px,transparent_2px)_0_100%,linear-gradient(to_top,var(--color-hud-primary)_2px,transparent_2px)_100%_100%] bg-no-repeat [background-size:8px_8px]"></div>
      </div>
    </div>
  {/each}
</div>
