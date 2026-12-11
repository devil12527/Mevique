import React from 'react';

export type RainTheme = 'sakura' | 'butterflies' | 'hearts' | 'starlight';

export const RAIN_THEMES: { id: RainTheme; label: string }[] = [
  { id: 'sakura', label: 'Sakura' },
  { id: 'butterflies', label: 'Butterflies' },
  { id: 'hearts', label: 'Hearts' },
  { id: 'starlight', label: 'Moonlight' },
];

interface FlowerRainProps {
  enabled: boolean;
  theme?: RainTheme;
}

interface DropSpec {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  opacity: number;
  variant: number;
  color: string;
  accentColor: string;
}

const DROPS: DropSpec[] = [
  { id: 1, left: '3%', size: 20, duration: '15s', delay: '-2s', sway: '26px', opacity: 0.65, variant: 0, color: '#F6B2CA', accentColor: '#8E1742' },
  { id: 2, left: '8%', size: 16, duration: '19s', delay: '-11s', sway: '-22px', opacity: 0.56, variant: 1, color: '#EA7CA3', accentColor: '#C89B48' },
  { id: 3, left: '14%', size: 22, duration: '17s', delay: '-6s', sway: '30px', opacity: 0.60, variant: 2, color: '#F9C9DA', accentColor: '#D8B15E' },
  { id: 4, left: '19%', size: 14, duration: '16s', delay: '-3s', sway: '14px', opacity: 0.58, variant: 3, color: '#E8B86B', accentColor: '#FFFFFF' },
  { id: 5, left: '24%', size: 18, duration: '14s', delay: '-9s', sway: '-24px', opacity: 0.58, variant: 0, color: '#C5A3E6', accentColor: '#7B529E' },
  { id: 6, left: '29%', size: 14, duration: '21s', delay: '-4s', sway: '18px', opacity: 0.50, variant: 1, color: '#E26D96', accentColor: '#C89B48' },
  { id: 7, left: '34%', size: 21, duration: '16s', delay: '-14s', sway: '-28px', opacity: 0.56, variant: 0, color: '#FAD5E2', accentColor: '#9E214F' },
  { id: 8, left: '40%', size: 18, duration: '18s', delay: '-7s', sway: '22px', opacity: 0.54, variant: 2, color: '#F29AB7', accentColor: '#D8B15E' },
  { id: 9, left: '46%', size: 15, duration: '15s', delay: '-1s', sway: '-16px', opacity: 0.52, variant: 1, color: '#F7BED2', accentColor: '#C89B48' },
  { id: 10, left: '51%', size: 22, duration: '20s', delay: '-12s', sway: '32px', opacity: 0.58, variant: 0, color: '#F5ACC5', accentColor: '#8E1742' },
  { id: 11, left: '56%', size: 13, duration: '17s', delay: '-8s', sway: '-12px', opacity: 0.56, variant: 3, color: '#DDA8E0', accentColor: '#FFFFFF' },
  { id: 12, left: '60%', size: 17, duration: '14s', delay: '-5s', sway: '-25px', opacity: 0.58, variant: 2, color: '#FCE2EB', accentColor: '#D8B15E' },
  { id: 13, left: '65%', size: 15, duration: '18s', delay: '-15s', sway: '20px', opacity: 0.52, variant: 1, color: '#E57AA0', accentColor: '#C89B48' },
  { id: 14, left: '70%', size: 22, duration: '16s', delay: '-8s', sway: '-30px', opacity: 0.62, variant: 0, color: '#F4A3BF', accentColor: '#8E1742' },
  { id: 15, left: '76%', size: 18, duration: '22s', delay: '-3s', sway: '24px', opacity: 0.54, variant: 2, color: '#C8B0EC', accentColor: '#7B529E' },
  { id: 16, left: '81%', size: 15, duration: '15s', delay: '-10s', sway: '-18px', opacity: 0.52, variant: 1, color: '#EE8EB0', accentColor: '#C89B48' },
  { id: 17, left: '86%', size: 20, duration: '17s', delay: '-13s', sway: '26px', opacity: 0.58, variant: 0, color: '#F8C1D4', accentColor: '#8E1742' },
  { id: 18, left: '91%', size: 14, duration: '18s', delay: '-5s', sway: '-15px', opacity: 0.54, variant: 3, color: '#E8B86B', accentColor: '#FFFFFF' },
  { id: 19, left: '95%', size: 17, duration: '19s', delay: '-6s', sway: '-22px', opacity: 0.56, variant: 2, color: '#FADCE7', accentColor: '#D8B15E' },
  { id: 20, left: '11%', size: 18, duration: '23s', delay: '-17s', sway: '19px', opacity: 0.50, variant: 0, color: '#F3A8C2', accentColor: '#8E1742' },
];

