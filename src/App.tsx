/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import {
  Sparkles,
  Shuffle,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Trophy,
  Clock,
  Award,
  ChevronRight,
  Image as ImageIcon,
} from 'lucide-react';
import { POKEMON_SPECIES, PokemonSpecies } from './data/pokemonData';
import {
  GridPoint,
  PaddedGrid,
  LEVEL_CONFIGS,
  createInitialBoard,
  findConnectionPath,
  findAllValidPairs,
  shuffleBoard,
  applyLevelShift,
  countRemainingTiles,
} from './utils/onetAlgorithm';
import { soundEngine } from './utils/soundEffects';

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY' | 'GAME_OVER';
export type ActiveTab = 'arena' | 'pokedex' | 'rules' | 'records';
export type DifficultyKey = 'casual' | 'classic' | 'master';
export type ArtStyleMode = 'vector' | 'official';

interface DifficultyPreset {
  key: DifficultyKey;
  label: string;
  subtitle: string;
  rows: number;
  cols: number;
  initialHints: number;
  initialShuffles: number;
  timeBonusPerMatch: number;
}

const DIFFICULTY_PRESETS: Record<DifficultyKey, DifficultyPreset> = {
  casual: {
    key: 'casual',
    label: 'Khởi Động (6×10)',
    subtitle: '30 cặp Pokémon · Ô lớn dễ nhìn',
    rows: 6,
    cols: 10,
    initialHints: 6,
    initialShuffles: 5,
    timeBonusPerMatch: 1.5,
  },
  classic: {
    key: 'classic',
    label: 'Cổ Điển (8×12)',
    subtitle: '48 cặp Pokémon · Chuẩn Pikachu 2003',
    rows: 8,
    cols: 12,
    initialHints: 5,
    initialShuffles: 4,
    timeBonusPerMatch: 1,
  },
  master: {
    key: 'master',
    label: 'Đại Sư (8×14)',
    subtitle: '56 cặp Pokémon · Mật độ tối đa',
    rows: 8,
    cols: 14,
    initialHints: 4,
    initialShuffles: 3,
    timeBonusPerMatch: 0.8,
  },
};

interface HighScoreEntry {
  id: string;
  score: number;
  levelReached: number;
  difficulty: DifficultyKey;
  maxCombo: number;
  date: string;
  victory: boolean;
}

interface ActiveZapEffect {
  id: string;
  path: GridPoint[];
  p1: GridPoint;
  p2: GridPoint;
  pokemonName: string;
  pointsEarned: number;
  turns: number;
}

interface SavedSession {
  difficulty: DifficultyKey;
  currentLevel: number;
  grid: PaddedGrid;
  score: number;
  hintsLeft: number;
  shufflesLeft: number;
  timeLeft: number;
  maxTimeForLevel: number;
  maxCombo: number;
  savedAt: number;
}

const COMBO_WINDOW_MS = 4500;
const OUTER_BORDER_RATIO = 0.36; // Compact outer lane ratio vs 1fr inner tile

// Resilient Pokémon Portrait Component with Official Artwork + Instant SVG Fallback
function PokemonAvatar({
  species,
  artStyle,
}: {
  species: PokemonSpecies;
  artStyle: ArtStyleMode;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (artStyle === 'vector' || imgFailed) {
    return <>{species.renderSvg()}</>;
  }

  return (
    <img
      src={`/pokemon/${species.dexId}.png`}
      alt={species.name}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setImgFailed(true)}
      className="w-full h-full object-contain drop-shadow-sm select-none pointer-events-none"
    />
  );
}

