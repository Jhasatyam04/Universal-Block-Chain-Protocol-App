
const testQuote = async () => {
  const response = await fetch("http://localhost:3000/api/swap/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fromAmount: 1,
      fromAssetId: "SOL",
      fromNetworkId: "solana",
      toAssetId: "BNB",
      toNetworkId: "bsc",
    }),
  });
  
  const data = await response.json();
  console.log("Status:", response.status);
  console.log("Response:", JSON.stringify(data, null, 2));
};

testQuote().catch(console.error);
