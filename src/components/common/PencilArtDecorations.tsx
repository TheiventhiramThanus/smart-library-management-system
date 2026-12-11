import React from 'react';

interface PencilArtProps {
  className?: string;
  size?: number;
}

// 1. Classical Grand Library Architectural Sketch
export const PencilLibraryHall: React.FC<PencilArtProps> = ({ className = 'w-full h-auto', size }) => {
  return (
    <svg
      viewBox="0 0 600 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={size ? { width: size, height: size * 0.633 } : undefined}
      stroke="currentColor"
    >
      {/* Background Arch & Perspective Guidelines */}
      <path
        d="M50 340 L50 140 Q300 30 550 140 L550 340"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="4 2"
        className="opacity-40"
      />
      <path
        d="M80 340 L80 160 Q300 70 520 160 L520 340"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M120 340 L120 180 Q300 110 480 180 L480 340"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Vaulted Ceiling Ribs & Rosette */}
      <path d="M300 70 L300 180" strokeWidth="1.5" strokeDasharray="3 3" />
      <path d="M200 115 L300 180 L400 115" strokeWidth="1" />
      <circle cx="300" cy="180" r="16" strokeWidth="1.5" />
      <circle cx="300" cy="180" r="8" strokeWidth="1" strokeDasharray="2 2" />

      {/* Grand Arch Columns & Capitals */}
      {/* Left Column */}
      <rect x="80" y="160" width="30" height="180" strokeWidth="2" fill="#ffffff" />
      <line x1="88" y1="160" x2="88" y2="340" strokeWidth="1" strokeDasharray="6 3" />
      <line x1="96" y1="160" x2="96" y2="340" strokeWidth="1" strokeDasharray="6 3" />
      <line x1="104" y1="160" x2="104" y2="340" strokeWidth="1" strokeDasharray="6 3" />
      {/* Capital */}
      <path d="M75 160 C75 145, 115 145, 115 160 Z" strokeWidth="1.5" fill="#ffffff" />
      
      {/* Right Column */}
      <rect x="490" y="160" width="30" height="180" strokeWidth="2" fill="#ffffff" />
      <line x1="498" y1="160" x2="498" y2="340" strokeWidth="1" strokeDasharray="6 3" />
      <line x1="506" y1="160" x2="506" y2="340" strokeWidth="1" strokeDasharray="6 3" />
      <line x1="514" y1="160" x2="514" y2="340" strokeWidth="1" strokeDasharray="6 3" />
      {/* Capital */}
      <path d="M485 160 C485 145, 525 145, 525 160 Z" strokeWidth="1.5" fill="#ffffff" />

      {/* Multi-Tier Bookshelves - Left Wing */}
      <rect x="120" y="200" width="110" height="140" strokeWidth="1.75" fill="#ffffff" />
      <line x1="120" y1="230" x2="230" y2="230" strokeWidth="1.5" />
      <line x1="120" y1="260" x2="230" y2="260" strokeWidth="1.5" />
      <line x1="120" y1="290" x2="230" y2="290" strokeWidth="1.5" />
      <line x1="120" y1="315" x2="230" y2="315" strokeWidth="1.5" />

      {/* Book Spines Left */}
      {/* Tier 1 */}
      <rect x="125" y="205" width="8" height="25" strokeWidth="1" />
      <rect x="135" y="203" width="10" height="27" strokeWidth="1" />
      <rect x="147" y="206" width="6" height="24" strokeWidth="1" />
      <rect x="155" y="202" width="12" height="28" strokeWidth="1" fill="currentColor" className="opacity-15" />
      <rect x="170" y="205" width="8" height="25" strokeWidth="1" />
      <rect x="180" y="204" width="14" height="26" strokeWidth="1" />
      <rect x="196" y="205" width="7" height="25" strokeWidth="1" />
      <rect x="205" y="202" width="18" height="28" strokeWidth="1" fill="currentColor" className="opacity-20" />

      {/* Tier 2 */}
      <rect x="125" y="235" width="14" height="25" strokeWidth="1" />
      <rect x="141" y="233" width="9" height="27" strokeWidth="1" fill="currentColor" className="opacity-15" />
      <rect x="152" y="235" width="11" height="25" strokeWidth="1" />
      <rect x="165" y="232" width="16" height="28" strokeWidth="1" />
      <rect x="183" y="235" width="8" height="25" strokeWidth="1" />
      <rect x="193" y="234" width="12" height="26" strokeWidth="1" fill="currentColor" className="opacity-20" />
      <rect x="207" y="235" width="16" height="25" strokeWidth="1" />

      {/* Multi-Tier Bookshelves - Right Wing */}
      <rect x="370" y="200" width="110" height="140" strokeWidth="1.75" fill="#ffffff" />
      <line x1="370" y1="230" x2="480" y2="230" strokeWidth="1.5" />
      <line x1="370" y1="260" x2="480" y2="260" strokeWidth="1.5" />
      <line x1="370" y1="290" x2="480" y2="290" strokeWidth="1.5" />
      <line x1="370" y1="315" x2="480" y2="315" strokeWidth="1.5" />

      {/* Book Spines Right */}
      <rect x="375" y="205" width="10" height="25" strokeWidth="1" />
      <rect x="387" y="202" width="14" height="28" strokeWidth="1" fill="currentColor" className="opacity-20" />
      <rect x="403" y="206" width="7" height="24" strokeWidth="1" />
      <rect x="412" y="204" width="11" height="26" strokeWidth="1" />
      <rect x="425" y="205" width="16" height="25" strokeWidth="1" fill="currentColor" className="opacity-15" />
      <rect x="443" y="203" width="9" height="27" strokeWidth="1" />
      <rect x="454" y="205" width="20" height="25" strokeWidth="1" />

      {/* Grand Central Oak Reading Desk */}
      <polygon points="210,300 390,300 420,360 180,360" strokeWidth="2" fill="#ffffff" />
      <line x1="180" y1="360" x2="420" y2="360" strokeWidth="3" />
      {/* Desk Drawer Lines */}
      <line x1="220" y1="320" x2="380" y2="320" strokeWidth="1.5" />
      <rect x="280" y="325" width="40" height="15" strokeWidth="1" />
      <circle cx="300" cy="332" r="2" fill="currentColor" />

      {/* Brass Banker's Reading Lamp with Shaded Glow */}
      <path d="M300 270 L300 300" strokeWidth="2" />
      <path d="M285 270 C285 260, 315 260, 315 270 Z" strokeWidth="1.5" fill="#fef08a" stroke="#ca8a04" />
      <line x1="270" y1="280" x2="280" y2="295" strokeWidth="1" strokeDasharray="2 2" className="opacity-50" />
      <line x1="330" y1="280" x2="320" y2="295" strokeWidth="1" strokeDasharray="2 2" className="opacity-50" />

      {/* Open Manuscripts & Quill on Desk */}
      {/* Left Open Book */}
      <path d="M225 315 Q240 310 255 315 L255 330 Q240 325 225 330 Z" strokeWidth="1" fill="#ffffff" />
      <path d="M255 315 Q270 310 285 315 L285 330 Q270 325 255 330 Z" strokeWidth="1" fill="#ffffff" />
      {/* Right Book Stack */}
      <rect x="340" y="325" width="35" height="7" strokeWidth="1" fill="#ffffff" />
      <rect x="343" y="318" width="30" height="7" strokeWidth="1" fill="#ffffff" />
      <rect x="347" y="312" width="24" height="6" strokeWidth="1" fill="#ffffff" />

      {/* Architectural Crosshatching Details */}
      <g className="opacity-25" strokeWidth="0.75">
        <line x1="55" y1="170" x2="75" y2="190" />
        <line x1="55" y1="180" x2="75" y2="200" />
        <line x1="55" y1="190" x2="75" y2="210" />
        <line x1="55" y1="200" x2="75" y2="220" />
        <line x1="525" y1="170" x2="545" y2="190" />
        <line x1="525" y1="180" x2="545" y2="200" />
        <line x1="525" y1="190" x2="545" y2="210" />
      </g>

      {/* Ground Floor Tile Crosshatch */}
      <line x1="0" y1="360" x2="600" y2="360" strokeWidth="2" />
      <line x1="50" y1="360" x2="10" y2="380" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="150" y1="360" x2="100" y2="380" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="450" y1="360" x2="500" y2="380" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="550" y1="360" x2="590" y2="380" strokeWidth="1" strokeDasharray="3 3" />
    </svg>
  );
};

