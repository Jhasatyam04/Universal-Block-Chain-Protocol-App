"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";

export default function WhitepaperPage() {
  const [content, setContent] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/UBP-WHITEPAPER.md")
      .then((res) => res.text())
      .then((text) => {
        setContent(text);
        setLoading(false);
      })
      .catch(() => {
        setContent("# UBP Whitepaper\n\nLoading error. Please refresh the page.");
        setLoading(false);
      });
  }, []);

  
  const markdownToHtml = (md: string) => {
    let html = md;
    
    
    html = html.replace(/```(\w+)?\n?([\s\S]*?)```/gim, (match, lang, code) => {
      const trimmedCode = code.trim();
      return `<pre class='bg-neutral-900/80 border border-neutral-700 rounded-xl p-5 overflow-x-auto my-6'><code class='text-sm font-mono text-neutral-200 whitespace-pre leading-relaxed'>${trimmedCode}</code></pre>`;
    });
    
    
    html = html.replace(/`([^`\n]+)`/gim, "<code class='bg-neutral-900 px-2 py-1 rounded-md text-sm font-mono text-neutral-200 border border-neutral-700'>$1</code>");
    
    // Headers with better styling
    html = html.replace(/^#### (.*$)/gim, "<h4 class='text-lg font-semibold text-neutral-100 mt-8 mb-3'>$1</h4>");
    html = html.replace(/^### (.*$)/gim, "<h3 class='text-xl font-bold text-neutral-100 mt-10 mb-4'>$1</h3>");
    html = html.replace(/^## (.*$)/gim, "<h2 class='text-2xl md:text-3xl font-bold text-neutral-100 mt-12 mb-5 pb-3 border-b border-neutral-700'>$1</h2>");
    html = html.replace(/^# (.*$)/gim, "<h1 class='text-3xl md:text-4xl font-black text-neutral-100 mt-8 mb-8'>$1</h1>");
    
    // Bold
    html = html.replace(/\*\*(.*?)\*\*/gim, "<strong class='font-semibold text-neutral-100'>$1</strong>");
    
    // Italic
    html = html.replace(/\*(.*?)\*/gim, "<em class='text-neutral-300 italic'>$1</em>");
    
    // Links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/gim, "<a href='$2' target='_blank' rel='noopener noreferrer' class='text-neutral-300 hover:text-neutral-100 underline decoration-neutral-500 hover:decoration-neutral-300 transition-colors'>$1</a>");
    
    // Horizontal rules
    html = html.replace(/^---$/gim, "<hr class='border-neutral-700 my-12' />");
    
    // Process lists (wrap in ul)
    const lines = html.split('\n');
    let inList = false;
    let result: string[] = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const isListItem = /^[\*\-\+] (.+)$/.test(line);
      
      if (isListItem && !inList) {
        result.push('<ul class="list-disc list-inside mb-6 space-y-2 text-neutral-400 ml-4">');
        inList = true;
      } else if (!isListItem && inList) {
        result.push('</ul>');
        inList = false;
      }
      
      if (isListItem) {
        const content = line.replace(/^[\*\-\+] (.+)$/, '$1');
        result.push(`<li class="leading-relaxed">${content}</li>`);
      } else {
        result.push(line);
      }
    }
    
    if (inList) {
      result.push('</ul>');
    }
    
    html = result.join('\n');
    
    // Paragraphs (split by double newlines, but preserve existing HTML)
    const paragraphs = html.split(/\n\n+/);
    html = paragraphs
      .map((para) => {
        const trimmed = para.trim();
        if (!trimmed) return "";
        // Don't wrap if it's already HTML (starts with <)
        if (trimmed.match(/^<[a-z]/i)) return trimmed;
        // Don't wrap if it's a list
        if (trimmed.startsWith('<ul') || trimmed.startsWith('<li')) return trimmed;
        return `<p class='text-neutral-300 mb-5 leading-relaxed text-base'>${trimmed}</p>`;
      })
      .join("\n\n");

    return html;
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-neutral-950 via-neutral-900 to-neutral-950">
      <Header />
      <main className="flex-1 w-full px-4 py-12 md:py-16">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Hero Section */}
            <div className="text-center mb-12">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-800 border border-neutral-700 rounded-full mb-6"
              >
                <span className="text-sm font-semibold text-neutral-300">📄 Official Documentation</span>
              </motion.div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-neutral-100 mb-4">
                UBP Whitepaper
              </h1>
              <p className="text-lg text-neutral-400 max-w-2xl mx-auto">
                Complete technical specification and vision for the Universal Blockchain Protocol
              </p>
            </div>

            {/* Whitepaper Content */}
            <div className="bg-gradient-to-br from-neutral-800/90 to-neutral-800/60 border border-neutral-700/50 rounded-3xl p-8 md:p-12 lg:p-16 shadow-2xl backdrop-blur-sm">
              {loading ? (
                <div className="text-center py-20">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mb-4"></div>
                  <p className="text-neutral-400">Loading whitepaper...</p>
                </div>
              ) : (
                <article
                  className="prose prose-invert max-w-none whitepaper-content"
                  dangerouslySetInnerHTML={{ __html: markdownToHtml(content) }}
                />
              )}
            </div>

            {/* Bottom CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-12 text-center"
            >
              <a
                href="/"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-neutral-900 rounded-xl font-bold text-lg hover:bg-neutral-100 transition-all shadow-lg hover:shadow-xl hover:scale-105"
              >
                ← Back to Home
              </a>
            </motion.div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