export default function App() {
  // Navigation & Game State Machine
  const [activeTab, setActiveTab] = useState<ActiveTab>('arena');
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<DifficultyKey>(() => {
    try {
      const saved = localStorage.getItem('pokeconnect_difficulty');
      return saved && saved in DIFFICULTY_PRESETS ? saved as DifficultyKey : 'classic';
    } catch { return 'classic'; }
  });
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [startingLevelChoice, setStartingLevelChoice] = useState<number>(1);
  const [artStyle, setArtStyle] = useState<ArtStyleMode>(() => {
    try {
      return (localStorage.getItem('pokeconnect_art_style') as ArtStyleMode) || 'official';
    } catch {
      return 'official';
    }
  });

  // Board & Selection State
  const [grid, setGrid] = useState<PaddedGrid>(() => createInitialBoard(8, 12, 16));
  const [selectedPoint, setSelectedPoint] = useState<GridPoint | null>(null);
  const [invalidPair, setInvalidPair] = useState<[GridPoint, GridPoint] | null>(null);
  const [hintPair, setHintPair] = useState<{ p1: GridPoint; p2: GridPoint; path: GridPoint[] } | null>(null);
  const [activeZap, setActiveZap] = useState<ActiveZapEffect | null>(null);
  const [isAnimatingMatch, setIsAnimatingMatch] = useState<boolean>(false);

  // Score, Resources, Combo & Timer
  const [score, setScore] = useState<number>(0);
  const [hintsLeft, setHintsLeft] = useState<number>(5);
  const [shufflesLeft, setShufflesLeft] = useState<number>(4);
  const [timeLeft, setTimeLeft] = useState<number>(210);
  const [maxTimeForLevel, setMaxTimeForLevel] = useState<number>(210);
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [comboRemainingMs, setComboRemainingMs] = useState<number>(0);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [lastInspectedPokemon, setLastInspectedPokemon] = useState<PokemonSpecies>(POKEMON_SPECIES[0]);
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());

  // Saved session for Resume functionality (only when player actually has progress: score > 0)
  const [savedSession, setSavedSession] = useState<SavedSession | null>(() => {
    try {
      const raw = localStorage.getItem('pokeconnect_active_session_v1');
      if (!raw) return null;
      const parsed = JSON.parse(raw) as SavedSession;
      if (parsed && parsed.score > 0 && parsed.timeLeft > 0 && countRemainingTiles(parsed.grid) > 0) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });

  // Persistent Pokédex Collection & High Scores
  const [pokedexCounts, setPokedexCounts] = useState<Record<number, number>>(() => {
    try {
      const raw = localStorage.getItem('pokeconnect_pokedex_v1');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [highScores, setHighScores] = useState<HighScoreEntry[]>(() => {
    try {
      const raw = localStorage.getItem('pokeconnect_scores_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [pokedexFilter, setPokedexFilter] = useState<string>('ALL');

  const preset = DIFFICULTY_PRESETS[difficulty];
  useEffect(() => {
    try { localStorage.setItem('pokeconnect_difficulty', difficulty); } catch { /* Storage unavailable */ }
  }, [difficulty]);

  useEffect(() => {
    const pauseInBackground = () => {
      setGameState((state) => state === 'PLAYING' ? 'PAUSED' : state);
      soundEngine.suspend();
    };
    const onVisibility = () => { if (document.hidden) pauseInBackground(); };
    document.addEventListener('visibilitychange', onVisibility);
    let removeState: (() => void) | undefined;
    if (Capacitor.isNativePlatform()) {
      void NativeApp.addListener('appStateChange', ({ isActive }) => {
        if (!isActive) pauseInBackground();
      }).then((handle) => { removeState = () => { void handle.remove(); }; });
    }
    return () => { document.removeEventListener('visibilitychange', onVisibility); removeState?.(); };
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let removed = false;
    let cleanup: (() => void) | undefined;
    void NativeApp.addListener('backButton', () => {
      if (activeTab !== 'arena') setActiveTab('arena');
      else if (gameState === 'PLAYING') setGameState('PAUSED');
      else if (gameState === 'PAUSED' || gameState === 'ROUND_SUMMARY' || gameState === 'GAME_OVER') setGameState('TITLE_MENU');
      else void NativeApp.exitApp();
    }).then((handle) => {
      if (removed) void handle.remove();
      else cleanup = () => { void handle.remove(); };
    });
    return () => { removed = true; cleanup?.(); };
  }, [activeTab, gameState]);
  const levelConfig = LEVEL_CONFIGS[(currentLevel - 1) % LEVEL_CONFIGS.length];

  // Derived board metrics
  const remainingTiles = useMemo(() => countRemainingTiles(grid), [grid]);
  const validPairsList = useMemo(() => findAllValidPairs(grid), [grid]);
  const totalBoardTiles = preset.rows * preset.cols;

  const pokemonMap = useMemo(() => {
    const map = new Map<number, PokemonSpecies>();
    POKEMON_SPECIES.forEach((p) => map.set(p.id, p));
    return map;
  }, []);

  // Toggle art style
  const handleToggleArtStyle = () => {
    const next: ArtStyleMode = artStyle === 'official' ? 'vector' : 'official';
    setArtStyle(next);
    try {
      localStorage.setItem('pokeconnect_art_style', next);
    } catch {
      // ignore
    }
  };

  // Auto-save active session when playing and player has scored at least 1 match
  useEffect(() => {
    if (gameState === 'PLAYING' && score > 0 && remainingTiles > 0 && timeLeft > 0) {
      const session: SavedSession = {
        difficulty,
        currentLevel,
        grid,
        score,
        hintsLeft,
        shufflesLeft,
        timeLeft,
        maxTimeForLevel,
        maxCombo,
        savedAt: Date.now(),
      };
      setSavedSession(session);
      try {
        localStorage.setItem('pokeconnect_active_session_v1', JSON.stringify(session));
      } catch {
        // ignore
      }
    } else if (gameState === 'GAME_OVER' || (gameState === 'ROUND_SUMMARY' && currentLevel >= 10)) {
      setSavedSession(null);
      try {
        localStorage.removeItem('pokeconnect_active_session_v1');
      } catch {
        // ignore
      }
    }
  }, [
    gameState,
    difficulty,
    currentLevel,
    grid,
    score,
    hintsLeft,
    shufflesLeft,
    timeLeft,
    maxTimeForLevel,
    maxCombo,
    remainingTiles,
  ]);

  // Save Pokédex counts
  const recordPokemonMatch = useCallback((pokemonId: number) => {
    setPokedexCounts((prev) => {
      const updated = { ...prev, [pokemonId]: (prev[pokemonId] || 0) + 1 };
      try {
        localStorage.setItem('pokeconnect_pokedex_v1', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  // Save High Score
  const saveHighScore = useCallback(
    (finalScore: number, lvl: number, diff: DifficultyKey, bestCombo: number, victory: boolean) => {
      if (finalScore <= 0) return;
      const entry: HighScoreEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        score: finalScore,
        levelReached: lvl,
        difficulty: diff,
        maxCombo: bestCombo,
        date: new Date().toLocaleDateString('vi-VN'),
        victory,
      };
      setHighScores((prev) => {
        const next = [entry, ...prev].sort((a, b) => b.score - a.score).slice(0, 15);
        try {
          localStorage.setItem('pokeconnect_scores_v1', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    []
  );

  // Show temporary banner notification
  const bannerTimerRef = useRef<number | null>(null);
  const triggerBanner = useCallback((message: string) => {
    setStatusBanner(message);
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => {
      setStatusBanner(null);
    }, 2400);
  }, []);

  // Resume saved session
  const resumeSavedGame = useCallback(() => {
    if (!savedSession) return;
    setDifficulty(savedSession.difficulty);
    setCurrentLevel(savedSession.currentLevel);
    setGrid(savedSession.grid);
    setScore(savedSession.score);
    setHintsLeft(savedSession.hintsLeft);
    setShufflesLeft(savedSession.shufflesLeft);
    setTimeLeft(savedSession.timeLeft);
    setMaxTimeForLevel(savedSession.maxTimeForLevel);
    setMaxCombo(savedSession.maxCombo);
    setCombo(0);
    setComboRemainingMs(0);
    setSelectedPoint(null);
    setHintPair(null);
    setInvalidPair(null);
    setActiveZap(null);
    setIsAnimatingMatch(false);
    setActiveTab('arena');
    setGameState('PLAYING');
    soundEngine.playSelect();
    triggerBanner(`Đã khôi phục ván đấu tại Màn ${String(savedSession.currentLevel).padStart(2, '0')}!`);
  }, [savedSession, triggerBanner]);

  // Start a brand new game
  const startNewGame = useCallback(
    (customDiff?: DifficultyKey, startLvl?: number) => {
      const targetDiff = customDiff ?? difficulty;
      const targetPreset = DIFFICULTY_PRESETS[targetDiff];
      const lvl = startLvl ?? startingLevelChoice;
      const lvlCfg = LEVEL_CONFIGS[(lvl - 1) % LEVEL_CONFIGS.length];

      const freshBoard = createInitialBoard(
        targetPreset.rows,
        targetPreset.cols,
        lvlCfg.speciesCount
      );

      setDifficulty(targetDiff);
      setCurrentLevel(lvl);
      setGrid(freshBoard);
      setSelectedPoint(null);
      setHintPair(null);
      setInvalidPair(null);
      setActiveZap(null);
      setIsAnimatingMatch(false);
      setScore(0);
      setCombo(0);
      setMaxCombo(0);
      setComboRemainingMs(0);
      setHintsLeft(targetPreset.initialHints);
      setShufflesLeft(targetPreset.initialShuffles);
      setTimeLeft(lvlCfg.timeLimitSec);
      setMaxTimeForLevel(lvlCfg.timeLimitSec);
      setActiveTab('arena');
      setGameState('PLAYING');
      soundEngine.playSelect();
      triggerBanner(`Màn ${String(lvl).padStart(2, '0')}: ${lvlCfg.title} · ${lvlCfg.directionLabel}`);
    },
    [difficulty, startingLevelChoice, triggerBanner]
  );

  // Advance to next level
  const startNextLevel = useCallback(() => {
    const nextLvl = currentLevel + 1;
    const lvlCfg = LEVEL_CONFIGS[(nextLvl - 1) % LEVEL_CONFIGS.length];
    const freshBoard = createInitialBoard(preset.rows, preset.cols, lvlCfg.speciesCount);

    setCurrentLevel(nextLvl);
    setGrid(freshBoard);
    setSelectedPoint(null);
    setHintPair(null);
    setInvalidPair(null);
    setActiveZap(null);
    setIsAnimatingMatch(false);
    setCombo(0);
    setComboRemainingMs(0);
    setHintsLeft((h) => h + 2);
    setShufflesLeft((s) => s + 1);
    setTimeLeft(lvlCfg.timeLimitSec);
    setMaxTimeForLevel(lvlCfg.timeLimitSec);
    setGameState('PLAYING');
    soundEngine.playSelect();
    triggerBanner(`Màn ${String(nextLvl).padStart(2, '0')}: ${lvlCfg.title} · ${lvlCfg.directionLabel}`);
  }, [currentLevel, preset.rows, preset.cols, triggerBanner]);

  // Real-time Combo Decay Timer (updates every 100ms when combo is active)
  useEffect(() => {
    if (gameState !== 'PLAYING' || activeTab !== 'arena' || comboRemainingMs <= 0) return;

    const timer = window.setInterval(() => {
      setComboRemainingMs((prev) => {
        if (prev <= 100) {
          setCombo(0);
          return 0;
        }
        return prev - 100;
      });
    }, 100);

    return () => window.clearInterval(timer);
  }, [gameState, activeTab, comboRemainingMs]);

  // Countdown Timer Effect
  useEffect(() => {
    if (gameState !== 'PLAYING' || activeTab !== 'arena') return;

    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          soundEngine.playGameOver();
          setGameState('GAME_OVER');
          saveHighScore(score, currentLevel, difficulty, maxCombo, false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [gameState, activeTab, score, currentLevel, difficulty, maxCombo, saveHighScore]);

  // Auto-Deadlock Detection Effect
  useEffect(() => {
    if (gameState !== 'PLAYING' || isAnimatingMatch) return;
    if (remainingTiles > 0 && validPairsList.length === 0) {
      const timer = window.setTimeout(() => {
        setGrid((prevGrid) => shuffleBoard(prevGrid));
        setSelectedPoint(null);
        setHintPair(null);
        soundEngine.playShuffle();
        triggerBanner('Hết nước đi hợp lệ — Bàn đấu đã tự động đảo vị trí!');
      }, 280);
      return () => window.clearTimeout(timer);
    }
  }, [gameState, isAnimatingMatch, remainingTiles, validPairsList.length, triggerBanner]);

  // Handle Hint Action
  const handleUseHint = useCallback(() => {
    if (gameState !== 'PLAYING' || isAnimatingMatch) return;
    if (hintsLeft <= 0) {
      soundEngine.playInvalid();
      triggerBanner('Bạn đã dùng hết lượt Gợi ý trong màn này!');
      return;
    }
    if (validPairsList.length === 0) return;

    const chosen = validPairsList[0];
    setHintPair(chosen);
    setHintsLeft((h) => h - 1);
    soundEngine.playHint();
  }, [gameState, isAnimatingMatch, hintsLeft, validPairsList, triggerBanner]);

  // Handle Manual Shuffle Action
  const handleManualShuffle = useCallback(() => {
    if (gameState !== 'PLAYING' || isAnimatingMatch) return;
    if (shufflesLeft <= 0) {
      soundEngine.playInvalid();
      triggerBanner('Bạn đã dùng hết lượt Đáo bài!');
      return;
    }
    setGrid((prev) => shuffleBoard(prev));
    setSelectedPoint(null);
    setHintPair(null);
    setShufflesLeft((s) => s - 1);
    soundEngine.playShuffle();
    triggerBanner('Đã xáo trộn vị trí các Pokémon trên bàn đấu!');
  }, [gameState, isAnimatingMatch, shufflesLeft, triggerBanner]);

  // Handle Mute Toggle
  const handleToggleMute = useCallback(() => {
    const mutedNow = soundEngine.toggleMute();
    setIsMuted(mutedNow);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeTab !== 'arena') return;
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleUseHint();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleManualShuffle();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        if (gameState === 'PLAYING') setGameState('PAUSED');
        else if (gameState === 'PAUSED') setGameState('PLAYING');
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleMute();
      } else if (e.key === 'Escape') {
        setSelectedPoint(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, gameState, handleUseHint, handleManualShuffle, handleToggleMute]);

  // Handle Tile Click with Two-Phase Zap -> Gravity Shift sequence
  const handleTileClick = (r: number, c: number) => {
    if (gameState !== 'PLAYING' || isAnimatingMatch) return;
    const clickedCell = grid[r]?.[c];
    if (!clickedCell) return;
    if (Capacitor.isNativePlatform()) void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});

    const species = pokemonMap.get(clickedCell.pokemonId);
    if (species) setLastInspectedPokemon(species);

    // 1. If no tile is currently selected, select this one
    if (!selectedPoint) {
      setSelectedPoint({ r, c });
      soundEngine.playSelect();
      return;
    }

    // 2. If clicking the exact same tile, deselect it
    if (selectedPoint.r === r && selectedPoint.c === c) {
      setSelectedPoint(null);
      soundEngine.playSelect();
      return;
    }

    const firstCell = grid[selectedPoint.r]?.[selectedPoint.c];
    if (!firstCell) {
      setSelectedPoint({ r, c });
      return;
    }

    // 3. If different Pokémon species: switch selection AND give subtle audio cue
    if (firstCell.pokemonId !== clickedCell.pokemonId) {
      setSelectedPoint({ r, c });
      soundEngine.playSelect();
      return;
    }

    // 4. Same Pokémon species! Check 3-segment connection path
    const startPt: GridPoint = selectedPoint;
    const targetPt: GridPoint = { r, c };
    const connectionPath = findConnectionPath(grid, startPt, targetPt);

    if (!connectionPath) {
      // Blocked path (> 2 turns required)
      soundEngine.playInvalid();
      setInvalidPair([startPt, targetPt]);
      setSelectedPoint(null);
      triggerBanner('Đường nối bị chặn (vượt quá 2 góc rẽ)!');
      window.setTimeout(() => setInvalidPair(null), 260);
      return;
    }

    // 5. VALID MATCH! Phase 1: Lock both tiles & display Thunderbolt beam for 210ms
    const isComboChain = comboRemainingMs > 0;
    const nextCombo = isComboChain ? combo + 1 : 1;
    const updatedMaxCombo = Math.max(maxCombo, nextCombo);

    const turnsCount = connectionPath.length - 2; // 0, 1, or 2 turns
    const basePoints = 100 + turnsCount * 25;
    const comboBonus = (nextCombo - 1) * 40;
    const totalPointsEarned = basePoints + comboBonus;

    soundEngine.playMatch(nextCombo);
    recordPokemonMatch(clickedCell.pokemonId);

    setCombo(nextCombo);
    setMaxCombo(updatedMaxCombo);
    setComboRemainingMs(COMBO_WINDOW_MS);
    setSelectedPoint(null);
    setHintPair(null);
    setIsAnimatingMatch(true);

    const zapId = `${Date.now()}-${r}-${c}`;
    setActiveZap({
      id: zapId,
      path: connectionPath,
      p1: startPt,
      p2: targetPt,
      pokemonName: species?.name || 'Pokémon',
      pointsEarned: totalPointsEarned,
      turns: turnsCount,
    });

    // Update time & score immediately
    const updatedScore = score + totalPointsEarned;
    setScore(updatedScore);
    setTimeLeft((prev) => Math.min(maxTimeForLevel, prev + preset.timeBonusPerMatch));

    // Phase 2: After 210ms of lightning animation on the 2 matched tiles, remove them & shift board!
    window.setTimeout(() => {
      setGrid((prevGrid) => {
        const nextGrid: PaddedGrid = prevGrid.map((row) => [...row]);
        nextGrid[startPt.r][startPt.c] = null;
        nextGrid[targetPt.r][targetPt.c] = null;
        const shiftedGrid = applyLevelShift(nextGrid, currentLevel);

        const remainingAfter = countRemainingTiles(shiftedGrid);
        if (remainingAfter === 0) {
          const timeBonus = Math.floor(timeLeft * 15);
          const finalLevelScore = updatedScore + timeBonus;
          setScore(finalLevelScore);
          soundEngine.playLevelClear();

          if (currentLevel >= 10) {
            saveHighScore(finalLevelScore, currentLevel, difficulty, updatedMaxCombo, true);
          }
          setGameState('ROUND_SUMMARY');
        }

        return shiftedGrid;
      });

      setActiveZap(null);
      setIsAnimatingMatch(false);
    }, 210);
  };

  // Format seconds as MM:SS
  const formatTime = (sec: number) => {
    const whole = Math.max(0, Math.floor(sec));
    const m = Math.floor(whole / 60);
    const s = whole % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Calculate exact SVG percentage coordinates accounting for compact outer border (OUTER_BORDER_RATIO)
  const getPointPercentage = (pt: GridPoint) => {
    const totalColUnits = preset.cols + 2 * OUTER_BORDER_RATIO;
    const totalRowUnits = preset.rows + 2 * OUTER_BORDER_RATIO;

    const getAxisCoord = (index: number, innerCount: number, totalUnits: number) => {
      if (index === 0) {
        return ((OUTER_BORDER_RATIO * 0.5) / totalUnits) * 100;
      }
      if (index === innerCount + 1) {
        return ((OUTER_BORDER_RATIO + innerCount + OUTER_BORDER_RATIO * 0.5) / totalUnits) * 100;
      }
      return ((OUTER_BORDER_RATIO + (index - 1) + 0.5) / totalUnits) * 100;
    };

    const x = getAxisCoord(pt.c, preset.cols, totalColUnits);
    const y = getAxisCoord(pt.r, preset.rows, totalRowUnits);
    return { x, y };
  };

  const buildSvgPointsString = (path: GridPoint[]) => {
    return path
      .map((pt) => {
        const { x, y } = getPointPercentage(pt);
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(' ');
  };

  // Filtered Pokédex list
  const filteredSpecies = useMemo(() => {
    if (pokedexFilter === 'ALL') return POKEMON_SPECIES;
    if (pokedexFilter === 'MYSTIC') {
      return POKEMON_SPECIES.filter((s) =>
        ['Psychic', 'Ghost', 'Fairy', 'Dragon', 'Dark'].includes(s.type)
      );
    }
    if (pokedexFilter === 'OTHER') {
      return POKEMON_SPECIES.filter((s) =>
        ['Normal', 'Ice', 'Fighting'].includes(s.type)
      );
    }
    return POKEMON_SPECIES.filter((s) => s.type === pokedexFilter);
  }, [pokedexFilter]);

  const unlockedSpeciesCount = useMemo(() => {
    return POKEMON_SPECIES.filter((s) => (pokedexCounts[s.id] || 0) > 0).length;
  }, [pokedexCounts]);

  const timePercent = Math.min(100, Math.max(0, (timeLeft / maxTimeForLevel) * 100));
  const comboPercent = Math.min(100, Math.max(0, (comboRemainingMs / COMBO_WINDOW_MS) * 100));

  return (
    <div className="poke-app min-h-screen flex flex-col bg-[#0B132B] text-slate-100">
      {/* TOP BAR CONTRACT: Strictly 3 Zones separated by gap-8 */}
      <header className="flex items-center justify-between gap-8 px-6 py-3.5 border-b border-slate-800/90 bg-[#0F172A]/95 backdrop-blur-md sticky top-0 z-30">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#arena"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('arena');
          }}
          className="text-xl font-bold tracking-tight text-amber-400 font-display whitespace-nowrap shrink-0"
        >
          PokéConnect
        </a>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav className="flex items-center gap-6 text-sm font-medium text-slate-300 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('arena')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
              activeTab === 'arena'
                ? 'text-amber-400 border-amber-400'
                : 'border-transparent hover:text-white hover:border-slate-600'
            }`}
          >
            Bàn Đấu
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pokedex')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
              activeTab === 'pokedex'
                ? 'text-amber-400 border-amber-400'
                : 'border-transparent hover:text-white hover:border-slate-600'
            }`}
          >
            Pokédex
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rules')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
              activeTab === 'rules'
                ? 'text-amber-400 border-amber-400'
                : 'border-transparent hover:text-white hover:border-slate-600'
            }`}
          >
            Luật Chơi
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('records')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
              activeTab === 'records'
                ? 'text-amber-400 border-amber-400'
                : 'border-transparent hover:text-white hover:border-slate-600'
            }`}
          >
            Kỷ Lục
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => startNewGame()}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
          >
            Ván Mới
          </button>
        </div>
      </header>

      {/* MAIN WORKSPACE CONTAINER */}
      <main className="poke-main flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 py-4 flex flex-col">
        {/* TAB 1: ARENA / GAMEPLAY */}
        {activeTab === 'arena' && (
          <div className="flex-1 flex flex-col gap-4">
            {/* Sleek Single-Line HUD & Tactical Toolbar */}
            <section className="bg-[#1E293B] border border-slate-700/80 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-4">
              {/* Left: Compact Level & Core Inline Stats */}
              <div className="flex items-center gap-4 sm:gap-5 whitespace-nowrap shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white font-display">
                    Màn {String(currentLevel).padStart(2, '0')}/10
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-xs font-medium text-amber-300">
                    {levelConfig.directionLabel}
                  </span>
                </div>

                <div className="h-4 w-px bg-slate-700/80" />

                <div className="flex items-center gap-4 sm:gap-5 text-xs">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-slate-400">Điểm</span>
                    <span className="text-base font-bold font-mono tabular-nums text-amber-400">
                      {score.toLocaleString('vi-VN')}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-1.5">
                    <span className="text-slate-400">Còn lại</span>
                    <span className="text-base font-bold font-mono tabular-nums text-slate-100">
                      {remainingTiles / 2} cặp
                    </span>
                  </div>

                  {combo > 0 && (
                    <div className="flex items-center gap-1.5 text-emerald-400 font-mono tabular-nums font-bold">
                      <span>Combo x{combo}</span>
                      <div className="w-10 h-1.5 bg-slate-900 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-400 transition-all duration-100"
                          style={{ width: `${comboPercent}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Center: Uncluttered Single-Line Timer Bar */}
              <div className="flex-1 min-w-[180px] max-w-sm flex items-center gap-2.5">
                <Clock
                  className={`w-4 h-4 shrink-0 ${
                    timeLeft <= 30 ? 'text-rose-400' : 'text-amber-400'
                  }`}
                />
                <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-700/60">
                  <div
                    className={`h-full transition-all duration-300 ${
                      timePercent > 50
                        ? 'bg-emerald-500'
                        : timePercent > 22
                        ? 'bg-amber-400'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${timePercent}%` }}
                  />
                </div>
                <span
                  className={`font-mono tabular-nums font-bold text-sm whitespace-nowrap shrink-0 ${
                    timeLeft <= 30 ? 'text-rose-400' : 'text-slate-100'
                  }`}
                >
                  {formatTime(timeLeft)}
                </span>
              </div>

              {/* Right: Compact Action Controls */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleUseHint}
                  disabled={gameState !== 'PLAYING' || hintsLeft <= 0}
                  title="Gợi ý nước đi (Phím F)"
                  className="h-8 px-3 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-600/80 disabled:opacity-40 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Gợi ý ({hintsLeft})</span>
                </button>

                <button
                  type="button"
                  onClick={handleManualShuffle}
                  disabled={gameState !== 'PLAYING' || shufflesLeft <= 0}
                  title="Đáo trộn bàn cờ (Phím R)"
                  className="h-8 px-3 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-600/80 disabled:opacity-40 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Đáo bài ({shufflesLeft})</span>
                </button>

                <div className="h-4 w-px bg-slate-700/80 mx-0.5" />

                <button
                  type="button"
                  onClick={handleToggleArtStyle}
                  title="Đổi đồ họa: Artwork HD hoặc Vector 2D"
                  className="h-8 px-2.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/80 transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                  <span className="font-mono text-[11px]">
                    {artStyle === 'official' ? 'HD' : '2D'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (gameState === 'PLAYING') setGameState('PAUSED');
                    else if (gameState === 'PAUSED') setGameState('PLAYING');
                  }}
                  disabled={gameState !== 'PLAYING' && gameState !== 'PAUSED'}
                  title={gameState === 'PAUSED' ? 'Tiếp tục (Phím P)' : 'Tạm dừng (Phím P)'}
                  aria-label="Tạm dừng hoặc tiếp tục"
                  className="h-8 w-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/80 disabled:opacity-40 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                >
                  {gameState === 'PAUSED' ? (
                    <Play className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Pause className="w-3.5 h-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  title="Bật/Tắt Âm Thanh (Phím M)"
                  aria-label="Bật hoặc tắt âm thanh"
                  className="h-8 w-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600/80 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                >
                  {isMuted ? (
                    <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                </button>
              </div>
            </section>

            {/* MAIN ARENA SPLIT: Playable Board + Compact Tactical Inspector Sidebar */}
            <div className="arena-split flex-1 grid grid-cols-1 xl:grid-cols-[1fr_248px] gap-4 items-start">
              {/* CENTER ARENA BOARD */}
              <div className="arena-stage relative bg-[#0F1E36] border border-slate-700/80 rounded-xl p-2 sm:p-4 flex flex-col items-center justify-center min-h-[520px] overflow-hidden shadow-lg">
                {/* Subtle Grid Texture Background */}
                <div
                  className="absolute inset-0 opacity-15 pointer-events-none"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 50% 35%, #38BDF8 0%, transparent 65%), linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)',
                    backgroundSize: '100% 100%, 36px 36px, 36px 36px',
                  }}
                />

                {/* Status Notification Toast */}
                {statusBanner && (
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-lg bg-slate-900/95 border border-amber-400/60 text-xs font-medium text-amber-300 shadow-md whitespace-nowrap">
                    {statusBanner}
                  </div>
                )}

                {/* Active Zap Points Callout */}
                {activeZap && (
                  <div className="absolute top-3 right-4 z-20 px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-mono text-xs font-bold shadow-md animate-zap">
                    +{activeZap.pointsEarned} điểm · {activeZap.pokemonName} ({activeZap.turns} góc rẽ)
                  </div>
                )}

                {/* PADDED ONET GRID CONTAINER WITH COMPACT OUTER LANES */}
                <div
                  className="arena-grid relative w-full max-w-[1020px] my-auto"
                  style={{
                    '--board-ratio': (preset.cols + 2 * OUTER_BORDER_RATIO) / (preset.rows + 2 * OUTER_BORDER_RATIO),
                    aspectRatio: `${preset.cols + 2 * OUTER_BORDER_RATIO} / ${
                      preset.rows + 2 * OUTER_BORDER_RATIO
                    }`,
                  } as React.CSSProperties}
                >
                  {/* SVG Connection Path Overlay (Aligned with compact outer lanes) */}
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none z-20"
                  >
                    {/* Hint Preview Dashed Path */}
                    {hintPair && (
                      <g>
                        <polyline
                          points={buildSvgPointsString(hintPair.path)}
                          fill="none"
                          stroke="#38BDF8"
                          strokeWidth="0.9"
                          strokeDasharray="1.8 1.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {hintPair.path.map((pt, idx) => {
                          const { x, y } = getPointPercentage(pt);
                          return (
                            <circle
                              key={`hint-node-${idx}`}
                              cx={x}
                              cy={y}
                              r="1.1"
                              fill="#38BDF8"
                            />
                          );
                        })}
                      </g>
                    )}

                    {/* Electric Thunderbolt Match Line */}
                    {activeZap && (
                      <g className="animate-zap">
                        {/* Outer Glow */}
                        <polyline
                          points={buildSvgPointsString(activeZap.path)}
                          fill="none"
                          stroke="#F59E0B"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity="0.5"
                        />
                        {/* Core Electric Beam */}
                        <polyline
                          points={buildSvgPointsString(activeZap.path)}
                          fill="none"
                          stroke="#FEF08A"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {/* Corner & Endpoint Sparks */}
                        {activeZap.path.map((pt, idx) => {
                          const { x, y } = getPointPercentage(pt);
                          return (
                            <g key={`zap-vertex-${idx}`}>
                              <circle cx={x} cy={y} r="1.9" fill="#F59E0B" />
                              <circle cx={x} cy={y} r="1.0" fill="#FFFFFF" />
                            </g>
                          );
                        })}
                      </g>
                    )}
                  </svg>

                  {/* PADDED GRID CELLS WITH PROPORTIONAL OUTER LANES */}
                  <div
                    className="grid gap-1 sm:gap-1.5 w-full h-full"
                    style={{
                      gridTemplateColumns: `${OUTER_BORDER_RATIO}fr repeat(${preset.cols}, minmax(0, 1fr)) ${OUTER_BORDER_RATIO}fr`,
                      gridTemplateRows: `${OUTER_BORDER_RATIO}fr repeat(${preset.rows}, minmax(0, 1fr)) ${OUTER_BORDER_RATIO}fr`,
                    }}
                  >
                    {grid.map((row, rIdx) =>
                      row.map((cell, cIdx) => {
                        const isOuterMargin =
                          rIdx === 0 ||
                          rIdx === preset.rows + 1 ||
                          cIdx === 0 ||
                          cIdx === preset.cols + 1;

                        if (isOuterMargin || !cell) {
                          return (
                            <div
                              key={`empty-${rIdx}-${cIdx}`}
                              className={`rounded-md ${
                                isOuterMargin
                                  ? 'pointer-events-none opacity-0'
                                  : 'bg-slate-900/25 border border-slate-800/35'
                              }`}
                            />
                          );
                        }

                        const species = pokemonMap.get(cell.pokemonId) || POKEMON_SPECIES[0];
                        const isSelected =
                          selectedPoint?.r === rIdx && selectedPoint?.c === cIdx;
                        const isBeingZapped =
                          (activeZap?.p1.r === rIdx && activeZap?.p1.c === cIdx) ||
                          (activeZap?.p2.r === rIdx && activeZap?.p2.c === cIdx);
                        const isHinted =
                          (hintPair?.p1.r === rIdx && hintPair?.p1.c === cIdx) ||
                          (hintPair?.p2.r === rIdx && hintPair?.p2.c === cIdx);
                        const isInvalid =
                          (invalidPair?.[0].r === rIdx && invalidPair?.[0].c === cIdx) ||
                          (invalidPair?.[1].r === rIdx && invalidPair?.[1].c === cIdx);

                        return (
                          <button
                            key={cell.instanceId}
                            type="button"
                            onClick={() => handleTileClick(rIdx, cIdx)}
                            aria-label={`${species.name} tại hàng ${rIdx} cột ${cIdx}`}
                            style={{
                              backgroundColor:
                                isSelected || isBeingZapped ? '#FEF08A' : species.bgTint,
                              borderColor: isSelected
                                ? '#F59E0B'
                                : species.borderTint,
                            }}
                            className={`group relative w-full h-full rounded-lg p-1 flex flex-col items-center justify-center select-none cursor-pointer transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-amber-400 border-b-[3px] ${
                              isSelected || isBeingZapped
                                ? '-translate-y-1 ring-3 ring-amber-400 shadow-lg z-10 scale-105'
                                : isHinted
                                ? 'ring-3 ring-sky-400 -translate-y-0.5 shadow-md z-10'
                                : 'hover:-translate-y-0.5 border border-slate-900/20 shadow-sm'
                            } ${isInvalid ? 'animate-shake ring-2 ring-rose-500' : ''}`}
                          >
                            {/* Pokédex Number in Top-Left Corner for Instant Species Disambiguation */}
                            <span
                              className="absolute top-0.5 left-1 text-[9px] font-mono font-bold leading-none opacity-75 pointer-events-none hidden sm:inline"
                              style={{ color: '#0F172A' }}
                            >
                              {species.dexNumber}
                            </span>

                            {/* Elemental Color Corner Dot */}
                            <span
                              className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full pointer-events-none"
                              style={{ backgroundColor: species.accentHex }}
                            />

                            {/* Pokémon Portrait (Official HD Sprite or Custom Vector SVG) */}
                            <div className="w-[82%] h-[82%] transition-transform duration-150 group-hover:scale-105">
                              <PokemonAvatar species={species} artStyle={artStyle} />
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* OVERLAY: STREAMLINED TITLE MENU STATE */}
                {gameState === 'TITLE_MENU' && (
                  <div className="absolute inset-0 z-20 bg-[#0B132B]/90 backdrop-blur-md flex items-center justify-center p-4">
                    <div className="max-w-md w-full bg-[#1E293B] border border-slate-700/90 rounded-2xl p-6 shadow-2xl flex flex-col gap-5">
                      {/* Compact Header */}
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 shrink-0 bg-amber-400/15 border border-amber-400/30 rounded-xl p-1.5">
                          <PokemonAvatar species={POKEMON_SPECIES[0]} artStyle={artStyle} />
                        </div>
                        <div>
                          <h2 className="text-xl font-bold text-white font-display tracking-tight">
                            PokéConnect Pikachu
                          </h2>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Nối các cặp Pokémon giống nhau tối đa 3 đoạn thẳng.
                          </p>
                        </div>
                      </div>

                      {/* Segmented Difficulty Control (No nested cards) */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-300">Quy mô bàn cờ</span>
                          <span className="text-slate-400">
                            {(preset.rows * preset.cols) / 2} cặp Pokémon
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-900/90 rounded-xl border border-slate-800">
                          {(Object.keys(DIFFICULTY_PRESETS) as DifficultyKey[]).map((key) => {
                            const active = difficulty === key;
                            const shortName =
                              key === 'casual'
                                ? '6×10 Dễ'
                                : key === 'classic'
                                ? '8×12 Chuẩn'
                                : '8×14 Đại Sư';
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() => setDifficulty(key)}
                                className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                                  active
                                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                                    : 'text-slate-400 hover:text-white'
                                }`}
                              >
                                {shortName}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Compact 10-Level Selector */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-300">Màn khởi đầu</span>
                          <span className="text-amber-300 font-medium">
                            Màn {startingLevelChoice} ·{' '}
                            {LEVEL_CONFIGS[startingLevelChoice - 1].directionLabel}
                          </span>
                        </div>
                        <div className="grid grid-cols-10 gap-1 p-1 bg-slate-900/90 rounded-xl border border-slate-800">
                          {LEVEL_CONFIGS.map((cfg) => (
                            <button
                              key={cfg.level}
                              type="button"
                              onClick={() => setStartingLevelChoice(cfg.level)}
                              className={`py-1.5 rounded-lg font-mono text-xs font-bold transition-colors cursor-pointer ${
                                startingLevelChoice === cfg.level
                                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              {cfg.level}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Primary Action Footer */}
                      <div className="flex items-center gap-2.5 pt-1">
                        {savedSession && savedSession.score > 0 && (
                          <button
                            type="button"
                            onClick={resumeSavedGame}
                            className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-600/80 font-semibold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Tiếp tục (Màn {savedSession.currentLevel})
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => startNewGame(difficulty, startingLevelChoice)}
                          className="flex-1 py-2.5 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer shadow-md"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          <span>Bắt Đầu Chơi</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* OVERLAY: PAUSED STATE */}
                {gameState === 'PAUSED' && (
                  <div className="absolute inset-0 z-20 bg-[#0B132B]/95 backdrop-blur-md flex items-center justify-center p-6">
                    <div className="max-w-md w-full bg-[#1E293B] border border-slate-700 rounded-2xl p-6 text-center flex flex-col items-center gap-4 shadow-2xl">
                      <Pause className="w-10 h-10 text-amber-400" />
                      <div>
                        <h2 className="text-2xl font-bold text-white font-display">
                          Đang Tạm Dừng
                        </h2>
                        <p className="text-xs text-slate-400 mt-1">
                          Bàn cờ được ẩn tạm thời để giữ tính công bằng cho thời gian thi đấu.
                        </p>
                      </div>
                      <div className="flex items-center gap-3 w-full pt-2">
                        <button
                          type="button"
                          onClick={() => setGameState('PLAYING')}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Tiếp Tục Ván Đấu
                        </button>
                        <button
                          type="button"
                          onClick={() => setGameState('TITLE_MENU')}
                          className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-600 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Đổi Chế Độ
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* OVERLAY: ROUND SUMMARY / VICTORY MODAL */}
                {gameState === 'ROUND_SUMMARY' && (
                  <div className="absolute inset-0 z-20 bg-[#0B132B]/92 backdrop-blur-md flex items-center justify-center p-6">
                    <div className="max-w-md w-full bg-[#1E293B] border border-slate-700 rounded-2xl p-6 sm:p-7 text-center flex flex-col items-center gap-5 shadow-2xl">
                      <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
                        <Trophy className="w-8 h-8" />
                      </div>

                      <div>
                        <div className="text-xs text-emerald-400 font-medium">
                          <span>Hoàn Thành Xuất Sắc</span>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span>Màn {String(currentLevel).padStart(2, '0')}</span>
                        </div>
                        <h2 className="text-2xl font-bold text-white font-display mt-1">
                          {currentLevel >= 10
                            ? 'Nhà Vô Địch Liên Minh PokéConnect!'
                            : `Vượt Qua ${levelConfig.title}`}
                        </h2>
                      </div>

                      <div className="w-full grid grid-cols-3 gap-2.5 bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 text-center">
                        <div>
                          <div className="text-[11px] text-slate-400">Tổng Điểm</div>
                          <div className="text-base font-bold font-mono tabular-nums text-amber-400 mt-0.5">
                            {score.toLocaleString('vi-VN')}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">Thưởng Giờ</div>
                          <div className="text-base font-bold font-mono tabular-nums text-emerald-400 mt-0.5">
                            +{Math.floor(timeLeft * 15)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">Combo Đỉnh</div>
                          <div className="text-base font-bold font-mono tabular-nums text-sky-400 mt-0.5">
                            x{maxCombo}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 w-full">
                        {currentLevel < 10 ? (
                          <button
                            type="button"
                            onClick={startNextLevel}
                            className="flex-1 py-3 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                          >
                            <span>Qua Màn {currentLevel + 1}</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startNewGame(difficulty, 1)}
                            className="flex-1 py-3 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                          >
                            <RotateCcw className="w-4 h-4" />
                            <span>Chơi Lại Từ Đầu</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* OVERLAY: GAME OVER MODAL */}
                {gameState === 'GAME_OVER' && (
                  <div className="absolute inset-0 z-20 bg-[#0B132B]/92 backdrop-blur-md flex items-center justify-center p-6">
                    <div className="max-w-md w-full bg-[#1E293B] border border-slate-700 rounded-2xl p-6 sm:p-7 text-center flex flex-col items-center gap-5 shadow-2xl">
                      <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-400/40 flex items-center justify-center text-rose-400">
                        <Clock className="w-8 h-8" />
                      </div>

                      <div>
                        <div className="text-xs text-rose-400 font-medium">
                          <span>Hết Thời Gian Thi Đấu</span>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span>Màn {String(currentLevel).padStart(2, '0')}</span>
                        </div>
                        <h2 className="text-2xl font-bold text-white font-display mt-1">
                          Trận Đấu Khép Lại
                        </h2>
                        <p className="text-xs text-slate-400 mt-1">
                          Điểm số của bạn đã được lưu vào bảng Kỷ Lục cá nhân.
                        </p>
                      </div>

                      <div className="w-full grid grid-cols-3 gap-2.5 bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 text-center">
                        <div>
                          <div className="text-[11px] text-slate-400">Điểm Đạt</div>
                          <div className="text-base font-bold font-mono tabular-nums text-amber-400 mt-0.5">
                            {score.toLocaleString('vi-VN')}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">Màn Dừng</div>
                          <div className="text-base font-bold font-mono tabular-nums text-slate-200 mt-0.5">
                            {currentLevel} / 10
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">Combo Đỉnh</div>
                          <div className="text-base font-bold font-mono tabular-nums text-emerald-400 mt-0.5">
                            x{maxCombo}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 w-full">
                        <button
                          type="button"
                          onClick={() => startNewGame(difficulty, currentLevel)}
                          className="flex-1 py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>Thử Lại Màn Này</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setGameState('TITLE_MENU')}
                          className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-600 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Menu Chính
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT COMPACT TACTICAL SIDEBAR */}
              <aside className="bg-[#1E293B] border border-slate-700/80 rounded-xl p-4 flex flex-col gap-4">
                {/* 1. Unboxed Active Pokémon Inspector */}
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl p-1.5 shrink-0 border border-slate-700/50"
                    style={{ backgroundColor: lastInspectedPokemon.bgTint }}
                  >
                    <PokemonAvatar species={lastInspectedPokemon} artStyle={artStyle} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-white font-display truncate">
                        {lastInspectedPokemon.name}
                      </span>
                      <span className="text-xs font-mono text-amber-400 shrink-0">
                        {lastInspectedPokemon.dexNumber}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 truncate">
                      <span>{lastInspectedPokemon.typeVi}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>Đã ghép {pokedexCounts[lastInspectedPokemon.id] || 0}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Compact Level Selector (M1..M10) */}
                <div className="flex flex-col gap-2 border-t border-slate-800 pt-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200 truncate">
                      {levelConfig.title}
                    </span>
                    <span className="text-sky-400 font-mono whitespace-nowrap shrink-0">
                      {validPairsList.length} nước đi
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">
                    {levelConfig.ruleSummary}
                  </p>

                  <div className="grid grid-cols-5 gap-1 pt-0.5">
                    {LEVEL_CONFIGS.map((lvl) => {
                      const isCurrent = lvl.level === currentLevel;
                      return (
                        <button
                          key={lvl.level}
                          type="button"
                          onClick={() => startNewGame(difficulty, lvl.level)}
                          title={`Màn ${lvl.level}: ${lvl.title} (${lvl.directionLabel})`}
                          className={`py-1 rounded-md font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-amber-400 text-slate-950 font-bold'
                              : 'bg-slate-900/70 text-slate-400 hover:text-white border border-slate-800'
                          }`}
                        >
                          M{lvl.level}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Single-Row Segmented Difficulty Switcher */}
                <div className="flex flex-col gap-1.5 border-t border-slate-800 pt-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">Quy mô bàn cờ</span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {(preset.rows * preset.cols) / 2} cặp
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-slate-900/90 rounded-lg border border-slate-800">
                    {(Object.keys(DIFFICULTY_PRESETS) as DifficultyKey[]).map((key) => {
                      const active = difficulty === key;
                      const shortCode =
                        key === 'casual' ? '6×10' : key === 'classic' ? '8×12' : '8×14';
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => startNewGame(key, currentLevel)}
                          className={`py-1.5 rounded-md font-mono text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {shortCode}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}

        {/* TAB 2: POKEDEX COLLECTION */}
        {activeTab === 'pokedex' && (
          <div className="flex flex-col gap-6 py-2">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-5">
              <div>
                <div className="text-xs text-slate-400">
                  <span>Bộ Sưu Tập Huấn Luyện Viên</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span className="text-amber-400 font-mono">
                    Đã mở khóa {unlockedSpeciesCount} / {POKEMON_SPECIES.length} loài
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white font-display mt-1">
                  Từ Điển Pokédex Cổ Điển
                </h1>
              </div>

              {/* Interactive Filter Controls */}
              <div className="flex items-center flex-wrap gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                {[
                  { id: 'ALL', label: 'Tất Cả (36)' },
                  { id: 'Electric', label: 'Điện' },
                  { id: 'Fire', label: 'Lửa' },
                  { id: 'Water', label: 'Nước' },
                  { id: 'Grass', label: 'Cỏ' },
                  { id: 'MYSTIC', label: 'Tâm Linh & Tiên' },
                  { id: 'OTHER', label: 'Hệ Khác' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPokedexFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      pokedexFilter === tab.id
                        ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
              {filteredSpecies.map((species) => {
                const count = pokedexCounts[species.id] || 0;
                const isDiscovered = count > 0;
                return (
                  <div
                    key={species.id}
                    className={`rounded-xl p-3.5 border transition-colors flex flex-col items-center text-center gap-2.5 ${
                      isDiscovered
                        ? 'bg-[#1E293B] border-slate-700'
                        : 'bg-slate-900/60 border-slate-800/80 opacity-75'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>{species.dexNumber}</span>
                      <span>{species.typeVi}</span>
                    </div>

                    <div
                      className="w-16 h-16 rounded-xl p-2 border border-slate-900/15"
                      style={{ backgroundColor: species.bgTint }}
                    >
                      <PokemonAvatar species={species} artStyle={artStyle} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-white font-display">
                        {species.name}
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {species.featureTag}
                      </p>
                    </div>

                    <div className="w-full pt-2 border-t border-slate-800 text-[11px] font-mono text-amber-300">
                      Đã ghép: {count} cặp
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: RULES & PATH VISUALIZER */}
        {activeTab === 'rules' && (
          <div className="flex flex-col gap-8 py-2 max-w-5xl mx-auto w-full">
            <div className="border-b border-slate-800 pb-5">
              <div className="text-xs text-amber-400">
                <span>Cẩm Nang Chiến Thuật</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>Thuật Toán Nối 3 Đoạn Thẳng</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white font-display mt-1">
                Luật Chơi Pikachu Onet Cổ Điển
              </h1>
              <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
                Hai ô Pokémon giống nhau có thể ghép nối nếu đường đi giữa chúng không bị cản bởi ô khác
                và chuyển hướng tối đa 2 lần (tạo thành 1, 2 hoặc 3 đoạn thẳng).
              </p>
            </div>

            {/* 3 Visual Connection Diagrams */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-[#1E293B] border border-slate-700/80 rounded-xl p-5 flex flex-col gap-3">
                <div className="text-xs text-emerald-400 font-mono">01. Nối Thẳng (0 Góc Rẽ)</div>
                <h3 className="text-base font-bold text-white font-display">
                  1 Đoạn Thẳng Trực Tiếp
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Hai Pokémon nằm liền kề nhau hoặc nằm trên cùng một hàng/cột mà các ô ở giữa đã được dọn trống.
                </p>
                <div className="mt-auto pt-3">
                  <svg viewBox="0 0 200 70" className="w-full h-16 bg-slate-900 rounded-lg p-2 border border-slate-800">
                    <rect x="20" y="15" width="40" height="40" rx="6" fill="#FEF08A" />
                    <rect x="140" y="15" width="40" height="40" rx="6" fill="#FEF08A" />
                    <line x1="60" y1="35" x2="140" y2="35" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
                    <circle cx="40" cy="35" r="8" fill="#EF4444" />
                    <circle cx="160" cy="35" r="8" fill="#EF4444" />
                  </svg>
                </div>
              </div>

              <div className="bg-[#1E293B] border border-slate-700/80 rounded-xl p-5 flex flex-col gap-3">
                <div className="text-xs text-amber-400 font-mono">02. Chữ L (1 Góc Rẽ)</div>
                <h3 className="text-base font-bold text-white font-display">
                  2 Đoạn Thẳng Vuông Góc
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Đường nối đi ngang rồi rẽ dọc (hoặc ngược lại) qua 1 ô góc trống duy nhất để chạm tới Pokémon đích.
                </p>
                <div className="mt-auto pt-3">
                  <svg viewBox="0 0 200 70" className="w-full h-16 bg-slate-900 rounded-lg p-2 border border-slate-800">
                    <rect x="20" y="10" width="32" height="32" rx="5" fill="#BAE6FD" />
                    <rect x="145" y="32" width="32" height="32" rx="5" fill="#BAE6FD" />
                    <polyline
                      points="52,26 161,26 161,32"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="161" cy="26" r="4" fill="#FFFFFF" />
                  </svg>
                </div>
              </div>

              <div className="bg-[#1E293B] border border-slate-700/80 rounded-xl p-5 flex flex-col gap-3">
                <div className="text-xs text-sky-400 font-mono">03. Chữ U & Chữ Z (2 Góc Rẽ)</div>
                <h3 className="text-base font-bold text-white font-display">
                  3 Đoạn Thẳng Vòng Biên
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Đường nối có thể vòng ra ngoài rìa bàn cờ hoặc xuyên qua hành lang trống với tối đa 2 điểm rẽ góc.
                </p>
                <div className="mt-auto pt-3">
                  <svg viewBox="0 0 200 70" className="w-full h-16 bg-slate-900 rounded-lg p-2 border border-slate-800">
                    <rect x="25" y="25" width="32" height="32" rx="5" fill="#D1FAE5" />
                    <rect x="84" y="25" width="32" height="32" rx="5" fill="#334155" />
                    <rect x="143" y="25" width="32" height="32" rx="5" fill="#D1FAE5" />
                    <polyline
                      points="41,25 41,10 159,10 159,25"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="41" cy="10" r="3.5" fill="#FFFFFF" />
                    <circle cx="159" cy="10" r="3.5" fill="#FFFFFF" />
                  </svg>
                </div>
              </div>
            </div>

            {/* 10 Level Gravity Rules Table */}
            <div className="bg-[#1E293B] border border-slate-700/80 rounded-xl p-5">
              <h2 className="text-lg font-bold text-white font-display mb-4">
                10 Màn Chơi & Quy Luật Dịch Chuyển Bàn Cờ
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {LEVEL_CONFIGS.map((cfg) => (
                  <div
                    key={cfg.level}
                    className="p-3.5 rounded-lg bg-slate-900/75 border border-slate-800 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs text-slate-400 font-mono">
                        <span>Màn {String(cfg.level).padStart(2, '0')}</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span className="text-amber-300">{cfg.directionLabel}</span>
                      </div>
                      <div className="text-sm font-bold text-white mt-0.5">{cfg.title}</div>
                      <p className="text-xs text-slate-400 mt-1">{cfg.ruleSummary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startNewGame(difficulty, cfg.level)}
                      className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-amber-400 hover:text-slate-950 text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Chơi Màn {cfg.level}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: HIGH SCORES & RECORDS */}
        {activeTab === 'records' && (
          <div className="flex flex-col gap-6 py-2 max-w-4xl mx-auto w-full">
            <div className="flex items-end justify-between border-b border-slate-800 pb-5">
              <div>
                <div className="text-xs text-amber-400">
                  <span>Bảng Vàng Thành Tích</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>Lưu Trữ Trực Tiếp</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white font-display mt-1">
                  Kỷ Lục Huấn Luyện Viên
                </h1>
              </div>

              {highScores.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setHighScores([]);
                    try {
                      localStorage.removeItem('pokeconnect_scores_v1');
                    } catch {
                      // ignore
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-rose-400 bg-slate-900 border border-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Xóa Lịch Sử
                </button>
              )}
            </div>

            {highScores.length === 0 ? (
              <div className="bg-[#1E293B] border border-slate-700/80 rounded-xl p-10 text-center flex flex-col items-center gap-3">
                <Award className="w-10 h-10 text-amber-400" />
                <h2 className="text-lg font-bold text-white font-display">
                  Chưa Có Kỷ Lục Nào Được Ghi Nhận
                </h2>
                <p className="text-xs text-slate-400 max-w-md">
                  Hãy hoàn thành hoặc kết thúc một ván đấu tại Bàn Đấu để lưu điểm số, cấp độ màn và chuỗi Combo cao nhất của bạn.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('arena');
                    startNewGame();
                  }}
                  className="mt-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
                >
                  Vào Bàn Đấu Ngay
                </button>
              </div>
            ) : (
              <div className="bg-[#1E293B] border border-slate-700/80 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700/80 text-xs text-slate-400 bg-slate-900/50">
                      <th className="py-3 px-4 font-semibold">Hạng</th>
                      <th className="py-3 px-4 font-semibold">Điểm Số</th>
                      <th className="py-3 px-4 font-semibold">Chế Độ</th>
                      <th className="py-3 px-4 font-semibold">Màn Đạt</th>
                      <th className="py-3 px-4 font-semibold">Combo Đỉnh</th>
                      <th className="py-3 px-4 font-semibold">Ngày</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-sm">
                    {highScores.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4 font-mono tabular-nums font-bold text-amber-400">
                          #{idx + 1}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums font-bold text-white">
                          {item.score.toLocaleString('vi-VN')}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-300">
                          {DIFFICULTY_PRESETS[item.difficulty]?.label || item.difficulty}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-xs text-emerald-400">
                          Màn {String(item.levelReached).padStart(2, '0')} / 10
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-xs text-sky-300">
                          x{item.maxCombo}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-400">
                          {item.date}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