function SparkleSvg({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
        fill={color}
        stroke="#FFF7EA"
        strokeWidth="0.6"
      />
    </svg>
  );
}

function SakuraGraphic({ drop }: { drop: DropSpec }) {
  if (drop.variant === 3) {
    return <SparkleSvg size={drop.size} color={drop.color} />;
  }
  if (drop.variant === 1) {
    return (
      <svg width={drop.size} height={drop.size} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2C16.8 6.2 19 11.6 16.5 17.2C14.8 20.6 10.2 21.5 7.8 18.5C5.2 15.2 6.8 8.2 12 2Z"
          fill={drop.color}
          stroke="#D35D87"
          strokeWidth="0.6"
        />
        <path
          d="M12 5C12.3 9.5 12 13.5 11.2 17"
          stroke="#FFF3F7"
          strokeWidth="0.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (drop.variant === 2) {
    return (
      <svg width={drop.size} height={drop.size} viewBox="0 0 28 28" fill="none">
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <path
            key={angle}
            d="M14 14C11.5 10.5 11.5 5.8 14 3.5C16.5 5.8 16.5 10.5 14 14Z"
            fill={drop.color}
            stroke="#D67C9B"
            strokeWidth="0.5"
            transform={`rotate(${angle} 14 14)`}
          />
        ))}
        <circle cx="14" cy="14" r="3" fill={drop.accentColor} />
      </svg>
    );
  }
  return (
    <svg width={drop.size} height={drop.size} viewBox="0 0 28 28" fill="none">
      {[0, 72, 144, 216, 288].map((angle) => (
        <path
          key={angle}
          d="M14 14C11 10.5 10 5.8 12.6 4.2C13.3 3.8 13.8 4.4 14 5.1C14.2 4.4 14.7 3.8 15.4 4.2C18 5.8 17 10.5 14 14Z"
          fill={drop.color}
          stroke="#D46B91"
          strokeWidth="0.5"
          transform={`rotate(${angle} 14 14)`}
        />
      ))}
      <circle cx="14" cy="14" r="2.3" fill={drop.accentColor} />
    </svg>
  );
}

function ButterflyGraphic({ drop }: { drop: DropSpec }) {
  if (drop.variant === 3) {
    return <SparkleSvg size={drop.size} color={drop.color} />;
  }
  if (drop.variant === 2) {
    // Cozy pastel mini cloud
    return (
      <svg width={drop.size + 4} height={drop.size} viewBox="0 0 32 22" fill="none">
        <path
          d="M8 19h16a5 5 0 0 0 .8-9.9A6.5 6.5 0 0 0 12.4 7 4.8 4.8 0 0 0 8 19Z"
          fill="#FFFFFF"
          stroke="#E7C9DA"
          strokeWidth="1.2"
        />
      </svg>
    );
  }
  // Cute pastel butterfly
  return (
    <svg width={drop.size + 2} height={drop.size + 2} viewBox="0 0 28 28" fill="none">
      <path
        d="M14 14C10 6 3 6.5 4.2 12.5C5 16 10.5 16.2 14 14Z"
        fill={drop.color}
        stroke="#B9739D"
        strokeWidth="0.6"
      />
      <path
        d="M14 14C18 6 25 6.5 23.8 12.5C23 16 17.5 16.2 14 14Z"
        fill={drop.color}
        stroke="#B9739D"
        strokeWidth="0.6"
      />
      <path
        d="M14 14.5C10.5 16 7 21.5 10.2 22.8C12.2 23.6 13.6 19.5 14 14.5Z"
        fill="#FAD6E4"
        stroke="#B9739D"
        strokeWidth="0.6"
      />
      <path
        d="M14 14.5C17.5 16 21 21.5 17.8 22.8C15.8 23.6 14.4 19.5 14 14.5Z"
        fill="#FAD6E4"
        stroke="#B9739D"
        strokeWidth="0.6"
      />
      <rect x="13.2" y="10" width="1.6" height="9" rx="0.8" fill="#6F3E63" />
    </svg>
  );
}

