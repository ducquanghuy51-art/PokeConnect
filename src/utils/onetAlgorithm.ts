export interface GridPoint {
  r: number;
  c: number;
}

export interface TileCell {
  instanceId: string;
  pokemonId: number;
}

export type PaddedGrid = (TileCell | null)[][];

export interface LevelConfig {
  level: number;
  title: string;
  ruleSummary: string;
  directionLabel: string;
  timeLimitSec: number;
  speciesCount: number;
}

export const LEVEL_CONFIGS: LevelConfig[] = [
  {
    level: 1,
    title: 'Thung Lũng Khởi Nguyên',
    ruleSummary: 'Các ô giữ nguyên vị trí sau khi ghép cặp thành công.',
    directionLabel: 'Cố định',
    timeLimitSec: 210,
    speciesCount: 16,
  },
  {
    level: 2,
    title: 'Thác Nước Trọng Lực',
    ruleSummary: 'Các ô phía trên tự động rơi xuống lấp đầy khoảng trống.',
    directionLabel: 'Rơi xuống ↓',
    timeLimitSec: 205,
    speciesCount: 18,
  },
  {
    level: 3,
    title: 'Khinh Khí Cầu Gió Nam',
    ruleSummary: 'Các ô phía dưới đẩy ngược lên đỉnh bàn cờ.',
    directionLabel: 'Bay lên ↑',
    timeLimitSec: 200,
    speciesCount: 20,
  },
  {
    level: 4,
    title: 'Dòng Chảy Phương Tây',
    ruleSummary: 'Toàn bộ các ô bên phải trượt dồn về phía biên trái.',
    directionLabel: 'Dịch trái ←',
    timeLimitSec: 195,
    speciesCount: 22,
  },
  {
    level: 5,
    title: 'Cơn Lốc Phương Đông',
    ruleSummary: 'Toàn bộ các ô bên trái trượt dồn về phía biên phải.',
    directionLabel: 'Dịch phải →',
    timeLimitSec: 190,
    speciesCount: 24,
  },
  {
    level: 6,
    title: 'Hội Tụ Trục Dọc',
    ruleSummary: 'Hai nửa trái và phải cùng ép sát vào đường tâm dọc.',
    directionLabel: 'Hội tụ → ←',
    timeLimitSec: 185,
    speciesCount: 26,
  },
  {
    level: 7,
    title: 'Phân Tách Đại Dương',
    ruleSummary: 'Nửa trái dạt về biên trái, nửa phải dạt về biên phải.',
    directionLabel: 'Phân tán ← →',
    timeLimitSec: 180,
    speciesCount: 28,
  },
  {
    level: 8,
    title: 'Hội Tụ Đường Xích Đạo',
    ruleSummary: 'Nửa trên rơi xuống tâm, nửa dưới đẩy lên tâm bàn cờ.',
    directionLabel: 'Hội tụ ↓ ↑',
    timeLimitSec: 175,
    speciesCount: 30,
  },
  {
    level: 9,
    title: 'Cực Bắc & Cực Nam',
    ruleSummary: 'Nửa trên dồn lên biên bắc, nửa dưới rơi xuống biên nam.',
    directionLabel: 'Phân tán ↑ ↓',
    timeLimitSec: 170,
    speciesCount: 33,
  },
  {
    level: 10,
    title: 'Đấu Trường Liên Minh Vô Địch',
    ruleSummary: 'Xoáy kép hội tụ cả chiều dọc lẫn chiều ngang về tâm điểm.',
    directionLabel: 'Xoáy tâm ✦',
    timeLimitSec: 165,
    speciesCount: 36,
  },
];

