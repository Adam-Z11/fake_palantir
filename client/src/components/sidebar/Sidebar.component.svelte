<script lang="ts">
  import { onDestroy } from 'svelte';
  import { detectionsStore } from '../../stores/detections.store';
  import type { DetectionClass } from '../../types/detections.types';
  import { QUICK_NAV_LOCATIONS, DETECTION_LABEL_CONFIG } from '../../types/sidebar.types';
  import { mapStore } from '../../stores/map.store';
  
  export let side: 'left' | 'right' = 'right';

  let counts: Partial<Record<DetectionClass, number>> = {};

  const unsubscribe = detectionsStore.subscribe((state) => {
    counts = state.getDetectionCounts();
  });

  onDestroy(unsubscribe);

  function handleMoveTo(lat: number, lng: number, zoom: number): void {
    mapStore.moveTo({ lat, lng }, zoom);
  }

  $: maxCount = Math.max(...Object.values(counts) as number[], 1);
</script>

<aside 
  class="w-[260px] h-full relative z-[1000] pointer-events-auto font-['Outfit'] flex flex-col transition-all"
  class:left-0={side === 'left'}
  class:right-0={side === 'right'}
  class:items-start={side === 'left'}
  class:items-end={side === 'right'}
>
  <!-- Background Layer removed to maintain continuity with HUD -->

  <!-- Content Wrapper -->
  <div class="relative z-10 flex flex-col h-full w-full px-6 py-8">
        {#if side === 'left'}
      <!-- Header Divider -->
      <div class="flex items-center gap-2 mb-6 -mx-6 w-[calc(100%+3rem)]">
        <div class="h-[1px] flex-1 bg-gradient-to-r from-transparent to-hud-primary/40"></div>
        <div class="w-2 h-2 border border-hud-primary/40 rotate-45"></div>
        <div class="h-[1px] w-12 bg-hud-primary/40 shadow-[0_0_8px_var(--color-hud-primary-glow)]"></div>
      </div>

      <div class="flex-1 overflow-y-auto custom-scrollbar pr-4">
        <ul class="flex flex-col gap-2 m-0 p-0 list-none">
          {#each Object.entries(DETECTION_LABEL_CONFIG) as [key, config] (key)}
            {@const count = counts[key as DetectionClass] ?? 0}
            {@const percentage = (count / maxCount) * 100}
            
            <li class="detection-item group">
              <div class="relative flex flex-col gap-2 p-3 transition-all hover:translate-x-1">
                <div class="flex justify-between items-center z-10">
                  <span class="text-[0.7rem] font-black text-hud-text/60 tracking-[0.15em] uppercase group-hover:text-hud-primary transition-colors">
                    {config.label}
                  </span>
                  <span class="font-['Share_Tech_Mono'] text-[1rem] font-bold text-hud-primary group-hover:drop-shadow-[0_0_10px_var(--color-hud-primary-glow)]">
                    {count.toString().padStart(3, '0')}
                  </span>
                </div>
                
                <div class="h-[2px] w-full bg-white/5 relative overflow-hidden">
                  <div 
                    class="absolute inset-y-0 left-0 bg-hud-primary transition-all duration-1000 ease-out"
                    style="width: {percentage}%"
                  >
                    <div class="absolute inset-0 hazard-stripes opacity-30"></div>
                  </div>
                </div>
              </div>
            </li>
          {/each}
        </ul>
      </div>

      <!-- Footer Divider -->
      <div class="flex items-center gap-2 mt-6 -mx-6 w-[calc(100%+3rem)]">
        <div class="h-[1px] flex-1 bg-gradient-to-r from-transparent to-hud-primary/40"></div>
        <div class="w-1.5 h-1.5 bg-hud-primary/40"></div>
        <div class="h-[1px] w-12 bg-hud-primary/40"></div>
      </div>

    {:else}
      <!-- Header Divider -->
      <div class="flex items-center gap-2 mb-6 -mx-6 w-[calc(100%+3rem)]">
        <div class="h-[1px] w-12 bg-hud-secondary/40 shadow-[0_0_8px_rgba(239,68,68,0.3)]"></div>
        <div class="w-2 h-2 border border-hud-secondary/40 rotate-45"></div>
        <div class="h-[1px] flex-1 bg-gradient-to-l from-transparent to-hud-secondary/40"></div>
      </div>

      <div class="flex-1 overflow-y-auto custom-scrollbar pr-4">
        <div class="grid grid-cols-1 gap-5">
          {#each QUICK_NAV_LOCATIONS as location (location.id)}
            <button 
              class="nav-button group relative w-full" 
              class:text-right={side === 'right'}
              on:click={() => handleMoveTo(location.lat, location.lng, location.zoom)}
            >
              <div class="relative z-10 flex flex-col gap-4" class:items-end={side === 'right'}>
                <div class="flex justify-between items-center w-full" class:flex-row-reverse={side === 'right'}>
                  <span class="text-[1rem] font-black text-white group-hover:text-hud-secondary transition-colors uppercase tracking-tight italic">
                    {location.label}
                  </span>
                </div>
                
                <div class="grid grid-cols-2 gap-4 border-t border-white/10 pt-3 mt-1 w-full" class:text-right={side === 'right'}>
                  <div class="flex flex-col">
                    <span class="text-[0.45rem] text-hud-secondary/40 font-black uppercase tracking-widest mb-1">LT_CRD</span>
                    <span class="font-['Share_Tech_Mono'] text-[0.75rem] text-hud-text/90">{location.lat.toFixed(6)}</span>
                  </div>
                  <div class="flex flex-col">
                    <span class="text-[0.45rem] text-hud-secondary/40 font-black uppercase tracking-widest mb-1">LN_CRD</span>
                    <span class="font-['Share_Tech_Mono'] text-[0.75rem] text-hud-text/90">{location.lng.toFixed(6)}</span>
                  </div>
                </div>
              </div>
            </button>
          {/each}
        </div>
      </div>

      <!-- Footer Divider -->
      <div class="flex items-center gap-2 mt-6 -mx-6 w-[calc(100%+3rem)]">
        <div class="h-[1px] flex-1 bg-gradient-to-l from-transparent to-hud-secondary/40"></div>
        <div class="w-1.5 h-1.5 bg-hud-secondary/40"></div>
        <div class="h-[1px] w-12 bg-hud-secondary/40"></div>
      </div>
    {/if}


  </div>
</aside>

<style>


  .detection-item {
    transition: all 0.2s ease;
  }

  .nav-button {
    background: transparent;
    border: none;
    cursor: pointer;
    text-align: left;
    transition: all 0.3s cubic-bezier(0.19, 1, 0.22, 1);
    width: 100%;
    padding: 0;
  }

  .nav-button:hover {
    transform: translateY(-2px);
  }

  /* Custom scrollbar */
  .custom-scrollbar {
    scrollbar-width: thin;
    scrollbar-color: var(--color-hud-primary) transparent;
  }

  .custom-scrollbar::-webkit-scrollbar {
    width: 2px;
  }

  .custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
  }

  .custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: var(--color-hud-primary);
    opacity: 0.2;
  }

</style>

