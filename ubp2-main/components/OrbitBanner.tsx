"use client";

import { motion } from "framer-motion";

export default function OrbitBanner() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.3 }}
      className="w-full px-4 py-12 relative"
    >
      <div className="max-w-4xl mx-auto relative h-32">
        {}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[60%] h-px bg-neutral-700"
        />
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[60%] h-px bg-neutral-700"
        />

        {}
        <svg
          className="absolute inset-0 w-full h-full overflow-visible"
          viewBox="0 0 400 130"
          preserveAspectRatio="none"
        >
          {}
          <motion.ellipse
            cx="200"
            cy="65"
            rx="190"
            ry="45"
            fill="none"
            stroke="#4b5563"
            strokeWidth="0.8"
            opacity="0.3"
            animate={{
              rotate: [0, 360],
            }}
            transition={{
              duration: 50,
              repeat: Infinity,
              ease: "linear",
            }}
            style={{ transformOrigin: "200px 65px" }}
          />
          <motion.circle
            cx="390"
            cy="65"
            r="2"
            fill="#6b7280"
            animate={{
              rotate: [0, 360],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear",
            }}
            style={{ transformOrigin: "200px 65px" }}
          />

          {}
          <motion.ellipse
            cx="200"
            cy="65"
            rx="170"
            ry="40"
            fill="none"
            stroke="#4b5563"
            strokeWidth="0.8"
            opacity="0.3"
            transform="rotate(45 200 65)"
            animate={{
              rotate: [45, 405],
            }}
            transition={{
              duration: 45,
              repeat: Infinity,
              ease: "linear",
            }}
            style={{ transformOrigin: "200px 65px" }}
          />
          <motion.circle
            cx="370"
            cy="65"
            r="1.8"
            fill="#6b7280"
            animate={{
              rotate: [45, 405],
            }}
            transition={{
              duration: 25,
              repeat: Infinity,
              ease: "linear",
            }}
            style={{ transformOrigin: "200px 65px" }}
          />

          {}
          <motion.ellipse
            cx="200"
            cy="65"
            rx="150"
            ry="35"
            fill="none"
            stroke="#4b5563"
            strokeWidth="0.8"
            opacity="0.3"
            transform="rotate(-45 200 65)"
            animate={{
              rotate: [-45, 315],
            }}
            transition={{
              duration: 40,
              repeat: Infinity,
              ease: "linear",
            }}
            style={{ transformOrigin: "200px 65px" }}
          />
          <motion.circle
            cx="350"
            cy="65"
            r="1.5"
            fill="#6b7280"
            animate={{
              rotate: [-45, 315],
            }}
            transition={{
              duration: 30,
              repeat: Infinity,
              ease: "linear",
            }}
            style={{ transformOrigin: "200px 65px" }}
          />
        </svg>
      </div>
    </motion.div>
  );
}

