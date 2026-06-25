/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

const logoImage = "/logo.png";

interface VendhanLogoProps {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  onClick?: () => void;
}

export default function VendhanLogo({ className = "", size = "md", showText = true, onClick }: VendhanLogoProps) {
  const [imageError, setImageError] = React.useState(false);

  // Dimensions based on size preset
  const dimensions = {
    xs: "w-8 h-8",
    sm: "w-10 h-10",
    md: "w-12 h-12",
    lg: "w-16 h-16",
    xl: "w-24 h-24",
  }[size];

  return (
    <div className={`flex items-center gap-3 select-none ${className}`} onClick={onClick}>
      {/* Exact Circular Logo Design matching user's uploaded academy asset */}
      <div className={`relative shrink-0 ${dimensions} rounded-full bg-[#E2F8E2] dark:bg-emerald-950/40 border border-emerald-250 dark:border-emerald-800 flex items-center justify-center shadow-md overflow-hidden`}>
        {!imageError ? (
          <img
            src={logoImage}
            alt="Vendhan Academy Logo"
            className="w-full h-full object-cover object-center scale-110"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
          />
        ) : (
          <svg
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full p-1"
          >
            {/* Circular green background pattern */}
            <circle cx="50" cy="50" r="48" fill="#E2F8E2" className="dark:hidden" />
            <circle cx="50" cy="50" r="48" fill="#042F1A" className="hidden dark:block" />
            
            {/* Outer dynamic crescent swoosh in deep blue/emerald */}
            <path
              d="M 32,25 C 20,40 22,65 38,78 C 22,65 18,45 32,25 Z"
              fill="#1E3A8A"
              className="dark:fill-blue-400"
            />
            
            {/* Running/Athletic Figure - Head */}
            <circle cx="58" cy="22" r="7" fill="#1E3A8A" className="dark:fill-blue-400" />
            
            {/* Running Figure - Torso & Green Swooshing Leg */}
            <path
              d="M 52,28 C 45,36 33,52 40,65 C 44,72 52,58 48,50 C 45,42 55,34 52,28 Z"
              fill="#4ADE80"
              className="dark:fill-emerald-400"
            />
            
            {/* Running Figure - Arching Arms and secondary leg in blue */}
            <path
              d="M 52,28 C 58,26 68,24 68,28 C 68,30 58,34 52,28 Z"
              fill="#4ADE80"
              className="dark:fill-emerald-400"
            />
            <path
              d="M 45,42 C 48,46 54,58 52,65 C 50,67 48,58 45,42 Z"
              fill="#1E3A8A"
              className="dark:fill-blue-400"
            />
          </svg>
        )}
      </div>

      {showText && (
        <div className="flex flex-col">
          <h1 className="text-sm font-display font-black tracking-tight text-zinc-900 dark:text-zinc-50 leading-none flex flex-col sm:gap-0.5">
            <span className="text-emerald-600 dark:text-emerald-400 font-extrabold uppercase tracking-wide text-xs">VENDHAN</span>
            <span className="text-zinc-700 dark:text-zinc-300 font-bold tracking-tight text-[11px] sm:text-xs">Sports Academy</span>
          </h1>
          <span className="text-[9px] text-zinc-400 dark:text-zinc-500 font-medium tracking-tight mt-0.5 leading-none">
            "Get Your Game On"
          </span>
        </div>
      )}
    </div>
  );
}
