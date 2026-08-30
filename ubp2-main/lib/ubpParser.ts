

export type ParsedUbp = {
  chain: string;
  type: string;
  value: string;
  query?: string; 
};

export function parseUbp(raw: string): ParsedUbp {
  
  const trimmed = raw.trim();

  
  if (!trimmed.startsWith("ubp:")) {
    throw new Error("UBP must start with 'ubp:'");
  }

  
  const [mainPart, queryString] = trimmed.split("?", 2);

  
  const withoutPrefix = mainPart.slice(4); 

  
  const parts = withoutPrefix.split("/").filter(Boolean);

  if (parts.length < 3) {
    throw new Error("Invalid UBP format, expected ubp:<chain>/<type>/<value>");
  }

  const [chain, type, ...rest] = parts;

  
  if (!chain || !type) {
    throw new Error("Invalid UBP format, expected ubp:<chain>/<type>/<value>");
  }

  
  const value = rest.join("/");

  if (!value) {
    throw new Error("Invalid UBP format, value cannot be empty");
  }

  
  return {
    chain,
    type,
    value,
    query: queryString || undefined,
  };
}

