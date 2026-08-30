

import { ParsedUbp } from "./ubpParser";
import { UBP_REGISTRY } from "./ubpRegistry";

export function resolveToExplorerUrl(parsed: ParsedUbp): string | null {
  
  const chainRegistry = UBP_REGISTRY[parsed.chain as keyof typeof UBP_REGISTRY];
  if (!chainRegistry) {
    return null;
  }

  
  const urlTemplate = chainRegistry[parsed.type as keyof typeof chainRegistry];
  if (!urlTemplate) {
    return null;
  }

  
  const encodedValue = encodeURIComponent(parsed.value);
  const resolvedUrl = urlTemplate.replace("{value}", encodedValue);

  
  return resolvedUrl;
}

