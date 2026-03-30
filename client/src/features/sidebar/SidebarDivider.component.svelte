<script lang="ts">
  export let side: 'left' | 'right';
  export let theme: 'primary' | 'secondary' = 'primary';
  export let type: 'header' | 'footer' = 'header';

  $: gradientClass = side === 'left' ? 'bg-gradient-to-r' : 'bg-gradient-to-l';
  $: themeVar = theme === 'primary' ? 'var(--color-hud-primary)' : 'var(--color-hud-secondary)';
  $: glowVar = theme === 'primary' ? 'var(--color-hud-primary-glow)' : 'rgba(239, 68, 68, 0.3)';
  
  $: colorWithOpacity = `color-mix(in srgb, ${themeVar}, transparent 60%)`;
</script>

<div 
  class="flex items-center gap-2 w-full justify-center"
  class:mb-6={type === 'header'}
  class:mt-6={type === 'footer'}
  class:flex-row-reverse={side === 'right'}
>
  <!-- Fading line -->
  <div 
    class="h-[1px] flex-1 {gradientClass} from-transparent" 
    style="--tw-gradient-to: {colorWithOpacity}"
  ></div>
  
  <!-- Content marker -->
  {#if type === 'header'}
    <div class="w-1.5 h-1.5 border rotate-45" style="border-color: {colorWithOpacity}"></div>
  {:else}
    <div class="w-1.5 h-1.5" style="background-color: {colorWithOpacity}"></div>
  {/if}

  <!-- Solid short line with glow -->
  <div 
    class="h-[1px] w-12 transition-all duration-500" 
    style="background-color: {colorWithOpacity}; box-shadow: 0 0 8px {glowVar}"
  ></div>
</div>