// 2. Open Hardcover Book with Botanical Quill & Ribbon Bookmark
export const PencilOpenBookSketch: React.FC<PencilArtProps> = ({ className = 'w-full h-auto', size = 120 }) => {
  return (
    <svg
      viewBox="0 0 160 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ width: size, height: (size * 120) / 160 }}
      stroke="currentColor"
    >
      {/* Book Cover Shadow */}
      <path
        d="M16 96 C45 84, 75 92, 80 96 C85 92, 115 84, 144 96 L140 102 C115 90, 85 98, 80 102 C75 98, 45 90, 20 102 Z"
        fill="currentColor"
        className="opacity-20"
      />
      {/* Hardcover Base */}
      <path
        d="M18 92 C45 80, 75 88, 80 92 C85 88, 115 80, 142 92 L140 38 C115 26, 85 34, 80 38 C75 34, 45 26, 20 38 Z"
        strokeWidth="2"
        fill="#ffffff"
      />
      {/* Left Pages Layer */}
      <path d="M22 88 C46 78, 74 85, 78 88 L78 35 C74 32, 46 25, 22 35 Z" strokeWidth="1.5" fill="#fcfbf9" />
      <path d="M26 84 C48 76, 73 82, 77 84 L77 32 C73 30, 48 24, 26 32 Z" strokeWidth="1.25" fill="#ffffff" />
      {/* Left Lines (Simulated Text) */}
      <line x1="33" y1="40" x2="68" y2="40" strokeWidth="1" strokeDasharray="3 2" className="opacity-60" />
      <line x1="33" y1="46" x2="70" y2="46" strokeWidth="1" strokeDasharray="3 2" className="opacity-60" />
      <line x1="33" y1="52" x2="66" y2="52" strokeWidth="1" strokeDasharray="3 2" className="opacity-60" />
      <line x1="33" y1="58" x2="69" y2="58" strokeWidth="1" strokeDasharray="3 2" className="opacity-60" />
      <line x1="33" y1="64" x2="64" y2="64" strokeWidth="1" strokeDasharray="3 2" className="opacity-60" />
      <line x1="33" y1="70" x2="67" y2="70" strokeWidth="1" strokeDasharray="3 2" className="opacity-60" />

      {/* Right Pages Layer */}
      <path d="M82 88 C86 85, 114 78, 138 88 L138 35 C114 25, 86 32, 82 35 Z" strokeWidth="1.5" fill="#fcfbf9" />
      <path d="M83 84 C87 82, 112 76, 134 84 L134 32 C112 24, 87 30, 83 32 Z" strokeWidth="1.25" fill="#ffffff" />
      {/* Right Lines */}
      <line x1="90" y1="40" x2="125" y2="40" strokeWidth="1" strokeDasharray="3 2" className="opacity-60" />
      <line x1="90" y1="46" x2="127" y2="46" strokeWidth="1" strokeDasharray="3 2" className="opacity-60" />
      <line x1="90" y1="52" x2="124" y2="52" strokeWidth="1" strokeDasharray="3 2" className="opacity-60" />
      <line x1="90" y1="58" x2="126" y2="58" strokeWidth="1" strokeDasharray="3 2" className="opacity-60" />
      <line x1="90" y1="64" x2="120" y2="64" strokeWidth="1" strokeDasharray="3 2" className="opacity-60" />
      <line x1="90" y1="70" x2="125" y2="70" strokeWidth="1" strokeDasharray="3 2" className="opacity-60" />

      {/* Spine Centerfold Shadow */}
      <path d="M78 35 Q80 34 82 35 L82 88 Q80 89 78 88 Z" fill="currentColor" className="opacity-30" />

      {/* Silk Ribbon Bookmark hanging down */}
      <path
        d="M80 35 Q86 65 76 95 L72 110 L78 106 L84 110 L80 95"
        strokeWidth="1.5"
        fill="#f59e0b"
        stroke="#b45309"
      />

      {/* Botanical Scholar Feather Quill */}
      <path
        d="M145 15 C135 25, 120 40, 105 75 C115 65, 128 50, 138 35 Z"
        strokeWidth="1.25"
        fill="#ffffff"
      />
      <path d="M148 10 L102 82" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
};

// 3. Ornate Academic Library Crest / "Ex Libris" Seal
export const PencilLibraryEmblem: React.FC<PencilArtProps> = ({ className = 'w-16 h-16', size = 64 }) => {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ width: size, height: size }}
      stroke="currentColor"
    >
      {/* Outer Double Etched Circle */}
      <circle cx="50" cy="50" r="46" strokeWidth="2" strokeDasharray="1 0" />
      <circle cx="50" cy="50" r="42" strokeWidth="1" strokeDasharray="4 2" />
      <circle cx="50" cy="50" r="38" strokeWidth="1.5" />

      {/* Laurel Wreath Left */}
      <path d="M22 65 C16 48, 24 30, 38 20" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="20" cy="48" r="2.5" strokeWidth="1" fill="#ffffff" />
      <circle cx="24" cy="36" r="2.5" strokeWidth="1" fill="#ffffff" />
      <circle cx="32" cy="26" r="2.5" strokeWidth="1" fill="#ffffff" />

      {/* Laurel Wreath Right */}
      <path d="M78 65 C84 48, 76 30, 62 20" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="80" cy="48" r="2.5" strokeWidth="1" fill="#ffffff" />
      <circle cx="76" cy="36" r="2.5" strokeWidth="1" fill="#ffffff" />
      <circle cx="68" cy="26" r="2.5" strokeWidth="1" fill="#ffffff" />

      {/* Central Torch / Open Book Motif */}
      <path d="M35 56 Q50 50 65 56 L65 70 Q50 64 35 70 Z" strokeWidth="1.5" fill="#ffffff" />
      <line x1="50" y1="52" x2="50" y2="67" strokeWidth="1.5" />

      {/* Torch of Knowledge Flame */}
      <path
        d="M50 30 C45 36, 44 42, 50 48 C56 42, 55 36, 50 30 Z"
        strokeWidth="1.5"
        fill="#f59e0b"
        stroke="#b45309"
      />
      <circle cx="50" cy="40" r="2" fill="#ffffff" />

      {/* Tiny Stars */}
      <path d="M50 16 L51 19 L54 19 L51.5 21 L52.5 24 L50 22 L47.5 24 L48.5 21 L46 19 L49 19 Z" fill="currentColor" />
      <path d="M50 82 L51 84 L53 84 L51.5 85.5 L52 87.5 L50 86 L48 87.5 L48.5 85.5 L47 84 L49 84 Z" fill="currentColor" />
    </svg>
  );
};

