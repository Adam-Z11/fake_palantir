<script lang="ts">
  import MapComponent from '../map/Map.component.svelte';
  import SidebarComponent from '../../features/sidebar/Sidebar.component.svelte';
  import { mapStore } from '../../stores/map.store';
  import { detectionsStore } from '../../stores/detections.store';

  $: isAnalyzing = $detectionsStore.isAnalyzing;
</script>

<svelte:head>
  <!-- Technical font defining the HUD military aesthetic -->
  <link href="https://fonts.googleapis.com/css2?family=Share+Tech+Mono&display=swap" rel="stylesheet">
</svelte:head>

<div 
  class="flex w-screen h-screen bg-transparent text-hud-text font-['Share_Tech_Mono'] relative z-[1] overflow-hidden"
>
  <!-- Map as background for the entire interface -->
  <div class="fixed inset-0 z-0 scale-[1.02]">
    <MapComponent />
  </div>

  <!-- Shared HUD surface - background for the entire interface (sidebars + center) -->
  <div 
    class="absolute inset-0 z-0 bg-hud-bg/75 backdrop-blur-xl overflow-hidden pointer-events-none"
    style="
      --sb: 260px; 
      clip-path: polygon(
        0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 
        calc(var(--sb) + 20px) 60px, 
        calc(var(--sb) + 20px) calc(100% - 60px), 
        calc(var(--sb) + 60px) calc(100% - 20px), 
        calc(100% - var(--sb) - 60px) calc(100% - 20px), 
        calc(100% - var(--sb) - 20px) calc(100% - 60px), 
        calc(100% - var(--sb) - 20px) 60px, 
        calc(100% - var(--sb) - 60px) 20px, 
        calc(var(--sb) + 60px) 20px, 
        calc(var(--sb) + 20px) 60px
      )
    "
  >
    <div class="absolute inset-0 opacity-20 tactical-ridge-texture"></div>
  </div>

  <aside class="w-[260px] flex-none relative z-10 px-2">
    <SidebarComponent side="left" />
  </aside>
 
  <main class="flex-grow h-full relative z-10 pointer-events-none flex items-center justify-center">
    <div 
      class="w-full h-full p-0 py-16"
    >
      <!-- Frame layer with bevelled corners -->
      <div class="w-full h-full border-2 border-hud-primary/40 [clip-path:polygon(0_30px,30px_0,calc(100%-30px)_0,100%_30px,100%_calc(100%-30px),calc(100%-30px)_100%,30px_100%,0_calc(100%-30px))] relative">
        <div class="w-full h-full bg-transparent overflow-hidden">
          
          <!-- Decorative parameter readouts - now symmetrical -->
          <div class="absolute text-[0.7rem] tracking-[3px] text-hud-primary z-[10] pointer-events-none opacity-60 top-8 left-12 flex flex-col gap-1">

            <span>SYS.STATUS: {$mapStore.isMoving ? 'ACQUIRING...' : 'LOCKED'}</span>
            <span>OS: AERIAL_OS v.{$mapStore.currentZoom}.0</span>
          </div>
          <div class="absolute text-[0.7rem] tracking-[3px] text-hud-primary z-[10] pointer-events-none opacity-60 top-8 right-12 flex flex-col items-end gap-1">
            <span>COORD: {$mapStore.currentPosition.lat.toFixed(4)}°N {$mapStore.currentPosition.lng.toFixed(4)}°E</span>
            <span>ALT: {Math.round((22 - $mapStore.currentZoom) * 450).toLocaleString()}M MSL</span>
          </div>

          <!-- Loading Indicator Circle - Bottom Right - High Visibility -->
          {#if isAnalyzing}
            <div class="absolute bottom-12 right-12 flex items-center gap-4 bg-hud-primary text-black font-black py-4 px-8 z-[20] [clip-path:polygon(0_0,100%_0,100%_calc(100%-12px),calc(100%-12px)_100%,0_100%)]">
              <div class="flex flex-col">
                <span class="text-[0.6rem] tracking-[1px] opacity-70">SYSTEM_PROCESSING</span>
                <span class="text-[0.8rem] tracking-[4px] uppercase">RECOGNITION PHASE</span>
              </div>
              <div class="w-8 h-8 border-[5px] border-black/20 border-t-black rounded-full animate-spin"></div>
            </div>
          {/if}
        </div>
      </div>
    </div>
  </main>
  
  <aside class="w-[260px] flex-none relative z-10 px-2">
    <SidebarComponent side="right" />
  </aside>
</div>
