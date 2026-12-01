/**
 * As 12 configurações de pentaminós livres.
 * Por convenção da marca, o 5º quadrado (índice 4) representa a inteligência (IA).
 */
export type Cell = { col: number; row: number };
export type Pentomino = { letter: string; name: string; tag: string; coords: Cell[] };

export const PENTAMINOES: Pentomino[] = [
  {
    letter: "P",
    name: "ESTRUTURA P",
    tag: "NÚCLEO PENTAMINÓ (MATRIZ)",
    coords: [
      { col: 0, row: 0 },
      { col: 1, row: 0 },
      { col: 0, row: 1 },
      { col: 1, row: 1 },
      { col: 0, row: 2 },
    ],
  },
  {
    letter: "F",
    name: "ESTRUTURA F",
    tag: "ADAPTAÇÃO ESTRUTURAL",
    coords: [
      { col: 1, row: 0 },
      { col: 2, row: 0 },
      { col: 0, row: 1 },
      { col: 1, row: 1 },
      { col: 1, row: 2 },
    ],
  },
  {
    letter: "I",
    name: "ESTRUTURA I",
    tag: "FLUXO LINEAR CONTÍNUO",
    coords: [
      { col: 0, row: 0 },
      { col: 0, row: 1 },
      { col: 0, row: 2 },
      { col: 0, row: 3 },
      { col: 0, row: 4 },
    ],
  },
  {
    letter: "L",
    name: "ESTRUTURA L",
    tag: "PROGRESSÃO OPERACIONAL",
    coords: [
      { col: 0, row: 0 },
      { col: 0, row: 1 },
      { col: 0, row: 2 },
      { col: 0, row: 3 },
      { col: 1, row: 3 },
    ],
  },
  {
    letter: "N",
    name: "ESTRUTURA N",
    tag: "TRANSIÇÃO EM ESCALA",
    coords: [
      { col: 1, row: 0 },
      { col: 1, row: 1 },
      { col: 0, row: 2 },
      { col: 1, row: 2 },
      { col: 0, row: 3 },
    ],
  },
  {
    letter: "T",
    name: "ESTRUTURA T",
    tag: "CONVERGÊNCIA CENTRAL",
    coords: [
      { col: 0, row: 0 },
      { col: 1, row: 0 },
      { col: 2, row: 0 },
      { col: 1, row: 1 },
      { col: 1, row: 2 },
    ],
  },
  {
    letter: "U",
    name: "ESTRUTURA U",
    tag: "CICLO DE FEEDBACK",
    coords: [
      { col: 0, row: 0 },
      { col: 2, row: 0 },
      { col: 0, row: 1 },
      { col: 1, row: 1 },
      { col: 2, row: 1 },
    ],
  },
  {
    letter: "V",
    name: "ESTRUTURA V",
    tag: "EXPANSÃO ANGULAR",
    coords: [
      { col: 0, row: 0 },
      { col: 0, row: 1 },
      { col: 0, row: 2 },
      { col: 1, row: 2 },
      { col: 2, row: 2 },
    ],
  },
  {
    letter: "W",
    name: "ESTRUTURA W",
    tag: "INTERCONEXÃO MODULAR",
    coords: [
      { col: 0, row: 0 },
      { col: 0, row: 1 },
      { col: 1, row: 1 },
      { col: 1, row: 2 },
      { col: 2, row: 2 },
    ],
  },
  {
    letter: "X",
    name: "ESTRUTURA X",
    tag: "CONEXÃO MULTIDIRECIONAL",
    coords: [
      { col: 1, row: 0 },
      { col: 0, row: 1 },
      { col: 1, row: 1 },
      { col: 2, row: 1 },
      { col: 1, row: 2 },
    ],
  },
  {
    letter: "Y",
    name: "ESTRUTURA Y",
    tag: "BIFURCAÇÃO DECISÓRIA",
    coords: [
      { col: 1, row: 0 },
      { col: 0, row: 1 },
      { col: 1, row: 1 },
      { col: 1, row: 2 },
      { col: 1, row: 3 },
    ],
  },
  {
    letter: "Z",
    name: "ESTRUTURA Z",
    tag: "SINERGIA DE REDE",
    coords: [
      { col: 0, row: 0 },
      { col: 1, row: 0 },
      { col: 1, row: 1 },
      { col: 1, row: 2 },
      { col: 2, row: 2 },
    ],
  },
];

/** Limites (bounding box) de uma forma, em células. */
export function bounds(coords: Cell[]) {
  const cols = coords.map((c) => c.col);
  const rows = coords.map((c) => c.row);
  const minCol = Math.min(...cols);
  const minRow = Math.min(...rows);
  return {
    minCol,
    minRow,
    width: Math.max(...cols) - minCol + 1,
    height: Math.max(...rows) - minRow + 1,
  };
}
