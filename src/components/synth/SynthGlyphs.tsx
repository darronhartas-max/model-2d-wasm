import React from 'react';

interface GlyphProps {
  className?: string;
}

export const SawGlyph: React.FC<GlyphProps> = ({ className = 'w-6 h-4' }) => (
  <svg viewBox="0 0 28 18" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2 14L12 3V14L22 3V14L26 10" />
  </svg>
);

export const PulseGlyph: React.FC<GlyphProps> = ({ className = 'w-6 h-4' }) => (
  <svg viewBox="0 0 28 18" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2 14V4H10V14H18V4H26V14" />
  </svg>
);

export const TriangleGlyph: React.FC<GlyphProps> = ({ className = 'w-6 h-4' }) => (
  <svg viewBox="0 0 28 18" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2 10L8 3L16 15L22 3L26 10" />
  </svg>
);

export const SineGlyph: React.FC<GlyphProps> = ({ className = 'w-6 h-4' }) => (
  <svg viewBox="0 0 28 18" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2 9C4.5 2 8.5 2 11 9C13.5 16 17.5 16 20 9C21.5 5 24 5 26 9" />
  </svg>
);

export const DirtGlyph: React.FC<GlyphProps> = ({ className = 'w-6 h-4' }) => (
  <svg viewBox="0 0 28 18" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2 14L6 4H10L12 9L16 4H20L22 14L26 8" />
  </svg>
);

export const LfoGlyph: React.FC<GlyphProps> = ({ className = 'w-7 h-5' }) => (
  <svg viewBox="0 0 32 22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2 11C5 3 9 3 12 11C15 19 19 19 22 11C24 6 27 6 30 11" />
    <line x1="2" y1="11" x2="30" y2="11" strokeOpacity="0.35" strokeWidth="1.2" />
  </svg>
);

export const FilterSlopeGlyph: React.FC<GlyphProps> = ({ className = 'w-7 h-5' }) => (
  <svg viewBox="0 0 32 22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2 7H14C17 7 18.5 4 20 6C22 9 24 18 30 18" />
    <line x1="2" y1="18" x2="30" y2="18" strokeOpacity="0.35" strokeWidth="1.2" />
  </svg>
);

export const EnvelopeGlyph: React.FC<GlyphProps> = ({ className = 'w-7 h-5' }) => (
  <svg viewBox="0 0 32 22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2 18L8 4L14 11H22L30 18" />
    <line x1="2" y1="18" x2="30" y2="18" strokeOpacity="0.35" strokeWidth="1.2" />
  </svg>
);

export const MixerGlyph: React.FC<GlyphProps> = ({ className = 'w-7 h-5' }) => (
  <svg viewBox="0 0 32 22" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M5 18V8M12 18V4M19 18V10M26 18V6" />
    <circle cx="5" cy="6" r="1.5" />
    <circle cx="19" cy="8" r="1.5" />
  </svg>
);

export const SpeakerGlyph: React.FC<GlyphProps> = ({ className = 'w-7 h-5' }) => (
  <svg viewBox="0 0 32 22" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 8H9L15 3V19L9 14H4V8Z" />
    <path d="M19 7.5C20.8 9.2 20.8 12.8 19 14.5" />
    <path d="M22.5 4.5C25.8 7.8 25.8 14.2 22.5 17.5" />
  </svg>
);
