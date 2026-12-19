<script lang="ts">
import * as SnowUI from '@snowui-design-system/components';
import { LocaleProvider, Image, Button, Frame, Input, Separator, Card, Badge, Tooltip } from '@snowui-design-system/components';
import { Frame as LegacyFrame } from '@snowui-design-system/components/compat';
import '@snowui-design-system/components/styles';
let clicks = $state(0);
let value = $state('SnowUI');
const sameFrame = LegacyFrame === Frame && Object.keys(SnowUI).filter((name) => /^Frame/.test(name)).join() === 'Frame';
</script>
<svelte:head><title>SnowUI Free Core validation</title></svelte:head>
<p data-testid="identity">{sameFrame ? 'identity-ok' : 'identity-failed'}</p>
<LocaleProvider locale="en-US">
  <Card>
    <Frame column>
      <Button onclick={() => clicks++}>Count {clicks}</Button>
      <Input aria-label="Name" bind:value />
      <span data-testid="bound">{value}</span>
      <Separator />
      <Badge value={clicks} />
      <Tooltip content="Tip"><span>Hover</span></Tooltip>
      <Image src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'/%3E" alt="default media" size={80} previewMode="none" />
    </Frame>
  </Card>
</LocaleProvider>
<LegacyFrame><span>Legacy snippet</span></LegacyFrame>
