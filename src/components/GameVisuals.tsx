import React from 'react';

export const CrashPlaneSvg: React.FC<{ className?: string }> = ({ className = 'h-12 w-16' }) => (
  <svg viewBox="0 0 96 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M4 38L19 33L16 42L4 38Z" fill="#FFE400" />
    <path d="M8 38L19 35L17 40L8 38Z" fill="#FF6A00" />
    <path d="M18 33L12 16H24L34 30L18 33Z" fill="#EA580C" />
    <path d="M15 17H22L28 28H20L15 17Z" fill="#FB923C" />
    <path
      d="M16 34C24 27 48 22 72 24C84 25 91 29 93 33C91 37 83 41 68 42C45 43 26 41 16 37V34Z"
      fill="url(#planeBody)"
    />
    <path d="M58 24.5C65 21.5 74 22.5 79 27.5C73 28.5 64 28 58 24.5Z" fill="#38BDF8" />
    <path
      d="M62 24.8C67 23.2 72 23.8 75.5 26.6"
      stroke="#E0F2FE"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path d="M38 33L28 50H44L56 35L38 33Z" fill="#F97316" />
    <path d="M40 34L32 47H42L51 35L40 34Z" fill="#FACC15" />
    <circle cx="92" cy="33" r="3" fill="#FACC15" />
    <ellipse cx="93" cy="33" rx="2" ry="11" fill="#FFFFFF" fillOpacity="0.45" />
    <defs>
      <linearGradient id="planeBody" x1="16" y1="24" x2="90" y2="40" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FF6A00" />
        <stop offset="0.6" stopColor="#FB923C" />
        <stop offset="1" stopColor="#FACC15" />
      </linearGradient>
    </defs>
  </svg>
);

/* Circular wooden coin disc matching the video's Apple of Fortune board */
export const AppleTileSvg: React.FC<{ active?: boolean; className?: string }> = ({
  active = false,
  className = 'size-full',
}) => (
  <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <circle cx="40" cy="43" r="35" fill="#0B0401" fillOpacity="0.58" />
    {active && (
      <circle cx="40" cy="40" r="38" fill="url(#activeHaloRing)" />
    )}
    <circle
      cx="40"
      cy="40"
      r="35.5"
      fill={active ? 'url(#discActiveOuter)' : 'url(#discIdleOuter)'}
      stroke={active ? '#C65D21' : '#3C1807'}
      strokeWidth={active ? '2.2' : '1.8'}
    />
    <circle
      cx="40"
      cy="40"
      r="31"
      fill={active ? 'url(#discActiveInner)' : 'url(#discIdleInner)'}
      stroke="#230C02"
      strokeOpacity="0.7"
      strokeWidth="1.2"
    />
    <path
      d="M18 19C25 12.5 55 12.5 62 19"
      stroke="#E68A45"
      strokeOpacity={active ? '0.5' : '0.32'}
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M14 27C27 25 53 25 66 27M11 35C26 33.5 54 33.5 69 35M11 44C26 42.5 54 42.5 69 44M15 52C28 53.5 52 53.5 65 52M21 59C31 60.5 49 60.5 59 59"
      stroke="#220A02"
      strokeOpacity="0.42"
      strokeWidth="1.35"
      strokeLinecap="round"
    />
    <path
      d="M17 23C29 21.5 51 21.5 63 23M14 39.5C28 38.5 52 38.5 66 39.5M18 55.5C30 57 50 57 62 55.5"
      stroke="#C26E34"
      strokeOpacity="0.24"
      strokeWidth="1.1"
      strokeLinecap="round"
    />
    {active && (
      <g>
        <circle cx="40" cy="40" r="24.5" fill="#2A0F03" fillOpacity="0.72" />
        <circle cx="40" cy="40" r="24" fill="url(#activeCrestGlow)" />
        <path
          d="M40 24.5C40 20.5 42.4 17.5 45.4 16.5"
          stroke="#FDBA74"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M41.3 21.8C45.2 17.6 50.5 18.2 51.6 21.6C48.2 23.6 44 23.4 41.3 21.8Z"
          fill="#FB923C"
          stroke="#FFEDD5"
          strokeOpacity="0.65"
          strokeWidth="0.7"
        />
        <path
          d="M40 27C34.5 24 25.5 27.5 25.5 38.4C25.5 48 32.5 55.6 37.5 55.6C39 55.6 39.5 54.6 40 54.6C40.5 54.6 41 55.6 42.5 55.6C47.5 55.6 54.5 48 54.5 38.4C54.5 27.5 45.5 24 40 27Z"
          fill="url(#miniActiveApple)"
          stroke="#FED7AA"
          strokeWidth="1.4"
        />
        <path
          d="M32 32.5C29.8 35.2 29.4 39.8 30.8 43.5"
          stroke="#FFF7ED"
          strokeOpacity="0.7"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    )}
    <defs>
      <radialGradient id="activeHaloRing" cx="50%" cy="50%" r="50%">
        <stop offset="70%" stopColor="#F59E0B" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="discIdleOuter" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(28 21) rotate(52) scale(60)">
        <stop stopColor="#9C5127" />
        <stop offset="0.66" stopColor="#6A3213" />
        <stop offset="1" stopColor="#351506" />
      </radialGradient>
      <radialGradient id="discIdleInner" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(30 23) rotate(50) scale(50)">
        <stop stopColor="#88431D" />
        <stop offset="1" stopColor="#431B08" />
      </radialGradient>
      <radialGradient id="discActiveOuter" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(28 21) rotate(52) scale(60)">
        <stop stopColor="#B85F27" />
        <stop offset="1" stopColor="#4A1D08" />
      </radialGradient>
      <radialGradient id="discActiveInner" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(32 25) rotate(50) scale(48)">
        <stop stopColor="#7C3914" />
        <stop offset="1" stopColor="#311205" />
      </radialGradient>
      <radialGradient id="activeCrestGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.72" />
        <stop offset="65%" stopColor="#EA580C" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="miniActiveApple" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(34 32) rotate(55) scale(25)">
        <stop stopColor="#FFEDD5" />
        <stop offset="0.38" stopColor="#F97316" />
        <stop offset="1" stopColor="#9A3412" />
      </radialGradient>
    </defs>
  </svg>
);

