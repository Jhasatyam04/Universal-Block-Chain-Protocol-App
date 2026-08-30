

const EXPLORER_HOSTS: Record<string, { chain: string; supportedTypes: string[] }> = {
  "solscan.io": { chain: "sol", supportedTypes: ["tx", "address", "account", "token", "block"] },
  "www.solscan.io": { chain: "sol", supportedTypes: ["tx", "address", "account", "token", "block"] },
  "etherscan.io": { chain: "eth", supportedTypes: ["tx", "address", "token"] },
  "www.etherscan.io": { chain: "eth", supportedTypes: ["tx", "address", "token"] },
  "bscscan.com": { chain: "bnb", supportedTypes: ["tx", "address", "token"] },
  "www.bscscan.com": { chain: "bnb", supportedTypes: ["tx", "address", "token"] },
  "polygonscan.com": { chain: "matic", supportedTypes: ["tx", "address"] },
  "www.polygonscan.com": { chain: "matic", supportedTypes: ["tx", "address"] },
  "mempool.space": { chain: "btc", supportedTypes: ["tx", "address"] },
  "www.mempool.space": { chain: "btc", supportedTypes: ["tx", "address"] },
};

export function explorerUrlToUbp(raw: string): string {
  
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new Error("Invalid URL");
  }

  
  const explorerInfo = EXPLORER_HOSTS[url.hostname];
  if (!explorerInfo) {
    throw new Error(`Unsupported explorer host: ${url.hostname}`);
  }

  
  const segments = url.pathname.split("/").filter(Boolean);

  
  if (segments.length < 2) {
    throw new Error("Unexpected explorer URL path format");
  }

  const [type, ...valueParts] = segments;
  const value = valueParts.join("/");

  
  if (!explorerInfo.supportedTypes.includes(type)) {
    throw new Error(`Unsupported explorer path type '${type}' for ${url.hostname}`);
  }

  
  if (!value) {
    throw new Error("Value cannot be empty");
  }

  
  
  const ubpType = type === "account" ? "address" : type;

  
  return `ubp:${explorerInfo.chain}/${ubpType}/${value}`;
}