// Check if straight horizontal or vertical segment between p1 and p2 (exclusive) is completely empty
function isLineClear(grid: PaddedGrid, p1: GridPoint, p2: GridPoint): boolean {
  if (p1.r === p2.r) {
    const minC = Math.min(p1.c, p2.c);
    const maxC = Math.max(p1.c, p2.c);
    for (let c = minC + 1; c < maxC; c++) {
      if (grid[p1.r][c] !== null) return false;
    }
    return true;
  }
  if (p1.c === p2.c) {
    const minR = Math.min(p1.r, p2.r);
    const maxR = Math.max(p1.r, p2.r);
    for (let r = minR + 1; r < maxR; r++) {
      if (grid[r][p1.c] !== null) return false;
    }
    return true;
  }
  return false;
}

function manhattanPathLength(points: GridPoint[]): number {
  let dist = 0;
  for (let i = 0; i < points.length - 1; i++) {
    dist += Math.abs(points[i + 1].r - points[i].r) + Math.abs(points[i + 1].c - points[i].c);
  }
  return dist;
}

/**
 * Finds the shortest valid Onet connection path with at most 3 segments (0, 1, or 2 turns).
 * Returns an array of key vertices [start, ...corners, end] or null if no valid connection exists.
 */
export function findConnectionPath(
  grid: PaddedGrid,
  p1: GridPoint,
  p2: GridPoint
): GridPoint[] | null {
  if (p1.r === p2.r && p1.c === p2.c) return null;

  const cell1 = grid[p1.r]?.[p1.c];
  const cell2 = grid[p2.r]?.[p2.c];
  if (!cell1 || !cell2 || cell1.pokemonId !== cell2.pokemonId) return null;

  const totalRows = grid.length;
  const totalCols = grid[0].length;

  // Case 0: 0 turns (1 straight segment)
  if ((p1.r === p2.r || p1.c === p2.c) && isLineClear(grid, p1, p2)) {
    return [p1, p2];
  }

  // Case 1: 1 turn (2 segments, L-shape)
  const cornerA: GridPoint = { r: p1.r, c: p2.c };
  if (
    grid[cornerA.r][cornerA.c] === null &&
    isLineClear(grid, p1, cornerA) &&
    isLineClear(grid, cornerA, p2)
  ) {
    return [p1, cornerA, p2];
  }

  const cornerB: GridPoint = { r: p2.r, c: p1.c };
  if (
    grid[cornerB.r][cornerB.c] === null &&
    isLineClear(grid, p1, cornerB) &&
    isLineClear(grid, cornerB, p2)
  ) {
    return [p1, cornerB, p2];
  }

  // Case 2: 2 turns (3 segments, U-shape or Z-shape)
  let bestPath: GridPoint[] | null = null;
  let bestLength = Infinity;

  // Scan all horizontal bridges at row r
  for (let r = 0; r < totalRows; r++) {
    if (r === p1.r || r === p2.r) continue;
    const c1: GridPoint = { r, c: p1.c };
    const c2: GridPoint = { r, c: p2.c };
    if (
      grid[c1.r][c1.c] === null &&
      grid[c2.r][c2.c] === null &&
      isLineClear(grid, p1, c1) &&
      isLineClear(grid, c1, c2) &&
      isLineClear(grid, c2, p2)
    ) {
      const candidate = [p1, c1, c2, p2];
      const len = manhattanPathLength(candidate);
      if (len < bestLength) {
        bestLength = len;
        bestPath = candidate;
      }
    }
  }

  // Scan all vertical bridges at col c
  for (let c = 0; c < totalCols; c++) {
    if (c === p1.c || c === p2.c) continue;
    const c1: GridPoint = { r: p1.r, c };
    const c2: GridPoint = { r: p2.r, c };
    if (
      grid[c1.r][c1.c] === null &&
      grid[c2.r][c2.c] === null &&
      isLineClear(grid, p1, c1) &&
      isLineClear(grid, c1, c2) &&
      isLineClear(grid, c2, p2)
    ) {
      const candidate = [p1, c1, c2, p2];
      const len = manhattanPathLength(candidate);
      if (len < bestLength) {
        bestLength = len;
        bestPath = candidate;
      }
    }
  }

  return bestPath;
}

