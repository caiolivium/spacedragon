// --- PROGRESSÃO DE CLASSES (Níveis 1 a 20) ---
export const CLASS_PROGRESSION = {
  'Cosmonauta': {
    dv: 10,
    dvProgression: ["1d10", "2d10", "3d10", "4d10", "5d10", "6d10", "7d10", "8d10", "9d10", "+2 PV", "+2 PV", "+4 PV", "+4 PV", "+5 PV", "+5 PV", "+6 PV", "+6 PV", "+7 PV", "+7 PV", "+8 PV"],
    ba: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15],
    jp: [16, 16, 16, 15, 15, 15, 14, 14, 14, 13, 13, 13, 12, 12, 12, 11, 11, 11, 10, 10],
    pilotar: [80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99],
    desarmar: [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 72, 74, 76, 78, 80, 82, 84, 86, 88],
    danoCritico: ["x2", "x2", "x2", "x2", "x2", "x3", "x3", "x3", "x3", "x3", "x3", "x4", "x4", "x4", "x4", "x4", "x4", "x5", "x5", "x5"]
  },
  'Cientista': {
    dv: 8,
    dvProgression: ["1d8", "2d8", "3d8", "4d8", "5d8", "6d8", "7d8", "8d8", "9d8", "+1 PV", "+1 PV", "+2 PV", "+2 PV", "+3 PV", "+3 PV", "+4 PV", "+4 PV", "+5 PV", "+5 PV", "+6 PV"],
    ba: [0, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8],
    jp: [15, 15, 15, 14, 14, 14, 13, 13, 13, 12, 12, 12, 11, 11, 11, 10, 10, 10, 9, 9],
    operar: [80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99],
    ntMax: ["1º", "1º", "2º", "2º", "3º", "3º", "4º", "4º", "5º", "5º", "6º", "6º", "7º", "7º", "8º", "8º", "9º", "9º", "10º", "10º"],
    robos: {
      sucata: ["13", "11", "9", "7", "5", "3", "A", "A", "A", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D"],
      prototipo: ["17", "15", "13", "11", "9", "7", "5", "3", "2", "A", "A", "A", "D", "D", "D", "D", "D", "D", "D", "D"],
      repetidor: ["19", "18", "17", "15", "13", "11", "9", "7", "5", "3", "2", "A", "A", "A", "D", "D", "D", "D", "D", "D"],
      automato: ["N", "20", "19", "18", "17", "15", "13", "11", "9", "7", "5", "3", "2", "A", "A", "A", "D", "D", "D", "D"],
      humanoide: ["N", "N", "N", "20", "19", "18", "17", "15", "13", "11", "9", "7", "5", "3", "2", "A", "A", "A", "D", "D"],
      servical: ["N", "N", "N", "N", "N", "20", "19", "18", "17", "15", "13", "11", "9", "7", "5", "3", "2", "A", "A", "A"],
      metahumano: ["N", "N", "N", "N", "N", "N", "N", "20", "19", "18", "17", "15", "13", "11", "9", "7", "5", "3", "2", "A"],
      androide: ["N", "N", "N", "N", "N", "N", "N", "N", "N", "20", "19", "18", "17", "15", "13", "11", "9", "7", "5", "3"]
    }
  },
  'Gatuno': {
    dv: 6,
    dvProgression: ["1d6", "2d6", "3d6", "4d6", "5d6", "6d6", "7d6", "8d6", "9d6", "+1 PV", "+1 PV", "+2 PV", "+2 PV", "+2 PV", "+3 PV", "+3 PV", "+3 PV", "+4 PV", "+4 PV", "+4 PV"],
    ba: [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7],
    jp: [15, 15, 15, 14, 14, 14, 13, 13, 13, 12, 12, 12, 11, 11, 11, 10, 10, 10, 9, 9],
    sabotagem: ["15%/1d8", "20%/1d8", "25%/1d8", "30%/1d8", "35%/1d8", "40%/1d6", "45%/1d6", "50%/1d6", "55%/1d6", "60%/1d6", "62%/1d4", "64%/1d4", "66%/1d4", "68%/1d4", "70%/1d4", "72%/1", "74%/1", "76%/1", "78%/1", "80%/1"],
    escalar: [80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99],
    furtividade: [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 72, 74, 76, 78, 80, 82, 84, 86, 88],
    percepcao: ["1-2", "1-2", "1-2", "1-2", "1-3", "1-3", "1-3", "1-3", "1-3", "1-4", "1-4", "1-4", "1-4", "1-4", "1-4", "1-5", "1-5", "1-5", "1-5", "1-5"],
    ataqueFurtivo: ["x2", "x2", "x2", "x2", "x2", "x3", "x3", "x3", "x3", "x3", "x3", "x4", "x4", "x4", "x4", "x4", "x4", "x5", "x5", "x5"]
  },
  'Mentálico': {
    dv: 4,
    dvProgression: ["1d4", "2d4", "3d4", "4d4", "5d4", "6d4", "7d4", "8d4", "9d4", "+1 PV", "+1 PV", "+1 PV", "+1 PV", "+1 PV", "+2 PV", "+2 PV", "-", "-", "-", "-"],
    ba: [0, 0, 1, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6, 6],
    jp: [14, 14, 14, 13, 13, 13, 12, 12, 12, 11, 11, 11, 10, 10, 10, 9, 9, 9, 9, 9],
    alcanceMental: [1, 2, 4, 6, 9, 13, 17, 23, 28, 36, 43, 53, 62, 74, 86, 100, 115, 131, 139, 150],
    grandeza: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10]
  }
};

