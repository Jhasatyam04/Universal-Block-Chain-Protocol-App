

export const UBP_REGISTRY = {
  sol: {
    address: "https://solscan.io/address/{value}",
    tx: "https://solscan.io/tx/{value}",
    token: "https://solscan.io/token/{value}",
    block: "https://solscan.io/block/{value}",
  },
  eth: {
    address: "https://etherscan.io/address/{value}",
    tx: "https://etherscan.io/tx/{value}",
    token: "https://etherscan.io/token/{value}",
  },
  btc: {
    address: "https://mempool.space/address/{value}",
    tx: "https://mempool.space/tx/{value}",
  },
  bnb: {
    address: "https://bscscan.com/address/{value}",
    tx: "https://bscscan.com/tx/{value}",
  },
  matic: {
    address: "https://polygonscan.com/address/{value}",
    tx: "https://polygonscan.com/tx/{value}",
  },
} as const;