export const GoodAppleSvg: React.FC<{ className?: string }> = ({ className = 'size-full' }) => (
  <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <circle cx="40" cy="43" r="35" fill="#0B0401" fillOpacity="0.58" />
    <circle cx="40" cy="40" r="35.5" fill="#632E12" stroke="#3B1807" strokeWidth="2" />
    <circle cx="40" cy="40" r="31" fill="#461F0B" stroke="#250D03" strokeOpacity="0.55" strokeWidth="1.2" />
    <path
      d="M14 27C27 25 53 25 66 27M12 40C26 39 54 39 68 40M15 53C28 54.5 52 54.5 65 53"
      stroke="#250D03"
      strokeOpacity="0.38"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    <ellipse cx="40" cy="61" rx="16.5" ry="5" fill="#170702" fillOpacity="0.64" />
    <path d="M40 24.5C40 18.5 42.5 14 46 12.5" stroke="#854D0E" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M41 19.5C46 13 54.5 14 55.5 20.2C50.5 23.2 44.5 22.2 41 19.5Z" fill="#22C55E" />
    <path d="M42.5 19C46 17 50.2 17.5 52.8 19.2" stroke="#86EFAC" strokeWidth="1" strokeLinecap="round" />
    <path
      d="M40 26C33.2 22.3 22 25.5 22 39C22 51.2 30.8 60.8 37 60.8C38.8 60.8 39.4 59.6 40 59.6C40.6 59.6 41.2 60.8 43 60.8C49.2 60.8 58 51.2 58 39C58 25.5 46.8 22.3 40 26Z"
      fill="url(#goodAppleGrad)"
    />
    <ellipse cx="30" cy="36" rx="3.6" ry="7.4" transform="rotate(-18 30 36)" fill="#FFFFFF" fillOpacity="0.62" />
    <circle cx="33.2" cy="46.5" r="1.7" fill="#FFFFFF" fillOpacity="0.36" />
    <defs>
      <radialGradient id="goodAppleGrad" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(31 32) rotate(55) scale(34)">
        <stop stopColor="#FF7575" />
        <stop offset="0.52" stopColor="#DC2626" />
        <stop offset="1" stopColor="#7F1D1D" />
      </radialGradient>
    </defs>
  </svg>
);