// --- TABELAS DOS ATRIBUTOS ---
export const ATRIBUTOS_TABLES = {
  ajuste: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  forca: {
    carga: ["1/2/5", "3/5/15", "5/8/25", "12/15/35", "15/25/45", "19/30/58", "25/40/75", "33/50/100", "43/70/130", "58/90/175", "75/120/230", "100/150/300", "135/200/400", "175/250/520", "235/350/700"]
  },
  constituicao: {
    clonagem: [0, 0, 0, 1, 10, 25, 50, 75, 95, 100, 100, 100, 100, 100, 100],
    danosMortais: [-5, -6, -7, -8, -9, -10, -11, -12, -13, -14, -15, -16, -17, -18, -19]
  },
  intelecto: {
    realizar: [0, 0, 0, 0, 0, 15, 25, 35, 45, 55, 65, 75, 85, 95, 100],
    alcance: [0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
  },
  ciencia: {
    robos: ["0", "0", "0", "0", "1", "1d2", "1d3", "1d4", "1d6", "1d8", "2d4", "1d10", "1d12", "2d6", "1d20"]
  },
  comunicacao: {
    seguidores: [0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    idiomas: [0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
  }
};

// --- FUNÇÕES AUXILIARES MATEMÁTICAS ---
export const getIndexAtributo = (valor: number) => {
  if (valor <= 1) return 0;
  return Math.min(14, Math.floor((valor - 2) / 2) + 1);
};

// ==========================================
// A FUNÇÃO QUE FALTAVA EXPORTAR!
export const calcAjuste = (valor: number) => {
  const idx = getIndexAtributo(valor);
  return ATRIBUTOS_TABLES.ajuste[idx];
};
// ==========================================

export const formataAjuste = (valor: number) => (valor >= 0 ? `+${valor}` : `${valor}`);

export const getBnsCPNivel = (nivel: number) => {
  if (nivel >= 20) return 5; if (nivel >= 16) return 4; if (nivel >= 12) return 3;
  if (nivel >= 8) return 2; if (nivel >= 4) return 1; return 0;
};

// --- FUNÇÕES DE EXTRAÇÃO DE STATUS DOS ATRIBUTOS ---
export const getForcaStats = (valor: number) => {
  const idx = getIndexAtributo(valor);
  const ajuste = ATRIBUTOS_TABLES.ajuste[idx];
  return { ajuste, subjugar: ajuste * 5, carga: ATRIBUTOS_TABLES.forca.carga[idx] };
};

export const getDestrezaStats = (valor: number) => {
  const idx = getIndexAtributo(valor);
  const ajuste = ATRIBUTOS_TABLES.ajuste[idx];
  return { ajuste, furtividade: ajuste * 5 };
};

export const getConstituicaoStats = (valor: number) => {
  const idx = getIndexAtributo(valor);
  return { 
    ajuste: ATRIBUTOS_TABLES.ajuste[idx], 
    clonagem: ATRIBUTOS_TABLES.constituicao.clonagem[idx], 
    danosMortais: ATRIBUTOS_TABLES.constituicao.danosMortais[idx] 
  };
};

export const getIntelectoStatsCorrigido = (valor: number) => {
  const idx = getIndexAtributo(valor);
  return { 
    ajuste: ATRIBUTOS_TABLES.ajuste[idx], 
    realizar: ATRIBUTOS_TABLES.intelecto.realizar[idx], 
    alcance: ATRIBUTOS_TABLES.intelecto.alcance[idx] 
  };
};

export const getCienciaStats = (valor: number) => {
  const idx = getIndexAtributo(valor);
  return { 
    aptidao: ATRIBUTOS_TABLES.ajuste[idx] * 5, 
    robos: ATRIBUTOS_TABLES.ciencia.robos[idx] 
  };
};

export const getComunicacaoStats = (valor: number) => {
  const idx = getIndexAtributo(valor);
  return { 
    reacao: ATRIBUTOS_TABLES.ajuste[idx] * 5, 
    seguidores: ATRIBUTOS_TABLES.comunicacao.seguidores[idx], 
    idiomas: ATRIBUTOS_TABLES.comunicacao.idiomas[idx] 
  };
};