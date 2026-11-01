import React from 'react';

export type ElementType =
  | 'Electric'
  | 'Fire'
  | 'Water'
  | 'Grass'
  | 'Psychic'
  | 'Ghost'
  | 'Fairy'
  | 'Normal'
  | 'Dragon'
  | 'Ice'
  | 'Fighting'
  | 'Dark';

export interface PokemonSpecies {
  id: number;
  dexId: number;
  dexNumber: string;
  name: string;
  type: ElementType;
  typeVi: string;
  bgTint: string;
  borderTint: string;
  accentHex: string;
  secondaryHex: string;
  featureTag: string;
  renderSvg: () => React.ReactNode;
}

export const ELEMENT_LABELS: Record<ElementType, { label: string; color: string }> = {
  Electric: { label: 'Điện', color: '#F59E0B' },
  Fire: { label: 'Lửa', color: '#EF4444' },
  Water: { label: 'Nước', color: '#0EA5E9' },
  Grass: { label: 'Cỏ', color: '#10B981' },
  Psychic: { label: 'Tâm Linh', color: '#EC4899' },
  Ghost: { label: 'Ma', color: '#8B5CF6' },
  Fairy: { label: 'Tiên', color: '#F472B6' },
  Normal: { label: 'Thường', color: '#64748B' },
  Dragon: { label: 'Rồng', color: '#6366F1' },
  Ice: { label: 'Băng', color: '#06B6D4' },
  Fighting: { label: 'Giác Đấu', color: '#D97706' },
  Dark: { label: 'Bóng Tối', color: '#334155' },
};