export const BadAppleSvg: React.FC<{ className?: string }> = ({ className = 'size-full' }) => (
  <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <circle cx="40" cy="43" r="35" fill="#0B0401" fillOpacity="0.58" />
    <circle cx="40" cy="40" r="35.5" fill="#5A280F" stroke="#361606" strokeWidth="2" />
    <circle cx="40" cy="40" r="31" fill="#421B09" stroke="#230D03" strokeOpacity="0.55" strokeWidth="1.2" />
    <path
      d="M14 27C27 25 53 25 66 27M12 40C26 39 54 39 68 40M15 53C28 54.5 52 54.5 65 53"
      stroke="#230D03"
      strokeOpacity="0.38"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    <ellipse cx="40" cy="61" rx="13.5" ry="4.2" fill="#180802" fillOpacity="0.62" />
    <path d="M40 24.5C39.5 19.5 38 15.8 35.5 13.8" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
    <path
      d="M31.8 29C35.5 34.5 35.5 46.5 31.8 52.8H48.2C44.5 46.5 44.5 34.5 48.2 29H31.8Z"
      fill="#FEF3C7"
    />
    <path
      d="M40 25.5C34 22.8 27 25 25.8 31.2C29.5 30.8 33.2 31.8 36 30.6C38 29.8 42 29.8 44 30.6C46.8 31.8 50.5 30.8 54.2 31.2C53 25 46 22.8 40 25.5Z"
      fill="url(#coreCapGrad)"
    />
    <path
      d="M26.5 50.5C28.5 57.2 34 60.2 37.5 60.2C39 60.2 39.5 59.2 40 59.2C40.5 59.2 41 60.2 42.5 60.2C46 60.2 51.5 57.2 53.5 50.5C49.5 51.2 46 49.8 43 50.6C41 51.1 39 51.1 37 50.6C34 49.8 30.5 51.2 26.5 50.5Z"
      fill="url(#coreCapGrad)"
    />
    <path d="M36.8 36.5C37.8 38.2 37.6 42.5 36.5 44.5" stroke="#D97706" strokeOpacity="0.35" strokeWidth="1.2" strokeLinecap="round" />
    <ellipse cx="38" cy="40.5" rx="1.4" ry="2.6" transform="rotate(-12 38 40.5)" fill="#57260B" />
    <ellipse cx="42.2" cy="41.2" rx="1.4" ry="2.6" transform="rotate(12 42.2 41.2)" fill="#57260B" />
    <defs>
      <linearGradient id="coreCapGrad" x1="26" y1="24" x2="54" y2="58" gradientUnits="userSpaceOnUse">
        <stop stopColor="#EF4444" />
        <stop offset="1" stopColor="#881313" />
      </linearGradient>
    </defs>
  </svg>
);

export const AppleSpinnerSvg: React.FC<{ className?: string }> = ({ className = 'size-14' }) => (
  <div className={`relative grid place-items-center rounded-full bg-black/55 backdrop-blur-xs shadow-xl ${className}`}>
    <span className="absolute inset-0 rounded-full border-[2.5px] border-white/15 border-t-white animate-spin" />
    <span className="font-sans text-lg font-black tracking-tight text-white italic select-none">1X</span>
  </div>
);

