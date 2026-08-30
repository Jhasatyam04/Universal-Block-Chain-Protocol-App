"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const pathname = usePathname();
  const isHomePage = pathname === '/';

  const scrollToSection = (sectionId: string) => {
    if (!isHomePage) {
      
      window.location.href = `/#${sectionId}`;
      return;
    }
    
    const element = document.getElementById(sectionId);
    if (element) {
      const offset = 80; 
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;
      
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full py-6 px-4 border-b border-neutral-800 bg-neutral-900/50 backdrop-blur-md sticky top-0 z-50"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {}
        <div className="flex items-center gap-4">
          {}
          <Link href="/" className="flex-shrink-0 hover:opacity-80 transition-opacity">
            <svg
              width="40"
              height="40"
              viewBox="0 0 32 32"
              className="flex-shrink-0 cursor-pointer"
            >
            {}
            <circle cx="16" cy="16" r="3" fill="#e5e7eb" />
            
            {}
            <ellipse
              cx="16"
              cy="16"
              rx="12"
              ry="6"
              fill="none"
              stroke="#6b7280"
              strokeWidth="0.8"
              opacity="0.5"
            />

            <ellipse
              cx="16"
              cy="16"
              rx="12"
              ry="6"
              fill="none"
              stroke="#6b7280"
              strokeWidth="0.8"
              opacity="0.5"
              transform="rotate(60 16 16)"
            />

            <ellipse
              cx="16"
              cy="16"
              rx="12"
              ry="6"
              fill="none"
              stroke="#6b7280"
              strokeWidth="0.8"
              opacity="0.5"
              transform="rotate(120 16 16)"
            />
          </svg>
          </Link>

          {}
          <div className="flex flex-col">
            <h1 className="text-xl font-semibold text-neutral-100">UBP</h1>
            <p className="text-xs text-neutral-400 hidden sm:block">Universal Blockchain Protocol</p>
          </div>
        </div>

        {}
        <nav className="flex items-center gap-1 md:gap-2 flex-wrap">
          <button
            onClick={() => scrollToSection('how-it-works')}
            className="px-2 md:px-4 py-2 text-xs md:text-sm text-neutral-300 hover:text-neutral-100 hover:bg-neutral-800/50 rounded-lg transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline">How it Works</span>
            <span className="sm:hidden">How</span>
          </button>
          <Link
            href="/swap"
            className="px-2 md:px-4 py-2 text-xs md:text-sm text-neutral-300 hover:text-neutral-100 hover:bg-neutral-800/50 rounded-lg transition-colors"
          >
            Swap
          </Link>
          <button
            onClick={() => scrollToSection('faq')}
            className="px-2 md:px-4 py-2 text-xs md:text-sm text-neutral-300 hover:text-neutral-100 hover:bg-neutral-800/50 rounded-lg transition-colors cursor-pointer"
          >
            FAQ
          </button>
          <Link
            href="/whitepaper"
            className="px-2 md:px-4 py-2 text-xs md:text-sm text-neutral-300 hover:text-neutral-100 hover:bg-neutral-800/50 rounded-lg transition-colors"
          >
            <span className="hidden sm:inline">Whitepaper</span>
            <span className="sm:hidden">Paper</span>
          </Link>
          <button
            onClick={() => scrollToSection('get-started')}
            className="px-3 md:px-6 py-2 text-xs md:text-sm bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors ml-1 md:ml-2 cursor-pointer"
          >
            <span className="hidden sm:inline">Get Started</span>
            <span className="sm:hidden">Start</span>
          </button>
        </nav>
      </div>
    </motion.header>
  );
}