export interface ValidPairMatch {
  p1: GridPoint;
  p2: GridPoint;
  path: GridPoint[];
}

export function findAllValidPairs(grid: PaddedGrid): ValidPairMatch[] {
  const byPokemon = new Map<number, GridPoint[]>();
  const rows = grid.length - 2;
  const cols = grid[0].length - 2;

  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      const cell = grid[r][c];
      if (cell) {
        const list = byPokemon.get(cell.pokemonId) || [];
        list.push({ r, c });
        byPokemon.set(cell.pokemonId, list);
      }
    }
  }

  const matches: ValidPairMatch[] = [];
  byPokemon.forEach((points) => {
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const path = findConnectionPath(grid, points[i], points[j]);
        if (path) {
          matches.push({ p1: points[i], p2: points[j], path });
        }
      }
    }
  });

  return matches;
}

export function countRemainingTiles(grid: PaddedGrid): number {
  let count = 0;
  for (let r = 1; r < grid.length - 1; r++) {
    for (let c = 1; c < grid[0].length - 1; c++) {
      if (grid[r][c] !== null) count++;
    }
  }
  return count;
}

function fisherYates<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function shuffleBoard(grid: PaddedGrid): PaddedGrid {
  const occupiedCoords: GridPoint[] = [];
  const tiles: TileCell[] = [];

  for (let r = 1; r < grid.length - 1; r++) {
    for (let c = 1; c < grid[0].length - 1; c++) {
      const cell = grid[r][c];
      if (cell) {
        occupiedCoords.push({ r, c });
        tiles.push(cell);
      }
    }
  }

  if (tiles.length === 0) return grid;

  // Try up to 30 shuffles to ensure at least 1 valid connection exists
  for (let attempt = 0; attempt < 30; attempt++) {
    const shuffledTiles = fisherYates(tiles);
    const nextGrid: PaddedGrid = grid.map((row) => [...row]);
    occupiedCoords.forEach((pt, idx) => {
      nextGrid[pt.r][pt.c] = shuffledTiles[idx];
    });
    if (findAllValidPairs(nextGrid).length > 0) {
      return nextGrid;
    }
  }

  // Fallback: return a shuffled board
  const fallbackTiles = fisherYates(tiles);
  const fallbackGrid: PaddedGrid = grid.map((row) => [...row]);
  occupiedCoords.forEach((pt, idx) => {
    fallbackGrid[pt.r][pt.c] = fallbackTiles[idx];
  });
  return fallbackGrid;
}

export function createInitialBoard(
  rows: number,
  cols: number,
  speciesCount: number
): PaddedGrid {
  const totalPlayable = rows * cols;
  const totalPairs = Math.floor(totalPlayable / 2);

  // Pick species IDs 1..speciesCount
  const availableIds = Array.from({ length: speciesCount }, (_, i) => i + 1);
  const tiles: TileCell[] = [];

  for (let p = 0; p < totalPairs; p++) {
    const pokemonId = availableIds[p % availableIds.length];
    tiles.push(
      { instanceId: `tile-${p}-a-${Math.random().toString(36).slice(2, 7)}`, pokemonId },
      { instanceId: `tile-${p}-b-${Math.random().toString(36).slice(2, 7)}`, pokemonId }
    );
  }

  const emptyGrid: PaddedGrid = Array.from({ length: rows + 2 }, () =>
    Array.from({ length: cols + 2 }, () => null)
  );

  const shuffled = fisherYates(tiles);
  let idx = 0;
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      emptyGrid[r][c] = shuffled[idx++];
    }
  }

  if (findAllValidPairs(emptyGrid).length === 0) {
    return shuffleBoard(emptyGrid);
  }
  return emptyGrid;
}

// Helper functions for column/row compaction
function compactColumnDown(grid: PaddedGrid, col: number, rStart: number, rEnd: number) {
  const items: TileCell[] = [];
  for (let r = rStart; r <= rEnd; r++) {
    if (grid[r][col]) items.push(grid[r][col]!);
  }
  for (let r = rEnd; r >= rStart; r--) {
    grid[r][col] = items.length > 0 ? items.pop()! : null;
  }
}

