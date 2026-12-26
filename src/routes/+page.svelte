<script>
  import App from '../App.svelte';
  let { data } = $props();
</script>

<App transmissions={data.transmissions} />