export const OrchardTreeBackdrop: React.FC = () => (
  <svg
    viewBox="0 0 400 720"
    preserveAspectRatio="xMidYMid slice"
    className="pointer-events-none absolute inset-0 h-full w-full"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="orchardSun" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.62" />
        <stop offset="35%" stopColor="#0F766E" stopOpacity="0.58" />
        <stop offset="70%" stopColor="#083C35" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#031A17" stopOpacity="0.99" />
      </radialGradient>
      <radialGradient id="cyanMistGlow" cx="30%" cy="46%" r="50%">
        <stop offset="0%" stopColor="#5EEAD4" stopOpacity="0.48" />
        <stop offset="50%" stopColor="#14B8A6" stopOpacity="0.24" />
        <stop offset="100%" stopColor="#042F2E" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="sunBeam" x1="0.1" y1="0" x2="0.85" y2="1">
        <stop offset="0%" stopColor="#99F6E4" stopOpacity="0.34" />
        <stop offset="60%" stopColor="#2DD4BF" stopOpacity="0.09" />
        <stop offset="100%" stopColor="#064E3B" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="trunkWood" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#1A0C04" />
        <stop offset="35%" stopColor="#5C3218" />
        <stop offset="68%" stopColor="#351A0A" />
        <stop offset="100%" stopColor="#110702" />
      </linearGradient>
      <filter id="softBokeh" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
      <filter id="heavyBokeh" x="-35%" y="-35%" width="170%" height="170%">
        <feGaussianBlur stdDeviation="14" />
      </filter>
    </defs>

    <rect width="400" height="720" fill="#041F1B" />
    <rect width="400" height="720" fill="url(#orchardSun)" />
    <rect width="400" height="720" fill="url(#cyanMistGlow)" />

    <g filter="url(#softBokeh)" opacity="0.58">
      <path d="M0 720V220C24 250 38 430 48 720H0Z" fill="#031814" />
      <path d="M58 720C64 520 70 330 58 170H86C80 330 84 520 96 720H58Z" fill="#063129" />
      <path d="M352 720C342 520 345 350 365 180H400V720H352Z" fill="#031814" />
    </g>

    <polygon points="35,0 175,0 325,720 110,720" fill="url(#sunBeam)" filter="url(#heavyBokeh)" />
    <polygon points="185,0 295,0 400,560 250,560" fill="url(#sunBeam)" filter="url(#heavyBokeh)" />

    <g filter="url(#softBokeh)" opacity="0.9">
      <path
        d="M170 720C190 575 200 415 188 270C172 180 95 142 14 114L38 66C118 100 180 132 224 176C256 118 306 82 384 56L396 104C328 132 288 184 282 286C276 430 302 585 352 720H170Z"
        fill="url(#trunkWood)"
      />
      <path d="M196 320C208 425 214 570 202 720" stroke="#754120" strokeOpacity="0.58" strokeWidth="10" strokeLinecap="round" />
      <path d="M242 325C250 430 264 560 288 720" stroke="#100802" strokeOpacity="0.68" strokeWidth="11" strokeLinecap="round" />
    </g>

    <g filter="url(#heavyBokeh)">
      <circle cx="84" cy="110" r="88" fill="#0A4E37" opacity="0.72" />
      <circle cx="298" cy="95" r="96" fill="#073D2A" opacity="0.78" />
      <circle cx="195" cy="48" r="100" fill="#0E5E40" opacity="0.68" />
      <circle cx="158" cy="242" r="46" fill="#4ADE80" opacity="0.34" />
      <circle cx="182" cy="272" r="32" fill="#A3E635" opacity="0.42" />
    </g>

    <g filter="url(#softBokeh)">
      {[
        [146, 224, 11, '#A3E635', 0.72],
        [168, 250, 9, '#84CC16', 0.78],
        [124, 254, 7, '#BEF264', 0.64],
        [190, 286, 12, '#A3E635', 0.62],
        [218, 232, 8, '#4ADE80', 0.56],
        [248, 305, 9, '#A3E635', 0.46],
        [108, 315, 7, '#86EFAC', 0.48],
        [278, 178, 9, '#4ADE80', 0.5],
        [174, 206, 7, '#D9F99D', 0.65],
      ].map(([cx, cy, r, fill, op], i) => (
        <circle
          key={i}
          cx={Number(cx)}
          cy={Number(cy)}
          r={Number(r)}
          fill={String(fill)}
          opacity={Number(op)}
        />
      ))}
    </g>
  </svg>
);

export const PalmFrondsForeground: React.FC = () => (
  <svg
    viewBox="0 0 420 220"
    preserveAspectRatio="xMidYMax slice"
    className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] h-[220px] w-full"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="palmDark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#166534" />
        <stop offset="100%" stopColor="#052E16" />
      </linearGradient>
      <linearGradient id="palmBright" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.92" />
        <stop offset="55%" stopColor="#16A34A" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#064E3B" />
      </linearGradient>
    </defs>

    {/* Soft bottom emerald floor gradient */}
    <rect y="95" width="420" height="125" fill="url(#palmDark)" opacity="0.45" />

    {/* Left tropical palm fronds */}
    <g opacity="0.92">
      <path d="M-10 220C15 160 55 110 120 78C92 122 65 165 48 220Z" fill="url(#palmDark)" />
      <path d="M0 205C18 145 50 98 92 64C64 98 44 134 32 182Z" fill="url(#palmBright)" opacity="0.72" />
      <path d="M25 220C55 170 104 135 164 114C122 148 94 182 78 220Z" fill="url(#palmBright)" opacity="0.68" />
      <path d="M-12 175C22 142 64 128 112 128C72 144 38 164 12 204Z" fill="#22C55E" opacity="0.58" />
    </g>

    {/* Right tropical palm fronds */}
    <g opacity="0.92">
      <path d="M430 220C405 160 365 110 300 78C328 122 355 165 372 220Z" fill="url(#palmDark)" />
      <path d="M420 205C402 145 370 98 328 64C356 98 376 134 388 182Z" fill="url(#palmBright)" opacity="0.74" />
      <path d="M395 220C365 170 316 135 256 114C298 148 326 182 342 220Z" fill="url(#palmBright)" opacity="0.68" />
      <path d="M432 175C398 142 356 128 308 128C348 144 382 164 408 204Z" fill="#22C55E" opacity="0.58" />
    </g>

    {/* Center low fern tips */}
    <path d="M145 220C170 175 198 150 232 138C210 164 195 190 185 220Z" fill="#15803D" opacity="0.65" />
    <path d="M275 220C250 175 222 150 188 138C210 164 225 190 235 220Z" fill="#166534" opacity="0.65" />
  </svg>
);