// 4. Architectural Drafting Tools (Pencil, Compass & Ruler)
export const PencilDraftingTools: React.FC<PencilArtProps> = ({ className = 'w-full h-auto', size = 80 }) => {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ width: size, height: size }}
      stroke="currentColor"
    >
      {/* Drafting Ruler / Scale */}
      <rect
        x="15"
        y="45"
        width="70"
        height="14"
        rx="2"
        strokeWidth="1.5"
        fill="#ffffff"
        transform="rotate(-25 50 50)"
      />
      {/* Tick Marks on Ruler */}
      <g strokeWidth="1" transform="rotate(-25 50 50)">
        <line x1="20" y1="45" x2="20" y2="50" />
        <line x1="25" y1="45" x2="25" y2="48" />
        <line x1="30" y1="45" x2="30" y2="50" />
        <line x1="35" y1="45" x2="35" y2="48" />
        <line x1="40" y1="45" x2="40" y2="50" />
        <line x1="45" y1="45" x2="45" y2="48" />
        <line x1="50" y1="45" x2="50" y2="51" />
        <line x1="55" y1="45" x2="55" y2="48" />
        <line x1="60" y1="45" x2="60" y2="50" />
        <line x1="65" y1="45" x2="65" y2="48" />
        <line x1="70" y1="45" x2="70" y2="50" />
        <line x1="75" y1="45" x2="75" y2="48" />
        <line x1="80" y1="45" x2="80" y2="50" />
      </g>

      {/* Hexagonal Drafting Pencil */}
      <g transform="rotate(35 50 50)">
        <rect x="18" y="47" width="60" height="6" strokeWidth="1.5" fill="#f59e0b" stroke="#b45309" />
        <line x1="18" y1="49" x2="78" y2="49" strokeWidth="0.75" stroke="#b45309" />
        <line x1="18" y1="51" x2="78" y2="51" strokeWidth="0.75" stroke="#b45309" />
        {/* Metal Ferrule & Eraser */}
        <rect x="12" y="47" width="6" height="6" strokeWidth="1.25" fill="#e2e8f0" stroke="#475569" />
        <path d="M8 47 L12 47 L12 53 L8 53 Q6 50 8 47 Z" strokeWidth="1" fill="#f43f5e" stroke="#be123c" />
        {/* Sharpened Wood & Graphite Tip */}
        <polygon points="78,47 88,50 78,53" strokeWidth="1.25" fill="#fef3c7" stroke="#b45309" />
        <polygon points="85,49 88,50 85,51" fill="#0f172a" />
      </g>

      {/* Precision Compass Pivot */}
      <circle cx="50" cy="50" r="4" strokeWidth="1.5" fill="#ffffff" />
      <circle cx="50" cy="50" r="1.5" fill="currentColor" />
    </svg>
  );
};

