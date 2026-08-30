"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface FAQItem {
  question: string;
  answer: string;
}

const faqData: { category: string; items: FAQItem[] }[] = [
  {
    category: "Getting Started",
    items: [
      {
        question: "What is UBP?",
        answer: "UBP (Universal Blockchain Protocol) is a simple, human-readable, chain-agnostic link format designed to unify blockchain navigation and interaction across all blockchain networks. It's like 'http://' for the blockchain world - providing a universal standard for referencing transactions, wallet addresses, tokens, blocks, NFTs, and other blockchain entities."
      },
      {
        question: "How do I get started?",
        answer: "Getting started with UBP is easy! Simply use the UBP format: ubp:<chain>/<type>/<value>. For example, to reference a Solana address, use 'ubp:sol/address/YOUR_ADDRESS'. You can paste UBP links into our resolver to open them in the appropriate blockchain explorer, or create payment links using UBP Pay."
      }
    ]
  },
  {
    category: "Payments & Security",
    items: [
      {
        question: "How do payments work?",
        answer: "UBP Pay uses the format: ubp:<chain>/pay/<address>?amount=<value>&asset=<symbol>&memo=<optional>. When you paste a UBP Pay link, it extracts the recipient address, amount, and other details. After connecting your wallet (like Phantom for Solana), you can review and confirm the payment. The transaction is executed directly on the blockchain."
      },
      {
        question: "Is UBP secure?",
        answer: "UBP itself is just a format for representing blockchain data - it doesn't handle private keys or execute transactions. Security depends on the tools you use with UBP. Always verify addresses and amounts before sending payments, use trusted wallet providers, and ensure you're on the correct blockchain network. UBP's explicit chain identification actually helps reduce errors by making it clear which blockchain you're interacting with."
      },
      {
        question: "Which blockchains are supported?",
        answer: "UBP currently supports Solana (sol), Ethereum (eth), Bitcoin (btc), Binance Smart Chain (bnb), Polygon (matic), and other major chains. The protocol is designed to be extensible, so new chains can be added easily. Check our documentation for the full list of supported chains and their identifiers."
      }
    ]
  }
];

export default function FAQ() {
  const [openItems, setOpenItems] = useState<{ [key: string]: boolean }>({});

  const toggleItem = (key: string) => {
    setOpenItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqData.flatMap(section => 
      section.items.map(item => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.answer
        }
      }))
    )
  };

  return (
    <section id="faq" className="w-full py-16 md:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
      />
      <div className="max-w-4xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-neutral-400 mb-12">
            Everything you need to know about UBP. Can't find the answer? Feel free to contact us.
          </p>

          <div className="space-y-8">
            {faqData.map((section, sectionIdx) => (
              <div key={section.category}>
                <h3 className="text-xl font-semibold text-white mb-4">
                  {section.category}
                </h3>
                <div className="space-y-3">
                  {section.items.map((item, itemIdx) => {
                    const key = `${sectionIdx}-${itemIdx}`;
                    const isOpen = openItems[key];

                    return (
                      <motion.div
                        key={key}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: itemIdx * 0.1 }}
                        className="bg-neutral-900/50 border border-neutral-800 rounded-xl overflow-hidden hover:border-neutral-700 transition-colors"
                      >
                        <button
                          onClick={() => toggleItem(key)}
                          className="w-full px-6 py-4 flex items-center justify-between text-left"
                        >
                          <span className="text-base font-medium text-white pr-4">
                            {item.question}
                          </span>
                          <motion.div
                            animate={{ rotate: isOpen ? 45 : 0 }}
                            transition={{ duration: 0.2 }}
                            className="flex-shrink-0 text-neutral-400"
                          >
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 20 20"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                            >
                              <line x1="10" y1="5" x2="10" y2="15" />
                              <line x1="5" y1="10" x2="15" y2="10" />
                            </svg>
                          </motion.div>
                        </button>
                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3 }}
                            >
                              <div className="px-6 pb-4 text-sm text-neutral-300 leading-relaxed border-t border-neutral-800 pt-4">
                                {item.answer}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