function compactColumnUp(grid: PaddedGrid, col: number, rStart: number, rEnd: number) {
  const items: TileCell[] = [];
  for (let r = rStart; r <= rEnd; r++) {
    if (grid[r][col]) items.push(grid[r][col]!);
  }
  for (let r = rStart; r <= rEnd; r++) {
    grid[r][col] = items.length > 0 ? items.shift()! : null;
  }
}

function compactRowLeft(grid: PaddedGrid, row: number, cStart: number, cEnd: number) {
  const items: TileCell[] = [];
  for (let c = cStart; c <= cEnd; c++) {
    if (grid[row][c]) items.push(grid[row][c]!);
  }
  for (let c = cStart; c <= cEnd; c++) {
    grid[row][c] = items.length > 0 ? items.shift()! : null;
  }
}

function compactRowRight(grid: PaddedGrid, row: number, cStart: number, cEnd: number) {
  const items: TileCell[] = [];
  for (let c = cStart; c <= cEnd; c++) {
    if (grid[row][c]) items.push(grid[row][c]!);
  }
  for (let c = cEnd; c >= cStart; c--) {
    grid[row][c] = items.length > 0 ? items.pop()! : null;
  }
}

/**
 * Applies the level-specific Pikachu Onet board transformation after removing a matched pair.
 */
export function applyLevelShift(grid: PaddedGrid, level: number): PaddedGrid {
  const next: PaddedGrid = grid.map((row) => [...row]);
  const rows = next.length - 2;
  const cols = next[0].length - 2;
  const midRow = Math.floor(rows / 2);
  const midCol = Math.floor(cols / 2);

  switch (level) {
    case 1:
      // Static board
      break;
    case 2:
      // Gravity Down
      for (let c = 1; c <= cols; c++) {
        compactColumnDown(next, c, 1, rows);
      }
      break;
    case 3:
      // Float Up
      for (let c = 1; c <= cols; c++) {
        compactColumnUp(next, c, 1, rows);
      }
      break;
    case 4:
      // Slide Left
      for (let r = 1; r <= rows; r++) {
        compactRowLeft(next, r, 1, cols);
      }
      break;
    case 5:
      // Slide Right
      for (let r = 1; r <= rows; r++) {
        compactRowRight(next, r, 1, cols);
      }
      break;
    case 6:
      // Converge Horizontal toward vertical center axis
      for (let r = 1; r <= rows; r++) {
        compactRowRight(next, r, 1, midCol);
        compactRowLeft(next, r, midCol + 1, cols);
      }
      break;
    case 7:
      // Diverge Horizontal toward left and right outer edges
      for (let r = 1; r <= rows; r++) {
        compactRowLeft(next, r, 1, midCol);
        compactRowRight(next, r, midCol + 1, cols);
      }
      break;
    case 8:
      // Converge Vertical toward horizontal center axis
      for (let c = 1; c <= cols; c++) {
        compactColumnDown(next, c, 1, midRow);
        compactColumnUp(next, c, midRow + 1, rows);
      }
      break;
    case 9:
      // Diverge Vertical toward top and bottom edges
      for (let c = 1; c <= cols; c++) {
        compactColumnUp(next, c, 1, midRow);
        compactColumnDown(next, c, midRow + 1, rows);
      }
      break;
    case 10:
    default:
      // Cascade Center: Converge both vertically and horizontally
      for (let c = 1; c <= cols; c++) {
        compactColumnDown(next, c, 1, midRow);
        compactColumnUp(next, c, midRow + 1, rows);
      }
      for (let r = 1; r <= rows; r++) {
        compactRowRight(next, r, 1, midCol);
        compactRowLeft(next, r, midCol + 1, cols);
      }
      break;
  }

  return next;
}