export const SportsDoodlePattern: React.FC = () => (
  <svg
    viewBox="0 0 420 260"
    preserveAspectRatio="xMidYMid slice"
    className="h-full w-full bg-[#e4e8ec]"
    aria-hidden="true"
  >
    <defs>
      <pattern id="sportsDoodle" width="140" height="140" patternUnits="userSpaceOnUse">
        <g stroke="#bcc4cd" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Soccer / Basketball */}
          <circle cx="28" cy="28" r="15" />
          <path d="M16 20C22 25 34 25 40 20M28 13V43M13 28H43" />
          {/* Billiard ball 8 */}
          <circle cx="92" cy="26" r="13" />
          <circle cx="92" cy="26" r="5" />
          {/* Trophy */}
          <path d="M55 62H73L70 78C69 83 60 83 58 78L55 62Z" />
          <path d="M55 66H49C47 66 47 73 51 74L56 75M73 66H79C81 66 81 73 77 74L72 75" />
          <path d="M64 82V90M57 90H71" />
          {/* Dice */}
          <rect x="104" y="68" width="22" height="22" rx="4" transform="rotate(-12 115 79)" />
          <circle cx="111" cy="75" r="1.3" fill="#bcc4cd" />
          <circle cx="119" cy="83" r="1.3" fill="#bcc4cd" />
          {/* Volleyball */}
          <circle cx="24" cy="108" r="14" />
          <path d="M13 101C20 106 28 106 36 102M24 94C21 104 22 114 27 121" />
          {/* Whistle / Stopwatch */}
          <circle cx="88" cy="112" r="13" />
          <path d="M88 104V112L93 115M84 96H92" />
          {/* Tennis / Shuttle */}
          <path d="M118 118L130 130M115 115C110 110 114 101 121 103C128 105 123 116 115 115Z" />
        </g>
      </pattern>
    </defs>
    <rect width="420" height="260" fill="url(#sportsDoodle)" />
    <rect width="420" height="260" fill="url(#fadeBottom)" />
    <defs>
      <linearGradient id="fadeBottom" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e4e8ec" stopOpacity="0.1" />
        <stop offset="100%" stopColor="#e4e8ec" stopOpacity="0.55" />
      </linearGradient>
    </defs>
  </svg>
);

export const AcesCoverArt: React.FC<{ className?: string }> = ({ className = 'w-full h-36' }) => (
  <div
    className={`relative overflow-hidden bg-gradient-to-br from-[#0c1b33] via-[#132f5c] to-[#0a1428] flex items-center justify-center ${className}`}
  >
    <svg viewBox="0 0 220 150" className="w-full h-full" aria-hidden="true">
      <defs>
        <radialGradient id="acesGlow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#0C1B33" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="220" height="150" fill="url(#acesGlow)" />
      <g transform="translate(46 28) rotate(-14)">
        <rect width="54" height="78" rx="7" fill="#FFFFFF" stroke="#CBD5E1" />
        <text x="8" y="18" fill="#0F172A" fontSize="14" fontWeight="800">A</text>
        <text x="27" y="49" textAnchor="middle" fill="#0F172A" fontSize="26">♠</text>
      </g>
      <g transform="translate(72 20) rotate(-4)">
        <rect width="54" height="78" rx="7" fill="#FFFFFF" stroke="#CBD5E1" />
        <text x="8" y="18" fill="#DC2626" fontSize="14" fontWeight="800">A</text>
        <text x="27" y="49" textAnchor="middle" fill="#DC2626" fontSize="26">♥</text>
      </g>
      <g transform="translate(98 20) rotate(5)">
        <rect width="54" height="78" rx="7" fill="#FFFFFF" stroke="#CBD5E1" />
        <text x="8" y="18" fill="#DC2626" fontSize="14" fontWeight="800">A</text>
        <text x="27" y="49" textAnchor="middle" fill="#DC2626" fontSize="26">♦</text>
      </g>
      <g transform="translate(124 28) rotate(14)">
        <rect width="54" height="78" rx="7" fill="#FFFFFF" stroke="#FBBF24" strokeWidth="1.5" />
        <text x="8" y="18" fill="#0F172A" fontSize="14" fontWeight="800">A</text>
        <text x="27" y="49" textAnchor="middle" fill="#0F172A" fontSize="26">♣</text>
      </g>
    </svg>
  </div>
);