export const POKEMON_SPECIES: PokemonSpecies[] = [
  {
    id: 1,
    dexId: 25,
    dexNumber: '#025',
    name: 'Pikachu',
    type: 'Electric',
    typeVi: 'Hệ Điện',
    bgTint: '#FEF08A',
    borderTint: '#EAB308',
    accentHex: '#F59E0B',
    secondaryHex: '#EF4444',
    featureTag: 'Chuột Điện Phóng Sét',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M16 26 L8 6 L24 18 Z" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M8 6 L13 13 L18 11 Z" fill="#1E293B" />
        <path d="M48 26 L56 6 L40 18 Z" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M56 6 L51 13 L46 11 Z" fill="#1E293B" />
        <ellipse cx="32" cy="36" rx="19" ry="17" fill="#FACC15" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="19" cy="40" r="4.5" fill="#EF4444" />
        <circle cx="45" cy="40" r="4.5" fill="#EF4444" />
        <circle cx="24" cy="33" r="3.2" fill="#1E293B" />
        <circle cx="25" cy="31.8" r="1.1" fill="#FFFFFF" />
        <circle cx="40" cy="33" r="3.2" fill="#1E293B" />
        <circle cx="41" cy="31.8" r="1.1" fill="#FFFFFF" />
        <polygon points="32,36 30.5,38 33.5,38" fill="#1E293B" />
        <path d="M27 41 Q29.5 43.5 32 41 Q34.5 43.5 37 41" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 2,
    dexId: 1,
    dexNumber: '#001',
    name: 'Bulbasaur',
    type: 'Grass',
    typeVi: 'Hệ Cỏ',
    bgTint: '#BBF7D0',
    borderTint: '#22C55E',
    accentHex: '#10B981',
    secondaryHex: '#059669',
    featureTag: 'Hạt Giống Lưng Xanh',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M18 26 C18 10 46 10 46 26 Z" fill="#10B981" stroke="#1E293B" strokeWidth="2.2" />
        <path d="M32 11 C28 18 28 24 32 26 C36 24 36 18 32 11 Z" fill="#059669" />
        <polygon points="15,28 13,18 23,23" fill="#4ADE80" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="49,28 51,18 41,23" fill="#4ADE80" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <ellipse cx="32" cy="37" rx="20" ry="15" fill="#4ADE80" stroke="#1E293B" strokeWidth="2.4" />
        <polygon points="30,26 35,25 33,30" fill="#15803D" />
        <polygon points="21,29 25,27 24,31" fill="#15803D" />
        <ellipse cx="23" cy="36" rx="3.2" ry="3.8" fill="#DC2626" />
        <circle cx="24" cy="34.5" r="1.2" fill="#FFFFFF" />
        <ellipse cx="41" cy="36" rx="3.2" ry="3.8" fill="#DC2626" />
        <circle cx="42" cy="34.5" r="1.2" fill="#FFFFFF" />
        <path d="M24 43 Q32 47 40 43" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        <polygon points="26,43.5 27.5,46 29,44" fill="#FFFFFF" />
        <polygon points="38,43.5 36.5,46 35,44" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 3,
    dexId: 4,
    dexNumber: '#004',
    name: 'Charmander',
    type: 'Fire',
    typeVi: 'Hệ Lửa',
    bgTint: '#FED7AA',
    borderTint: '#F97316',
    accentHex: '#F97316',
    secondaryHex: '#EF4444',
    featureTag: 'Kỳ Nhông Đuôi Lửa',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M48 34 C58 24 58 14 51 10 C50 16 45 18 46 26 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2" />
        <path d="M50 30 C55 24 54 18 51 15 C50 19 48 22 48 27 Z" fill="#FACC15" />
        <ellipse cx="30" cy="35" rx="18" ry="17" fill="#FB923C" stroke="#1E293B" strokeWidth="2.4" />
        <path d="M18 44 Q30 52 42 44 Q36 51 30 51 Q24 51 18 44 Z" fill="#FEF08A" />
        <ellipse cx="22" cy="33" rx="3.2" ry="3.8" fill="#0F172A" />
        <circle cx="23" cy="31.5" r="1.2" fill="#FFFFFF" />
        <ellipse cx="38" cy="33" rx="3.2" ry="3.8" fill="#0F172A" />
        <circle cx="39" cy="31.5" r="1.2" fill="#FFFFFF" />
        <circle cx="28" cy="37" r="1" fill="#1E293B" />
        <circle cx="32" cy="37" r="1" fill="#1E293B" />
        <path d="M23 41 Q30 46 37 41" fill="#EF4444" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 4,
    dexId: 7,
    dexNumber: '#007',
    name: 'Squirtle',
    type: 'Water',
    typeVi: 'Hệ Nước',
    bgTint: '#BAE6FD',
    borderTint: '#0284C7',
    accentHex: '#0EA5E9',
    secondaryHex: '#0284C7',
    featureTag: 'Rùa Nhỏ Phun Nước',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <circle cx="32" cy="36" r="20" fill="#B45309" stroke="#1E293B" strokeWidth="2.2" />
        <ellipse cx="32" cy="35" rx="18" ry="16.5" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.4" />
        <ellipse cx="23" cy="32" rx="3.4" ry="4" fill="#1E293B" />
        <circle cx="24" cy="30.5" r="1.3" fill="#FFFFFF" />
        <ellipse cx="41" cy="32" rx="3.4" ry="4" fill="#1E293B" />
        <circle cx="42" cy="30.5" r="1.3" fill="#FFFFFF" />
        <ellipse cx="17" cy="37" rx="2.8" ry="1.8" fill="#F472B6" opacity="0.7" />
        <ellipse cx="47" cy="37" rx="2.8" ry="1.8" fill="#F472B6" opacity="0.7" />
        <path d="M24 41 Q28 39 32 41 Q36 39 40 41" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 5,
    dexId: 133,
    dexNumber: '#133',
    name: 'Eevee',
    type: 'Normal',
    typeVi: 'Hệ Thường',
    bgTint: '#FDE68A',
    borderTint: '#B45309',
    accentHex: '#D97706',
    secondaryHex: '#92400E',
    featureTag: 'Cáo Tiến Hóa Đa Hệ',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M17 26 L9 7 L26 19 Z" fill="#B45309" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M13 11 L18 22 L23 19 Z" fill="#78350F" />
        <path d="M47 26 L55 7 L38 19 Z" fill="#B45309" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M51 11 L46 22 L41 19 Z" fill="#78350F" />
        <path d="M14 44 L19 54 L26 49 L32 56 L38 49 L45 54 L50 44 Z" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="32" cy="34" rx="16.5" ry="14.5" fill="#D97706" stroke="#1E293B" strokeWidth="2.4" />
        <ellipse cx="24" cy="33" rx="3" ry="3.6" fill="#451A03" />
        <circle cx="25" cy="31.5" r="1.2" fill="#FFFFFF" />
        <ellipse cx="40" cy="33" rx="3" ry="3.6" fill="#451A03" />
        <circle cx="41" cy="31.5" r="1.2" fill="#FFFFFF" />
        <polygon points="32,36 30.5,38 33.5,38" fill="#1E293B" />
        <path d="M28 40 Q32 42.5 36 40" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 6,
    dexId: 39,
    dexNumber: '#039',
    name: 'Jigglypuff',
    type: 'Fairy',
    typeVi: 'Hệ Tiên',
    bgTint: '#FBCFE8',
    borderTint: '#EC4899',
    accentHex: '#EC4899',
    secondaryHex: '#DB2777',
    featureTag: 'Khúc Hát Ru Ngủ',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <polygon points="15,25 14,11 26,18" fill="#F9A8D4" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="17,22 16,14 23,18" fill="#1E293B" />
        <polygon points="49,25 50,11 38,18" fill="#F9A8D4" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="47,22 48,14 41,18" fill="#1E293B" />
        <circle cx="32" cy="36" r="19" fill="#F9A8D4" stroke="#1E293B" strokeWidth="2.4" />
        <path d="M29 17 C36 14 39 22 33 25 C29 27 27 23 31 22" fill="#F472B6" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="23" cy="35" r="5" fill="#0D9488" stroke="#1E293B" strokeWidth="1.8" />
        <circle cx="24.5" cy="33.5" r="1.8" fill="#FFFFFF" />
        <circle cx="41" cy="35" r="5" fill="#0D9488" stroke="#1E293B" strokeWidth="1.8" />
        <circle cx="42.5" cy="33.5" r="1.8" fill="#FFFFFF" />
        <path d="M29 43 Q32 45.5 35 43" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 7,
    dexId: 52,
    dexNumber: '#052',
    name: 'Meowth',
    type: 'Normal',
    typeVi: 'Hệ Thường',
    bgTint: '#F5F5F4',
    borderTint: '#A8A29E',
    accentHex: '#EAB308',
    secondaryHex: '#CA8A04',
    featureTag: 'Mèo Đồng Xu Vàng',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <polygon points="15,27 12,12 25,19" fill="#1E293B" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        <polygon points="49,27 52,12 39,19" fill="#1E293B" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        <line x1="6" y1="34" x2="15" y2="36" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="6" y1="40" x2="15" y2="40" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="58" y1="34" x2="49" y2="36" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="58" y1="40" x2="49" y2="40" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="32" cy="36" rx="17.5" ry="15.5" fill="#FEF08A" stroke="#1E293B" strokeWidth="2.4" />
        <ellipse cx="32" cy="24" rx="4.5" ry="6.5" fill="#F59E0B" stroke="#1E293B" strokeWidth="2" />
        <line x1="32" y1="20" x2="32" y2="28" stroke="#FEF08A" strokeWidth="1.6" />
        <ellipse cx="23" cy="35" rx="3" ry="3.8" fill="#1E293B" />
        <circle cx="24" cy="33.5" r="1.1" fill="#FFFFFF" />
        <ellipse cx="41" cy="35" rx="3" ry="3.8" fill="#1E293B" />
        <circle cx="42" cy="33.5" r="1.1" fill="#FFFFFF" />
        <path d="M24 43 Q32 47 40 43" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 8,
    dexId: 54,
    dexNumber: '#054',
    name: 'Psyduck',
    type: 'Water',
    typeVi: 'Hệ Nước',
    bgTint: '#FEF9C3',
    borderTint: '#CA8A04',
    accentHex: '#F59E0B',
    secondaryHex: '#0EA5E9',
    featureTag: 'Vịt Đau Đầu Tâm Linh',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M32 16 L32 8 M28 17 L24 10 M36 17 L40 10" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="32" cy="34" rx="18" ry="17" fill="#FACC15" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="23" cy="30" r="4.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
        <circle cx="23" cy="30" r="1.4" fill="#1E293B" />
        <circle cx="41" cy="30" r="4.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
        <circle cx="41" cy="30" r="1.4" fill="#1E293B" />
        <ellipse cx="32" cy="42" rx="11" ry="6.5" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.2" />
        <circle cx="29" cy="40.5" r="1" fill="#1E293B" />
        <circle cx="35" cy="40.5" r="1" fill="#1E293B" />
      </svg>
    ),
  },
  {
    id: 9,
    dexId: 143,
    dexNumber: '#143',
    name: 'Snorlax',
    type: 'Normal',
    typeVi: 'Hệ Thường',
    bgTint: '#CCFBF1',
    borderTint: '#0D9488',
    accentHex: '#0F766E',
    secondaryHex: '#1E293B',
    featureTag: 'Khổng Lồ Ngủ Ngày',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <polygon points="15,24 13,12 24,18" fill="#115E59" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="49,24 51,12 40,18" fill="#115E59" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <ellipse cx="32" cy="36" rx="21" ry="17.5" fill="#115E59" stroke="#1E293B" strokeWidth="2.4" />
        <path d="M16 36 C16 24 48 24 48 36 C48 47 40 51 32 51 C24 51 16 47 16 36 Z" fill="#FEF3C7" />
        <path d="M20 33 Q24 31 28 33" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M36 33 Q40 31 44 33" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M24 42 Q32 45 40 42" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        <polygon points="26,42.5 27.5,39.5 29,43" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1" />
        <polygon points="38,42.5 36.5,39.5 35,43" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1" />
      </svg>
    ),
  },
  {
    id: 10,
    dexId: 94,
    dexNumber: '#094',
    name: 'Gengar',
    type: 'Ghost',
    typeVi: 'Hệ Ma',
    bgTint: '#DDD6FE',
    borderTint: '#7C3AED',
    accentHex: '#7C3AED',
    secondaryHex: '#DC2626',
    featureTag: 'Bóng Ma Tinh Quái',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M13 28 L9 12 L23 20 L28 13 L32 19 L36 13 L41 20 L55 12 L51 28 Z" fill="#6D28D9" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <ellipse cx="32" cy="37" rx="19.5" ry="16.5" fill="#7C3AED" stroke="#1E293B" strokeWidth="2.4" />
        <path d="M19 30 L29 34 L21 36 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="1.8" />
        <path d="M45 30 L35 34 L43 36 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="1.8" />
        <path d="M20 41 Q32 51 44 41 Q32 43 20 41 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
        <line x1="26" y1="42" x2="26" y2="46" stroke="#1E293B" strokeWidth="1.6" />
        <line x1="32" y1="42.5" x2="32" y2="47" stroke="#1E293B" strokeWidth="1.6" />
        <line x1="38" y1="42" x2="38" y2="46" stroke="#1E293B" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    id: 11,
    dexId: 151,
    dexNumber: '#151',
    name: 'Mew',
    type: 'Psychic',
    typeVi: 'Hệ Tâm Linh',
    bgTint: '#FCE7F3',
    borderTint: '#DB2777',
    accentHex: '#EC4899',
    secondaryHex: '#38BDF8',
    featureTag: 'Huyền Thoại Khởi Nguyên',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M46 46 C58 40 58 18 46 14" fill="none" stroke="#F472B6" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="45" cy="14" rx="4" ry="2.5" fill="#F472B6" stroke="#1E293B" strokeWidth="1.8" />
        <polygon points="17,26 14,13 26,20" fill="#F9A8D4" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="45,26 48,13 36,20" fill="#F9A8D4" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <ellipse cx="31" cy="35" rx="16.5" ry="15" fill="#F9A8D4" stroke="#1E293B" strokeWidth="2.4" />
        <ellipse cx="23" cy="34" rx="3.4" ry="4.2" fill="#0284C7" />
        <circle cx="24" cy="32.5" r="1.4" fill="#FFFFFF" />
        <ellipse cx="39" cy="34" rx="3.4" ry="4.2" fill="#0284C7" />
        <circle cx="40" cy="32.5" r="1.4" fill="#FFFFFF" />
        <path d="M28 41 Q31 43.5 34 41" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 12,
    dexId: 175,
    dexNumber: '#175',
    name: 'Togepi',
    type: 'Fairy',
    typeVi: 'Hệ Tiên',
    bgTint: '#FFFBEB',
    borderTint: '#F59E0B',
    accentHex: '#F59E0B',
    secondaryHex: '#EF4444',
    featureTag: 'Trứng Hạnh Phúc',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M16 32 L14 18 L24 23 L32 12 L40 23 L50 18 L48 32 Z" fill="#FDE047" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="32" cy="32" r="15" fill="#FDE047" stroke="#1E293B" strokeWidth="2.2" />
        <circle cx="25" cy="29" r="2.4" fill="#1E293B" />
        <circle cx="39" cy="29" r="2.4" fill="#1E293B" />
        <ellipse cx="20" cy="32" rx="2.5" ry="1.5" fill="#F472B6" />
        <ellipse cx="44" cy="32" rx="2.5" ry="1.5" fill="#F472B6" />
        <path d="M14 35 L21 40 L27 34 L32 40 L37 34 L43 40 L50 35 C50 49 42 55 32 55 C22 55 14 49 14 35 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
        <polygon points="22,44 26,50 19,50" fill="#EF4444" />
        <polygon points="41,44 45,50 38,50" fill="#0EA5E9" />
        <polygon points="32,43 35,49 29,49" fill="#EF4444" />
      </svg>
    ),
  },
  {
    id: 13,
    dexId: 258,
    dexNumber: '#258',
    name: 'Mudkip',
    type: 'Water',
    typeVi: 'Hệ Nước',
    bgTint: '#E0F2FE',
    borderTint: '#0369A1',
    accentHex: '#0284C7',
    secondaryHex: '#F97316',
    featureTag: 'Cá Thòi Lòi Nước',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M29 20 L32 6 L37 20 Z" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="14,34 6,29 10,37 5,42 14,41" fill="#FB923C" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        <polygon points="50,34 58,29 54,37 59,42 50,41" fill="#FB923C" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="32" cy="36" rx="17.5" ry="15" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.4" />
        <path d="M18 41 Q32 50 46 41 Q39 50 32 50 Q25 50 18 41 Z" fill="#BAE6FD" />
        <circle cx="24" cy="34" r="3" fill="#1E293B" />
        <circle cx="25" cy="32.8" r="1.1" fill="#FFFFFF" />
        <circle cx="40" cy="34" r="3" fill="#1E293B" />
        <circle cx="41" cy="32.8" r="1.1" fill="#FFFFFF" />
        <path d="M27 42 Q32 45 37 42" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 14,
    dexId: 255,
    dexNumber: '#255',
    name: 'Torchic',
    type: 'Fire',
    typeVi: 'Hệ Lửa',
    bgTint: '#FFEDD5',
    borderTint: '#EA580C',
    accentHex: '#F97316',
    secondaryHex: '#FACC15',
    featureTag: 'Gà Con Ấm Áp',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M26 21 C22 10 28 8 30 18 C32 7 38 7 35 18 C40 10 44 13 38 21 Z" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="32" cy="37" r="17" fill="#FB923C" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="23" cy="35" r="3.2" fill="#1E293B" />
        <circle cx="24" cy="33.8" r="1.2" fill="#FFFFFF" />
        <circle cx="41" cy="35" r="3.2" fill="#1E293B" />
        <circle cx="42" cy="33.8" r="1.2" fill="#FFFFFF" />
        <polygon points="32,37 28,41 32,45 36,41" fill="#FDE047" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 15,
    dexId: 252,
    dexNumber: '#252',
    name: 'Treecko',
    type: 'Grass',
    typeVi: 'Hệ Cỏ',
    bgTint: '#DCFCE7',
    borderTint: '#16A34A',
    accentHex: '#16A34A',
    secondaryHex: '#EAB308',
    featureTag: 'Tắc Kè Rừng Xanh',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M15 36 C13 18 27 16 32 23 C37 16 51 18 49 36 C49 46 41 51 32 51 C23 51 15 46 15 36 Z" fill="#4ADE80" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="22" cy="33" r="5" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
        <line x1="22" y1="29" x2="22" y2="37" stroke="#1E293B" strokeWidth="2.2" />
        <circle cx="42" cy="33" r="5" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
        <line x1="42" y1="29" x2="42" y2="37" stroke="#1E293B" strokeWidth="2.2" />
        <path d="M23 44 Q32 47 41 44" fill="none" stroke="#EF4444" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 16,
    dexId: 37,
    dexNumber: '#037',
    name: 'Vulpix',
    type: 'Fire',
    typeVi: 'Hệ Lửa',
    bgTint: '#FEE2E2',
    borderTint: '#DC2626',
    accentHex: '#EA580C',
    secondaryHex: '#9A3412',
    featureTag: 'Cáo Sáu Đuôi Lửa',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <polygon points="15,27 11,11 25,19" fill="#C2410C" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="49,27 53,11 39,19" fill="#C2410C" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <ellipse cx="32" cy="36" rx="17" ry="15" fill="#EA580C" stroke="#1E293B" strokeWidth="2.4" />
        <path d="M23 22 C24 13 32 12 32 20 C32 12 40 13 41 22 C36 25 28 25 23 22 Z" fill="#FB923C" stroke="#1E293B" strokeWidth="2" />
        <ellipse cx="24" cy="35" rx="3" ry="3.6" fill="#431407" />
        <circle cx="25" cy="33.5" r="1.2" fill="#FFFFFF" />
        <ellipse cx="40" cy="35" rx="3" ry="3.6" fill="#431407" />
        <circle cx="41" cy="33.5" r="1.2" fill="#FFFFFF" />
        <polygon points="32,38 30.5,40 33.5,40" fill="#1E293B" />
      </svg>
    ),
  },
  {
    id: 17,
    dexId: 131,
    dexNumber: '#131',
    name: 'Lapras',
    type: 'Ice',
    typeVi: 'Hệ Băng',
    bgTint: '#CFFAFE',
    borderTint: '#0891B2',
    accentHex: '#0891B2',
    secondaryHex: '#0284C7',
    featureTag: 'Hải Long Vượt Biển',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <polygon points="29,21 32,9 35,21" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        <path d="M17 28 C11 24 12 17 18 19" fill="none" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M47 28 C53 24 52 17 46 19" fill="none" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="32" cy="36" rx="17" ry="15.5" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.4" />
        <path d="M19 42 Q32 51 45 42 Q39 51 32 51 Q25 51 19 42 Z" fill="#FEF3C7" />
        <circle cx="24" cy="34" r="3" fill="#1E293B" />
        <circle cx="25" cy="32.8" r="1.1" fill="#FFFFFF" />
        <circle cx="40" cy="34" r="3" fill="#1E293B" />
        <circle cx="41" cy="32.8" r="1.1" fill="#FFFFFF" />
        <path d="M27 42 Q32 45 37 42" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 18,
    dexId: 147,
    dexNumber: '#147',
    name: 'Dratini',
    type: 'Dragon',
    typeVi: 'Hệ Rồng',
    bgTint: '#E0E7FF',
    borderTint: '#4F46E5',
    accentHex: '#4F46E5',
    secondaryHex: '#818CF8',
    featureTag: 'Tiểu Long Ngọc Châu',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M16 32 C6 24 8 13 19 21 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M48 32 C58 24 56 13 45 21 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <ellipse cx="32" cy="35" rx="16.5" ry="15.5" fill="#818CF8" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="32" cy="24" r="2.6" fill="#FFFFFF" />
        <ellipse cx="32" cy="41" rx="9.5" ry="6.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
        <circle cx="23" cy="33" r="3.2" fill="#312E81" />
        <circle cx="24" cy="31.8" r="1.2" fill="#FFFFFF" />
        <circle cx="41" cy="33" r="3.2" fill="#312E81" />
        <circle cx="42" cy="31.8" r="1.2" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 19,
    dexId: 63,
    dexNumber: '#063',
    name: 'Abra',
    type: 'Psychic',
    typeVi: 'Hệ Tâm Linh',
    bgTint: '#F3E8FF',
    borderTint: '#9333EA',
    accentHex: '#D97706',
    secondaryHex: '#9333EA',
    featureTag: 'Dịch Chuyển Tức Thời',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <polygon points="16,27 10,10 25,19" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="48,27 54,10 39,19" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="15,32 32,20 49,32 43,48 21,48" fill="#FACC15" stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
        <line x1="21" y1="34" x2="28" y2="35" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="43" y1="34" x2="36" y2="35" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M27 42 Q32 44 37 42" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 20,
    dexId: 81,
    dexNumber: '#081',
    name: 'Magnemite',
    type: 'Electric',
    typeVi: 'Hệ Điện',
    bgTint: '#F1F5F9',
    borderTint: '#64748B',
    accentHex: '#0284C7',
    secondaryHex: '#EF4444',
    featureTag: 'Nam Châm Điện Từ',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <rect x="29" y="10" width="6" height="8" fill="#94A3B8" stroke="#1E293B" strokeWidth="2" />
        <rect x="25" y="7" width="14" height="4" rx="1" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2" />
        <path d="M16 29 H7 V43 H16" fill="none" stroke="#94A3B8" strokeWidth="5" strokeLinejoin="round" />
        <rect x="5" y="26.5" width="5" height="5" fill="#EF4444" stroke="#1E293B" strokeWidth="1.5" />
        <rect x="5" y="40.5" width="5" height="5" fill="#0EA5E9" stroke="#1E293B" strokeWidth="1.5" />
        <path d="M48 29 H57 V43 H48" fill="none" stroke="#94A3B8" strokeWidth="5" strokeLinejoin="round" />
        <rect x="54" y="26.5" width="5" height="5" fill="#0EA5E9" stroke="#1E293B" strokeWidth="1.5" />
        <rect x="54" y="40.5" width="5" height="5" fill="#EF4444" stroke="#1E293B" strokeWidth="1.5" />
        <circle cx="32" cy="36" r="16" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="32" cy="35" r="7.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.2" />
        <circle cx="32" cy="35" r="2.6" fill="#1E293B" />
      </svg>
    ),
  },
  {
    id: 21,
    dexId: 132,
    dexNumber: '#132',
    name: 'Ditto',
    type: 'Normal',
    typeVi: 'Hệ Thường',
    bgTint: '#FAE8FF',
    borderTint: '#A855F7',
    accentHex: '#A855F7',
    secondaryHex: '#9333EA',
    featureTag: 'Biến Hình Vạn Năng',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M16 26 C16 16 26 17 32 21 C38 17 48 16 48 26 C54 32 54 48 44 50 C36 52 28 52 20 50 C10 48 10 32 16 26 Z" fill="#C084FC" stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
        <circle cx="25" cy="32" r="2" fill="#1E293B" />
        <circle cx="39" cy="32" r="2" fill="#1E293B" />
        <path d="M21 39 Q32 43 43 39" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 22,
    dexId: 183,
    dexNumber: '#183',
    name: 'Marill',
    type: 'Water',
    typeVi: 'Hệ Nước',
    bgTint: '#DBEAFE',
    borderTint: '#2563EB',
    accentHex: '#2563EB',
    secondaryHex: '#EF4444',
    featureTag: 'Chuột Nước Bóng Xanh',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <circle cx="16" cy="20" r="9.5" fill="#3B82F6" stroke="#1E293B" strokeWidth="2.2" />
        <circle cx="16" cy="20" r="5.5" fill="#F43F5E" />
        <circle cx="48" cy="20" r="9.5" fill="#3B82F6" stroke="#1E293B" strokeWidth="2.2" />
        <circle cx="48" cy="20" r="5.5" fill="#F43F5E" />
        <circle cx="32" cy="37" r="17.5" fill="#3B82F6" stroke="#1E293B" strokeWidth="2.4" />
        <path d="M20 45 Q32 55 44 45 Q38 54 32 54 Q26 54 20 45 Z" fill="#FFFFFF" />
        <circle cx="24" cy="34" r="2.8" fill="#1E293B" />
        <circle cx="25" cy="33" r="1" fill="#FFFFFF" />
        <circle cx="40" cy="34" r="2.8" fill="#1E293B" />
        <circle cx="41" cy="33" r="1" fill="#FFFFFF" />
        <path d="M28 40 Q32 43 36 40" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 23,
    dexId: 197,
    dexNumber: '#197',
    name: 'Umbreon',
    type: 'Dark',
    typeVi: 'Hệ Bóng Tối',
    bgTint: '#CBD5E1',
    borderTint: '#334155',
    accentHex: '#1E293B',
    secondaryHex: '#FACC15',
    featureTag: 'Vòng Trăng Bóng Đêm',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M17 26 L9 7 L25 19 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="12" y1="13" x2="19" y2="16" stroke="#FACC15" strokeWidth="2.5" />
        <path d="M47 26 L55 7 L39 19 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="52" y1="13" x2="45" y2="16" stroke="#FACC15" strokeWidth="2.5" />
        <ellipse cx="32" cy="36" rx="17" ry="15.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2.4" />
        <circle cx="32" cy="26" r="4" fill="none" stroke="#FACC15" strokeWidth="2.4" />
        <ellipse cx="23" cy="36" rx="3.2" ry="2.6" fill="#EF4444" />
        <circle cx="24" cy="35.5" r="1" fill="#FFFFFF" />
        <ellipse cx="41" cy="36" rx="3.2" ry="2.6" fill="#EF4444" />
        <circle cx="42" cy="35.5" r="1" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 24,
    dexId: 196,
    dexNumber: '#196',
    name: 'Espeon',
    type: 'Psychic',
    typeVi: 'Hệ Tâm Linh',
    bgTint: '#EDE9FE',
    borderTint: '#8B5CF6',
    accentHex: '#9333EA',
    secondaryHex: '#EF4444',
    featureTag: 'Ngọc Đỏ Thái Dương',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M17 27 L7 9 L25 19 Z" fill="#C084FC" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M15 34 L6 28 L17 29 Z" fill="#C084FC" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        <path d="M47 27 L57 9 L39 19 Z" fill="#C084FC" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M49 34 L58 28 L47 29 Z" fill="#C084FC" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="32" cy="36" rx="16.5" ry="15" fill="#C084FC" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="32" cy="26" r="3.2" fill="#EF4444" stroke="#1E293B" strokeWidth="1.5" />
        <ellipse cx="23" cy="35" rx="3.2" ry="3" fill="#4C1D95" />
        <circle cx="24" cy="34" r="1.1" fill="#FFFFFF" />
        <ellipse cx="41" cy="35" rx="3.2" ry="3" fill="#4C1D95" />
        <circle cx="42" cy="34" r="1.1" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 25,
    dexId: 448,
    dexNumber: '#448',
    name: 'Lucario',
    type: 'Fighting',
    typeVi: 'Hệ Giác Đấu',
    bgTint: '#BFDBFE',
    borderTint: '#1D4ED8',
    accentHex: '#1D4ED8',
    secondaryHex: '#1E293B',
    featureTag: 'Chiến Binh Hào Quang',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <polygon points="18,24 14,6 27,18" fill="#2563EB" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="46,24 50,6 37,18" fill="#2563EB" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <ellipse cx="32" cy="36" rx="17" ry="15.5" fill="#2563EB" stroke="#1E293B" strokeWidth="2.4" />
        <path d="M16 29 H48 L44 39 H20 Z" fill="#1E293B" />
        <line x1="32" y1="21" x2="32" y2="43" stroke="#1E293B" strokeWidth="3" />
        <circle cx="23" cy="34" r="2.8" fill="#EF4444" />
        <circle cx="41" cy="34" r="2.8" fill="#EF4444" />
      </svg>
    ),
  },
  {
    id: 26,
    dexId: 393,
    dexNumber: '#393',
    name: 'Piplup',
    type: 'Water',
    typeVi: 'Hệ Nước',
    bgTint: '#E0F2FE',
    borderTint: '#0284C7',
    accentHex: '#0284C7',
    secondaryHex: '#FACC15',
    featureTag: 'Chim Cánh Cụt Hoàng Gia',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <circle cx="32" cy="35" r="18" fill="#0284C7" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="23" cy="34" r="6.5" fill="#FFFFFF" />
        <circle cx="41" cy="34" r="6.5" fill="#FFFFFF" />
        <polygon points="24,29 28,22 32,27 36,22 40,29" fill="#7DD3FC" />
        <circle cx="23" cy="34" r="3" fill="#1E293B" />
        <circle cx="24" cy="33" r="1.1" fill="#FFFFFF" />
        <circle cx="41" cy="34" r="3" fill="#1E293B" />
        <circle cx="42" cy="33" r="1.1" fill="#FFFFFF" />
        <ellipse cx="32" cy="39" rx="5.5" ry="4" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
      </svg>
    ),
  },
  {
    id: 27,
    dexId: 722,
    dexNumber: '#722',
    name: 'Rowlet',
    type: 'Grass',
    typeVi: 'Hệ Cỏ',
    bgTint: '#F5F5F4',
    borderTint: '#16A34A',
    accentHex: '#16A34A',
    secondaryHex: '#D97706',
    featureTag: 'Cú Tròn Thắt Nơ Lá',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <circle cx="32" cy="35" r="19" fill="#D6D3D1" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="24" cy="30" r="8.5" fill="#FFFFFF" stroke="#A8A29E" strokeWidth="1.5" />
        <circle cx="40" cy="30" r="8.5" fill="#FFFFFF" stroke="#A8A29E" strokeWidth="1.5" />
        <circle cx="24" cy="30" r="3.2" fill="#1E293B" />
        <circle cx="25" cy="29" r="1.1" fill="#FFFFFF" />
        <circle cx="40" cy="30" r="3.2" fill="#1E293B" />
        <circle cx="41" cy="29" r="1.1" fill="#FFFFFF" />
        <ellipse cx="32" cy="34" rx="3.2" ry="4.5" fill="#FB923C" stroke="#1E293B" strokeWidth="1.8" />
        <polygon points="32,46 21,41 21,51" fill="#16A34A" stroke="#1E293B" strokeWidth="1.8" strokeLinejoin="round" />
        <polygon points="32,46 43,41 43,51" fill="#16A34A" stroke="#1E293B" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 28,
    dexId: 43,
    dexNumber: '#043',
    name: 'Oddish',
    type: 'Grass',
    typeVi: 'Hệ Cỏ',
    bgTint: '#DCFCE7',
    borderTint: '#15803D',
    accentHex: '#15803D',
    secondaryHex: '#312E81',
    featureTag: 'Củ Hành Cỏ Đêm',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M32 24 C29 8 35 8 32 24" fill="#22C55E" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
        <path d="M26 25 L16 10 Q24 12 28 24 Z" fill="#16A34A" stroke="#1E293B" strokeWidth="2" />
        <path d="M38 25 L48 10 Q40 12 36 24 Z" fill="#16A34A" stroke="#1E293B" strokeWidth="2" />
        <circle cx="32" cy="39" r="15.5" fill="#312E81" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="25" cy="37" r="2.8" fill="#EF4444" />
        <circle cx="25.8" cy="36" r="1" fill="#FFFFFF" />
        <circle cx="39" cy="37" r="2.8" fill="#EF4444" />
        <circle cx="39.8" cy="36" r="1" fill="#FFFFFF" />
        <path d="M29 44 Q32 47 35 44" fill="#F43F5E" stroke="#1E293B" strokeWidth="1.8" />
      </svg>
    ),
  },
  {
    id: 29,
    dexId: 60,
    dexNumber: '#060',
    name: 'Poliwag',
    type: 'Water',
    typeVi: 'Hệ Nước',
    bgTint: '#DBEAFE',
    borderTint: '#1D4ED8',
    accentHex: '#1D4ED8',
    secondaryHex: '#F472B6',
    featureTag: 'Nòng Nọc Xoáy Bụng',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <circle cx="32" cy="35" r="19" fill="#2563EB" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="32" cy="41" r="11" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
        <path d="M32 41 C35 41 36 38 33 37 C29 36 27 40 29 44 C32 47 38 46 39 41" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="23" cy="24" r="3.4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.8" />
        <circle cx="23" cy="24" r="1.5" fill="#1E293B" />
        <circle cx="41" cy="24" r="3.4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.8" />
        <circle cx="41" cy="24" r="1.5" fill="#1E293B" />
        <ellipse cx="32" cy="27" rx="3.8" ry="2.4" fill="#F9A8D4" stroke="#1E293B" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    id: 30,
    dexId: 152,
    dexNumber: '#152',
    name: 'Chikorita',
    type: 'Grass',
    typeVi: 'Hệ Cỏ',
    bgTint: '#ECFCCB',
    borderTint: '#65A30D',
    accentHex: '#65A30D',
    secondaryHex: '#DC2626',
    featureTag: 'Lá Thơm Dịu Dàng',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M32 22 C30 7 49 6 53 16 C47 23 36 24 32 22 Z" fill="#16A34A" stroke="#1E293B" strokeWidth="2.2" />
        <ellipse cx="31" cy="37" rx="16.5" ry="15" fill="#A3E635" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="20" cy="49" r="2.5" fill="#15803D" />
        <circle cx="27" cy="51" r="2.5" fill="#15803D" />
        <circle cx="35" cy="51" r="2.5" fill="#15803D" />
        <circle cx="42" cy="49" r="2.5" fill="#15803D" />
        <ellipse cx="23" cy="35" rx="3" ry="3.6" fill="#DC2626" />
        <circle cx="24" cy="33.5" r="1.1" fill="#FFFFFF" />
        <ellipse cx="39" cy="35" rx="3" ry="3.6" fill="#DC2626" />
        <circle cx="40" cy="33.5" r="1.1" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 31,
    dexId: 155,
    dexNumber: '#155',
    name: 'Cyndaquil',
    type: 'Fire',
    typeVi: 'Hệ Lửa',
    bgTint: '#FFE4E6',
    borderTint: '#E11D48',
    accentHex: '#EF4444',
    secondaryHex: '#0F766E',
    featureTag: 'Nhím Lửa Nhút Nhát',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <path d="M18 22 L12 10 L24 16 L32 7 L40 16 L52 10 L46 22 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="32" cy="37" rx="17.5" ry="15" fill="#FEF08A" stroke="#1E293B" strokeWidth="2.4" />
        <path d="M14.5 37 C14.5 24 49.5 24 49.5 37 Z" fill="#115E59" stroke="#1E293B" strokeWidth="2.2" />
        <path d="M21 34 Q25 31 29 34" fill="none" stroke="#FEF08A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M35 34 Q39 31 43 34" fill="none" stroke="#FEF08A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M29 44 Q32 46 35 44" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 32,
    dexId: 158,
    dexNumber: '#158',
    name: 'Totodile',
    type: 'Water',
    typeVi: 'Hệ Nước',
    bgTint: '#E0F2FE',
    borderTint: '#0284C7',
    accentHex: '#0284C7',
    secondaryHex: '#EF4444',
    featureTag: 'Cá Sấu Nhỏ Tinh Nghịch',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <polygon points="25,18 29,10 32,17 35,10 39,18" fill="#EF4444" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="32" cy="36" rx="18.5" ry="15.5" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="23" cy="31" r="3.2" fill="#DC2626" />
        <circle cx="24" cy="29.8" r="1.1" fill="#FFFFFF" />
        <circle cx="41" cy="31" r="3.2" fill="#DC2626" />
        <circle cx="42" cy="29.8" r="1.1" fill="#FFFFFF" />
        <path d="M18 41 L23 44 L28 41 L32 44 L36 41 L41 44 L46 41" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 33,
    dexId: 172,
    dexNumber: '#172',
    name: 'Pichu',
    type: 'Electric',
    typeVi: 'Hệ Điện',
    bgTint: '#FCE7F3',
    borderTint: '#F43F5E',
    accentHex: '#EAB308',
    secondaryHex: '#F43F5E',
    featureTag: 'Tiểu Chuột Phóng Điện',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <polygon points="16,26 7,8 25,16" fill="#1E293B" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        <polygon points="16,23 11,13 21,17" fill="#FEF08A" />
        <polygon points="48,26 57,8 39,16" fill="#1E293B" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        <polygon points="48,23 53,13 43,17" fill="#FEF08A" />
        <ellipse cx="32" cy="37" rx="17" ry="14.5" fill="#FEF08A" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="20" cy="40" r="4" fill="#FB7185" />
        <circle cx="44" cy="40" r="4" fill="#FB7185" />
        <circle cx="24" cy="34" r="3" fill="#1E293B" />
        <circle cx="25" cy="33" r="1.1" fill="#FFFFFF" />
        <circle cx="40" cy="34" r="3" fill="#1E293B" />
        <circle cx="41" cy="33" r="1.1" fill="#FFFFFF" />
        <path d="M29 41 Q32 44 35 41" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 34,
    dexId: 134,
    dexNumber: '#134',
    name: 'Vaporeon',
    type: 'Water',
    typeVi: 'Hệ Nước',
    bgTint: '#CFFAFE',
    borderTint: '#0284C7',
    accentHex: '#0284C7',
    secondaryHex: '#FDE047',
    featureTag: 'Mỹ Ngư Sóng Nước',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <polygon points="15,30 6,16 22,22" fill="#FEF08A" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="49,30 58,16 42,22" fill="#FEF08A" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="29,21 32,8 35,21" fill="#FEF08A" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        <path d="M13 44 L19 53 L26 48 L32 54 L38 48 L45 53 L51 44 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
        <ellipse cx="32" cy="36" rx="16.5" ry="14.5" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="24" cy="35" r="3" fill="#1E293B" />
        <circle cx="25" cy="33.8" r="1.1" fill="#FFFFFF" />
        <circle cx="40" cy="35" r="3" fill="#1E293B" />
        <circle cx="41" cy="33.8" r="1.1" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 35,
    dexId: 135,
    dexNumber: '#135',
    name: 'Jolteon',
    type: 'Electric',
    typeVi: 'Hệ Điện',
    bgTint: '#FEF9C3',
    borderTint: '#EAB308',
    accentHex: '#EAB308',
    secondaryHex: '#FFFFFF',
    featureTag: 'Tia Chớp Tốc Độ',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <polygon points="16,25 8,7 25,18" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="48,25 56,7 39,18" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="11,42 18,54 25,47 32,56 39,47 46,54 53,42" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="32" cy="35" rx="16.5" ry="14.5" fill="#FACC15" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="24" cy="34" r="3" fill="#1E293B" />
        <circle cx="25" cy="32.8" r="1.1" fill="#FFFFFF" />
        <circle cx="40" cy="34" r="3" fill="#1E293B" />
        <circle cx="41" cy="32.8" r="1.1" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 36,
    dexId: 136,
    dexNumber: '#136',
    name: 'Flareon',
    type: 'Fire',
    typeVi: 'Hệ Lửa',
    bgTint: '#FFEDD5',
    borderTint: '#EA580C',
    accentHex: '#EA580C',
    secondaryHex: '#FACC15',
    featureTag: 'Ngọn Lửa Rực Cháy',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <polygon points="16,26 9,8 25,19" fill="#EA580C" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="48,26 55,8 39,19" fill="#EA580C" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M13 43 C15 55 24 55 32 54 C40 55 49 55 51 43 Z" fill="#FDE047" stroke="#1E293B" strokeWidth="2" />
        <ellipse cx="32" cy="36" rx="16.5" ry="14.5" fill="#FB923C" stroke="#1E293B" strokeWidth="2.4" />
        <path d="M27 22 C29 12 36 12 37 22 Z" fill="#FDE047" stroke="#1E293B" strokeWidth="2" />
        <circle cx="24" cy="35" r="3" fill="#1E293B" />
        <circle cx="25" cy="33.8" r="1.1" fill="#FFFFFF" />
        <circle cx="40" cy="35" r="3" fill="#1E293B" />
        <circle cx="41" cy="33.8" r="1.1" fill="#FFFFFF" />
      </svg>
    ),
  },
];