// 5. Classic Ornate Drafting Corner Flairs
export const PencilCornerFlourish: React.FC<{ position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'; className?: string }> = ({
  position = 'top-left',
  className = 'w-6 h-6 text-black'
}) => {
  const getTransform = () => {
    switch (position) {
      case 'top-right':
        return 'rotate(90deg)';
      case 'bottom-right':
        return 'rotate(180deg)';
      case 'bottom-left':
        return 'rotate(270deg)';
      default:
        return 'none';
    }
  };

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ transform: getTransform() }}
      stroke="currentColor"
    >
      <path d="M2 38 L2 6 C2 3.8, 3.8 2, 6 2 L38 2" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M6 32 L6 10 C6 7.8, 7.8 6, 10 6 L32 6" strokeWidth="1.5" strokeDasharray="3 2" />
      <circle cx="12" cy="12" r="3" strokeWidth="1.5" fill="#ffffff" />
      <line x1="2" y1="2" x2="16" y2="16" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  );
};

// 6. Hand-Stamped Archival Badge Stamp
export const PencilStampBadge: React.FC<{ text: string; subtext?: string; color?: string }> = ({
  text,
  subtext,
  color = 'border-black text-black bg-amber-50'
}) => {
  return (
    <div
      className={`inline-flex flex-col items-center justify-center px-3 py-1.5 rounded-lg border-2 border-dashed shadow-xs select-none ${color}`}
      style={{ transform: 'rotate(-1.5deg)' }}
    >
      <span className="text-[10px] font-mono font-black uppercase tracking-widest">{text}</span>
      {subtext && (
        <span className="text-[8px] font-mono font-bold tracking-tighter opacity-80">{subtext}</span>
      )}
    </div>
  );
};
