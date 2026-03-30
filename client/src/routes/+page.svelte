<script lang="ts">
  import HudComponent from '../components/hud/Hud.component.svelte';
</script>

<svelte:head>
  <title>Fake Palantir</title>
  <meta name="description" content="Advanced military object recognition using ONNX and Aerial Imagery" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="" />
</svelte:head>

<div id="app-container" class="w-screen h-screen overflow-hidden bg-bg-app">
  <HudComponent />
</div>