function HeartsGraphic({ drop }: { drop: DropSpec }) {
  if (drop.variant === 3) {
    return <SparkleSvg size={drop.size} color={drop.color} />;
  }
  if (drop.variant === 2) {
    // Cozy pastel ribbon bow
    return (
      <svg width={drop.size + 2} height={drop.size} viewBox="0 0 28 22" fill="none">
        <path
          d="M14 11L5 5.5C3.5 8 3.5 14 5 16.5L14 11ZM14 11L23 5.5C24.5 8 24.5 14 23 16.5L14 11Z"
          fill={drop.color}
          stroke="#C85A85"
          strokeWidth="0.8"
        />
        <circle cx="14" cy="11" r="2.4" fill="#FFF3F7" stroke="#C85A85" strokeWidth="0.8" />
      </svg>
    );
  }
  return (
    <svg width={drop.size} height={drop.size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 20.5C12 20.5 4 14.8 4 8.8C4 6 6.2 4 8.7 4C10.3 4 11.4 4.9 12 6C12.6 4.9 13.7 4 15.3 4C17.8 4 20 6 20 8.8C20 14.8 12 20.5 12 20.5Z"
        fill={drop.color}
        stroke="#CE6089"
        strokeWidth="0.6"
      />
    </svg>
  );
}

function StarlightGraphic({ drop }: { drop: DropSpec }) {
  if (drop.variant === 0 || drop.variant === 2) {
    // Crescent moon
    return (
      <svg width={drop.size} height={drop.size} viewBox="0 0 24 24" fill="none">
        <path
          d="M17.8 14.8A7.2 7.2 0 0 1 9.2 6.2a7.5 7.5 0 1 0 8.6 8.6Z"
          fill="#F5D382"
          stroke="#C69742"
          strokeWidth="0.6"
        />
      </svg>
    );
  }
  if (drop.variant === 1) {
    // Pastel dewdrop
    return (
      <svg width={drop.size} height={drop.size} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3C12 3 6.5 10.5 6.5 14.8A5.5 5.5 0 0 0 17.5 14.8C17.5 10.5 12 3 12 3Z"
          fill="#C9D7F8"
          stroke="#7E97D8"
          strokeWidth="0.7"
        />
      </svg>
    );
  }
  return <SparkleSvg size={drop.size + 1} color="#E9C370" />;
}

export const FlowerRain: React.FC<FlowerRainProps> = ({
  enabled,
  theme = 'sakura',
}) => {
  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden select-none"
    >
      {DROPS.map((drop) => (
        <div
          key={`${theme}-${drop.id}`}
          className="animate-flower-fall absolute -top-8"
          style={
            {
              left: drop.left,
              '--fall-duration': drop.duration,
              '--fall-delay': drop.delay,
              '--sway-x': drop.sway,
              '--flower-opacity': drop.opacity,
            } as React.CSSProperties
          }
        >
          {theme === 'butterflies' ? (
            <ButterflyGraphic drop={drop} />
          ) : theme === 'hearts' ? (
            <HeartsGraphic drop={drop} />
          ) : theme === 'starlight' ? (
            <StarlightGraphic drop={drop} />
          ) : (
            <SakuraGraphic drop={drop} />
          )}
        </div>
      ))}
    </div>
  );
};
