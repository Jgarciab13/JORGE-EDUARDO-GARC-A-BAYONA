/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

interface AncpLogoProps {
  className?: string;
  size?: number | string;
  customUrl?: string | null;
}

export default function AncpLogo({ className = "", size = 48, customUrl = null }: AncpLogoProps) {
  const [imgUrl, setImgUrl] = React.useState<string>("/logo.png");
  const [useSvg, setUseSvg] = React.useState(false);

  const handleError = () => {
    if (imgUrl === "/logo.png") {
      setImgUrl("/logo.jpg");
    } else if (imgUrl === "/logo.jpg") {
      setImgUrl("/logo.jpeg");
    } else if (imgUrl === "/logo.jpeg") {
      setImgUrl("/src/assets/logo.png");
    } else {
      setUseSvg(true);
    }
  };

  if (customUrl) {
    return (
      <img
        src={customUrl}
        alt="ANCP Logo"
        style={{ width: size, height: size }}
        className={`object-contain rounded-full select-none ${className}`}
        referrerPolicy="no-referrer"
      />
    );
  }

  if (!useSvg) {
    return (
      <img
        src={imgUrl}
        alt="ANCP Logo"
        onError={handleError}
        style={{ width: size, height: size }}
        className={`object-contain rounded-full select-none ${className}`}
        referrerPolicy="no-referrer"
      />
    );
  }

  return (
    <svg
      id="ancp-seal-logo"
      width={size}
      height={size}
      viewBox="0 0 400 400"
      className={`select-none ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Deep, premium royal blue gradient for the shield face */}
        <radialGradient id="shieldBg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0B2B5C" />
          <stop offset="70%" stopColor="#051736" />
          <stop offset="100%" stopColor="#020B1C" />
        </radialGradient>

        {/* Shimmer / gold reflections for typography and metallic details */}
        <linearGradient id="goldMetallic" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F6D365" />
          <stop offset="25%" stopColor="#D4AF37" />
          <stop offset="50%" stopColor="#F9E090" />
          <stop offset="75%" stopColor="#AA7C11" />
          <stop offset="100%" stopColor="#F4D03F" />
        </linearGradient>

        {/* Silver/Steel highlights for the microscope body and scales pivot */}
        <linearGradient id="silverMetallic" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#BDC3C7" />
          <stop offset="50%" stopColor="#ECEFF1" />
          <stop offset="100%" stopColor="#7F8C8D" />
        </linearGradient>

        {/* Circular text paths */}
        <path
          id="textPathTop"
          d="M 64,200 A 136,136 0 0,1 336,200"
          fill="none"
        />
        <path
          id="textPathBottom"
          d="M 336,200 A 136,136 0 0,1 64,200"
          fill="none"
        />
      </defs>

      {/* 1. Outer Shiny Golden Ring Rim */}
      <circle cx="200" cy="200" r="190" stroke="url(#goldMetallic)" strokeWidth="6" className="drop-shadow-md" />
      <circle cx="200" cy="200" r="184" fill="url(#shieldBg)" />
      <circle cx="200" cy="200" r="148" stroke="url(#goldMetallic)" strokeWidth="2.5" strokeDasharray="3 3" />
      <circle cx="200" cy="200" r="142" stroke="url(#goldMetallic)" strokeWidth="1.5" />

      {/* 2. Arc Text - ACADEMIA NACIONAL DE CIENCIAS PERICIALES */}
      <text fill="url(#goldMetallic)" fontSize="15.8" fontWeight="900" letterSpacing="3.5" fontFamily="'Space Grotesk', 'Inter', sans-serif">
        <textPath href="#textPathTop" startOffset="50%" textAnchor="middle">
          ACADEMIA NACIONAL DE CIENCIAS PERICIALES
        </textPath>
      </text>

      {/* 4. Arc Text - SCIENTIA ET VERITAS */}
      <text fill="url(#goldMetallic)" fontSize="16.5" fontWeight="900" letterSpacing="4.5" fontFamily="'Space Grotesk', 'Inter', sans-serif">
        <textPath href="#textPathBottom" startOffset="50%" textAnchor="middle">
          SCIENTIA ET VERITAS
        </textPath>
      </text>

      {/* 5. Three Golden Stars (Leader Stars) */}
      <g transform="translate(0, 4)">
        {/* Left Star */}
        <polygon points="155,75 158,81 165,82 160,87 161,93 155,90 149,93 150,87 145,82 152,81" fill="url(#goldMetallic)" />
        {/* Center Star (Slightly larger) */}
        <polygon points="200,60 204,68 213,69 206,75 208,83 200,79 192,83 194,75 187,69 196,68" fill="url(#goldMetallic)" />
        {/* Right Star */}
        <polygon points="245,75 248,81 255,82 250,87 251,93 245,90 239,93 240,87 235,82 242,81" fill="url(#goldMetallic)" />
      </g>

      {/* 6. Laurel Wreath around bottom/sides representing Academics */}
      <g stroke="url(#goldMetallic)" strokeWidth="1.5" fill="none">
        {/* Left Wreath Branch */}
        <path d="M 68,200 C 65,240 78,285 110,314" strokeWidth="2" />
        {/* Leaves (Left) */}
        <path d="M 68,200 Q 60,195 62,188 Q 72,192 68,200 Z" fill="url(#goldMetallic)" />
        <path d="M 67,220 Q 56,218 57,210 Q 69,214 67,220 Z" fill="url(#goldMetallic)" />
        <path d="M 69,242 Q 58,241 57,233 Q 70,236 69,242 Z" fill="url(#goldMetallic)" />
        <path d="M 74,265 Q 64,266 62,258 Q 75,259 74,265 Z" fill="url(#goldMetallic)" />
        <path d="M 83,285 Q 73,289 70,281 Q 83,280 83,285 Z" fill="url(#goldMetallic)" />
        <path d="M 97,302 Q 88,308 84,300 Q 97,296 97,302 Z" fill="url(#goldMetallic)" />
        <path d="M 112,314 Q 104,322 99,314 Q 111,308 112,314 Z" fill="url(#goldMetallic)" />

        {/* Right Wreath Branch */}
        <path d="M 332,200 C 335,240 322,285 290,314" strokeWidth="2" />
        {/* Leaves (Right) */}
        <path d="M 332,200 Q 340,195 338,188 Q 328,192 332,200 Z" fill="url(#goldMetallic)" />
        <path d="M 333,220 Q 344,218 343,210 Q 331,214 333,220 Z" fill="url(#goldMetallic)" />
        <path d="M 331,242 Q 342,241 343,233 Q 330,236 331,242 Z" fill="url(#goldMetallic)" />
        <path d="M 326,265 Q 336,266 338,258 Q 325,259 326,265 Z" fill="url(#goldMetallic)" />
        <path d="M 317,285 Q 327,289 330,281 Q 317,280 317,285 Z" fill="url(#goldMetallic)" />
        <path d="M 303,302 Q 312,308 316,300 Q 303,296 303,302 Z" fill="url(#goldMetallic)" />
        <path d="M 288,314 Q 296,322 301,314 Q 289,308 288,314 Z" fill="url(#goldMetallic)" />
      </g>

      {/* 7. Central Scale of Justice (Gold Metallic) */}
      <g>
        {/* Base Pillar */}
        <path d="M 200,314 L 200,126" stroke="url(#goldMetallic)" strokeWidth="6" strokeLinecap="round" />
        {/* Pedestal Stand base */}
        <path d="M 160,314 L 240,314 C 235,308 225,304 220,302 L 180,302 C 175,304 165,308 160,314 Z" fill="url(#goldMetallic)" />
        <path d="M 175,302 L 225,302 L 215,294 L 185,294 Z" fill="url(#goldMetallic)" />

        {/* Central Pivot Jewel / Core Decoration */}
        <circle cx="200" cy="126" r="10" fill="url(#goldMetallic)" />
        <circle cx="200" cy="126" r="5" fill="#3B1C03" />

        {/* Principal Beam (Slightly curved) */}
        <path d="M 112,146 C 145,130 175,124 200,126 C 225,124 255,130 288,146" stroke="url(#goldMetallic)" strokeWidth="5" strokeLinecap="round" fill="none" />
        
        {/* Left Scales Hook & Triangle String Lines */}
        <line x1="114" y1="146" x2="88" y2="236" stroke="url(#goldMetallic)" strokeWidth="1.8" />
        <line x1="114" y1="146" x2="140" y2="236" stroke="url(#goldMetallic)" strokeWidth="1.8" />
        {/* Left Pan */}
        <path d="M 80,236 L 148,236 C 144,250 84,250 80,236 Z" fill="url(#goldMetallic)" />

        {/* Right Scales Hook & Triangle String Lines */}
        <line x1="286" y1="146" x2="260" y2="236" stroke="url(#goldMetallic)" strokeWidth="1.8" />
        <line x1="286" y1="146" x2="312" y2="236" stroke="url(#goldMetallic)" strokeWidth="1.8" />
        {/* Right Pan */}
        <path d="M 252,236 L 320,236 C 316,250 256,250 252,236 Z" fill="url(#goldMetallic)" />
      </g>

      {/* 8. Forensics Symbols (Fingerprint on Left Pan, Microscope on Right Pan) */}
      
      {/* Left Pan: Fingerprint Icon */}
      <g transform="translate(101, 194) scale(0.6)" stroke="url(#goldMetallic)" strokeWidth="2.5" fill="none" strokeLinecap="round">
        <path d="M 12,28 C 12,18 20,10 30,10 C 40,10 48,18 48,28" />
        <path d="M 18,32 C 18,22 23,16 30,16 C 37,16 42,22 42,32" />
        <path d="M 24,35 C 24,28 27,22 30,22 C 33,22 36,28 36,35" />
        <path d="M 30,28 L 30,35" strokeWidth="3" />
        <path d="M 6,32 C 6,14 16,4 30,4 C 44,4 54,14 54,32" />
      </g>

      {/* Right Pan: Microscope Icon */}
      <g transform="translate(268, 190) scale(0.68)" stroke="url(#goldMetallic)" strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round">
        {/* Stand foot */}
        <path d="M 10,40 L 32,40" strokeWidth="3" />
        {/* Arm */}
        <path d="M 26,40 C 26,30 36,25 32,18 C 30,14 26,12 20,12" strokeWidth="2.5" />
        {/* Stage */}
        <path d="M 4,28 L 24,28" strokeWidth="2" />
        {/* Eyepiece / Body */}
        <path d="M 12,8 L 18,14" strokeWidth="3" />
        <path d="M 14,10 L 4,24" strokeWidth="4" fill="none" />
        {/* Objective lens */}
        <path d="M 7,20 L 11,21" strokeWidth="2" />
        {/* Light mirror focus */}
        <circle cx="21" cy="35" r="2.5" fill="url(#goldMetallic)" />
      </g>

      {/* 9. Bottom Forensics Icons: DNA Double Helix (Left) & Car Collision (Right) */}
      
      {/* Left Bottom: DNA Double Helix in Gold */}
      <g transform="translate(142, 238) scale(0.65)" stroke="url(#goldMetallic)" strokeWidth="2.2" strokeLinecap="round">
        {/* Left Spiral strand */}
        <path d="M 10,45 C 25,35 25,15 40,5 C 55,15 55,35 70,45" fill="none" />
        {/* Right Spiral strand */}
        <path d="M 10,5 C 25,15 25,35 40,45 C 55,35 55,15 70,5" fill="none" strokeDasharray="none" />
        {/* Connective Base Pairs */}
        <line x1="20" y1="36" x2="20" y2="14" />
        <line x1="28" y1="29" x2="28" y2="21" />
        <line x1="40" y1="21" x2="40" y2="29" />
        <line x1="52" y1="14" x2="52" y2="36" />
        <line x1="60" y1="9" x2="60" y2="41" />
      </g>

      {/* Right Bottom: Vehicle Accident Impact in Gold */}
      <g transform="translate(202, 246) scale(0.65)" stroke="url(#goldMetallic)" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Left Car */}
        <path d="M 2,18 L 10,18 L 14,12 L 26,12 L 30,18 L 34,18 L 34,26 L 2,26 Z" />
        <circle cx="10" cy="26" r="3" fill="url(#goldMetallic)" />
        <circle cx="26" cy="26" r="3" fill="url(#goldMetallic)" />

        {/* Right Car (collided/deformed) */}
        <path d="M 68,18 L 60,18 L 56,12 L 46,12 L 42,19 L 38,18 L 38,26 L 68,26 Z" />
        <circle cx="44" cy="26" r="3" fill="url(#goldMetallic)" />
        <circle cx="60" cy="26" r="3" fill="url(#goldMetallic)" />
        
        {/* Crash impact lines / explosion sparks */}
        <path d="M 36,10 L 37,15" strokeWidth="2" />
        <path d="M 33,14 L 39,17" strokeWidth="2.5" />
        <path d="M 35,21 L 32,23" strokeWidth="2" />
      </g>
    </svg>
  );
}
