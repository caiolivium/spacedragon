'use client'

import { useState, useEffect } from 'react';
import { 
  CLASS_PROGRESSION, 
  formataAjuste, 
  calcAjuste, // <-- Adicionado de volta!
  getBnsCPNivel,
  getForcaStats,
  getDestrezaStats,
  getConstituicaoStats,
  getIntelectoStatsCorrigido,
  getCienciaStats,
  getComunicacaoStats
} from '@/lib/spaceDragon';

const DEFAULT_FICHA = {
  nome: '', especie: 'Humano', classe: 'Cosmonauta', nivel: 1, afiliacao: 'Neutro', descricao: '',
  atributosBase: { for: 10, des: 10, con: 10, int: 10, cie: 10, com: 10 },
  humanoMods: { bonus: 'for', penalidade: 'des' },
  defesas: { vestes: 10, escudo: 0, mutacoesCP: 0, podMent: 0 },
  vida: { pvRolado: 10 },
  combate: { corpoOutro: 0, distOutro: 0 },
  armas: [
    { id: 1, nome: '', tipo: '', porte: '', ataque: '', dano: '', alcance: '', peso: '' },
    { id: 2, nome: '', tipo: '', porte: '', ataque: '', dano: '', alcance: '', peso: '' },
    { id: 3, nome: '', tipo: '', porte: '', ataque: '', dano: '', alcance: '', peso: '' },
    { id: 4, nome: '', tipo: '', porte: '', ataque: '', dano: '', alcance: '', peso: '' },
  ],
  especializacao: { nivel5: '', nivel10: '', nivel20: '', podMentAdicional: '' }, // <-- Campo adicionado para corrigir o TypeScript!
  notasExtras: '',
  creditos: 100000,
};

export default function FichaPapelExata() {
  const [ficha, setFicha] = useState(DEFAULT_FICHA);
  const [isLoaded, setIsLoaded] = useState(false);
  const [rolagemAtributo, setRolagemAtributo] = useState<{
    nome: string, valorAlvo?: number | string, dado: number, mod?: number, total?: number, 
    sucesso?: boolean, autoFalha?: boolean, tipo: 'atributo' | 'jp' | 'ataque' | 'percentual'
  } | null>(null);

  // Carregar do LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('spaceDragonFicha');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setFicha(prev => ({
          ...DEFAULT_FICHA,
          ...parsed,
          combate: { ...DEFAULT_FICHA.combate, ...(parsed.combate || {}) },
          armas: Array.isArray(parsed.armas) ? parsed.armas : DEFAULT_FICHA.armas,
          especializacao: { ...DEFAULT_FICHA.especializacao, ...(parsed.especializacao || {}) }
        }));
      } catch (e) {
        console.error("Erro ao carregar do localStorage", e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Guardar no LocalStorage
  useEffect(() => {
    if (isLoaded) localStorage.setItem('spaceDragonFicha', JSON.stringify(ficha));
  }, [ficha, isLoaded]);

  // Ajustar PV Base no nível 1 ao mudar de classe
  useEffect(() => {
    if (isLoaded && ficha.nivel === 1) {
      setFicha(prev => {
        const newDv = CLASS_PROGRESSION[prev.classe as keyof typeof CLASS_PROGRESSION].dv;
        if (prev.vida.pvRolado !== newDv) return { ...prev, vida: { ...prev.vida, pvRolado: newDv } };
        return prev;
      });
    }
  }, [ficha.classe, ficha.nivel, isLoaded]);

  // --- STATS DERIVADOS ---
  const levelIndex = Math.max(0, Math.min(19, ficha.nivel - 1));
  const statsClasse = CLASS_PROGRESSION[ficha.classe as keyof typeof CLASS_PROGRESSION];
  const baseAtaque = statsClasse.ba[levelIndex];
  const baseJP = statsClasse.jp[levelIndex];

  const getModEspecie = (attr: string) => {
    if (ficha.especie === 'Androide') return attr === 'for' ? 2 : attr === 'com' ? -2 : 0;
    if (ficha.especie === 'Humano') return attr === ficha.humanoMods.bonus ? 2 : attr === ficha.humanoMods.penalidade ? -2 : 0;
    return 0;
  };

  const attrFinais = {
    for: ficha.atributosBase.for + getModEspecie('for'),
    des: ficha.atributosBase.des + getModEspecie('des'),
    con: ficha.atributosBase.con + getModEspecie('con'),
    int: ficha.atributosBase.int + getModEspecie('int'),
    cie: ficha.atributosBase.cie + getModEspecie('cie'),
    com: ficha.atributosBase.com + getModEspecie('com'),
  };

  const statsFor = getForcaStats(attrFinais.for);
  const statsDes = getDestrezaStats(attrFinais.des);
  const statsCon = getConstituicaoStats(attrFinais.con);
  const statsInt = getIntelectoStatsCorrigido(attrFinais.int);
  const statsCie = getCienciaStats(attrFinais.cie);
  const statsCom = getComunicacaoStats(attrFinais.com);

  const bnsCPNivel = getBnsCPNivel(ficha.nivel);
  const cpTotal = ficha.defesas.vestes + statsDes.ajuste + bnsCPNivel + ficha.defesas.escudo + ficha.defesas.mutacoesCP + ficha.defesas.podMent;
  const pvMaximo = ficha.vida.pvRolado + (ficha.nivel * statsCon.ajuste);

  // --- HANDLERS ---
  const handleAtributoBaseChange = (attr: string, valor: number) => setFicha(prev => ({ ...prev, atributosBase: { ...prev.atributosBase, [attr]: valor } }));
  const handleEspecializacaoChange = (campo: string, valor: string) => setFicha(prev => ({ ...prev, especializacao: { ...prev.especializacao, [campo]: valor } }));
  const handleArmaChange = (index: number, campo: string, valor: string) => {
    const novasArmas = [...(ficha.armas || DEFAULT_FICHA.armas)];
    novasArmas[index] = { ...novasArmas[index], [campo]: valor };
    setFicha({ ...ficha, armas: novasArmas });
  };

  // --- ROLAGENS ---
  const notificaRolagem = (dados: any) => {
    setRolagemAtributo(dados);
    setTimeout(() => setRolagemAtributo(null), 4000);
  };

  const realizarTesteAtributo = (nome: string, valorAlvo: number) => {
    const rolagem = Math.floor(Math.random() * 20) + 1;
    notificaRolagem({ nome, valorAlvo, dado: rolagem, sucesso: (rolagem !== 20 && rolagem <= valorAlvo), autoFalha: rolagem === 20, tipo: 'atributo' });
  };

  const realizarTesteJP = (nome: string, mod: number, alvoBase: number) => {
    const rolagem = Math.floor(Math.random() * 20) + 1;
    notificaRolagem({ nome: `JP ${nome}`, valorAlvo: alvoBase, dado: rolagem, mod, total: rolagem + mod, sucesso: (rolagem + mod) >= alvoBase, tipo: 'jp' });
  };

  const realizarAtaque = (nome: string, bnsAtaque: number) => {
    const rolagem = Math.floor(Math.random() * 20) + 1;
    notificaRolagem({ nome: `ATAQUE ${nome}`, dado: rolagem, mod: bnsAtaque, total: rolagem + bnsAtaque, tipo: 'ataque' });
  };

  const realizarTestePercentual = (nome: string, valorAlvo: number | string) => {
    if (typeof valorAlvo === 'string') return;
    const rolagem = Math.floor(Math.random() * 100) + 1;
    notificaRolagem({ nome: `TESTE ${nome}`, valorAlvo, dado: rolagem, sucesso: rolagem <= valorAlvo, tipo: 'percentual' });
  };

  if (!isLoaded) return <div className="min-h-screen bg-[#e6d8c3] flex items-center justify-center text-[#1a1a1a] font-black tracking-widest text-xl">A CARREGAR FICHA...</div>;

  return (
    <main className="min-h-screen bg-[#e6d8c3] p-4 md:p-8 font-sans text-[#1a1a1a] select-none">
      
      {/* POPUP DE DADOS */}
      {rolagemAtributo && (
        <div className="fixed top-10 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
          <div className="bg-[#f4ebd8] border-[4px] border-[#1a1a1a] p-6 rounded-2xl shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] text-center min-w-[250px]">
            <p className="text-sm font-black tracking-widest uppercase border-b-2 border-[#1a1a1a] pb-2 mb-4 text-[#1a1a1a]">{rolagemAtributo.nome}</p>
            {rolagemAtributo.tipo === 'atributo' && <><div className="text-7xl font-black mb-2 text-[#1a1a1a]">{rolagemAtributo.dado}</div><p className="text-xs font-bold mb-4 text-[#1a1a1a]">ALVO: {rolagemAtributo.valorAlvo} OU MENOS</p></>}
            {rolagemAtributo.tipo === 'percentual' && <><div className="text-7xl font-black mb-2 text-[#1a1a1a]">{rolagemAtributo.dado}%</div><p className="text-xs font-bold mb-4 text-[#1a1a1a]">ALVO: {rolagemAtributo.valorAlvo}% OU MENOS</p></>}
            {(rolagemAtributo.tipo === 'jp' || rolagemAtributo.tipo === 'ataque') && (
              <><div className="text-7xl font-black mb-2 text-[#1a1a1a]">{rolagemAtributo.total}</div><p className="text-sm font-bold mb-4 text-[#1a1a1a]">DADO ({rolagemAtributo.dado}) {rolagemAtributo.mod! >= 0 ? '+' : ''}{rolagemAtributo.mod}</p>{rolagemAtributo.tipo === 'jp' && <p className="text-xs font-bold mb-4 text-[#1a1a1a]">ALVO: {rolagemAtributo.valorAlvo} OU MAIS</p>}</>
            )}
            {rolagemAtributo.tipo !== 'ataque' && <div className={`px-4 py-2 border-4 border-[#1a1a1a] rounded-xl text-xl font-black uppercase ${rolagemAtributo.autoFalha ? 'bg-[#d9423e] text-white' : rolagemAtributo.sucesso ? 'bg-[#129a80] text-white' : 'bg-white text-[#1a1a1a]'}`}>{rolagemAtributo.autoFalha ? 'FALHA CRÍTICA' : rolagemAtributo.sucesso ? 'SUCESSO' : 'FALHA'}</div>}
            {rolagemAtributo.tipo === 'ataque' && <div className={`px-4 py-2 border-4 border-[#1a1a1a] rounded-xl text-xl font-black uppercase ${rolagemAtributo.dado === 20 ? 'bg-[#129a80] text-white' : rolagemAtributo.dado === 1 ? 'bg-[#d9423e] text-white' : 'bg-white text-[#1a1a1a]'}`}>{rolagemAtributo.dado === 20 ? 'ACERTO CRÍTICO!' : rolagemAtributo.dado === 1 ? 'FALHA CRÍTICA!' : 'ATAQUE'}</div>}
          </div>
        </div>
      )}

      {/* ÁREA DA FICHA */}
      <div className="max-w-[1100px] mx-auto bg-[#f4ebd8] border-[4px] border-[#1a1a1a] shadow-[12px_12px_0px_0px_rgba(26,26,26,1)] p-6 md:p-10 rounded-lg">
        
        {/* CABEÇALHO */}
        <header className="border-b-[4px] border-[#1a1a1a] pb-4 mb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-5 flex flex-col justify-end">
            <h1 className="text-7xl font-black tracking-tighter leading-none mb-1 text-[#1a1a1a]">SPACE<br/>DRAGON</h1>
            <p className="text-[11px] font-bold tracking-[0.3em] text-[#129a80]">ROLE PLAYING GAME</p>
          </div>
          
          <div className="lg:col-span-7 grid grid-cols-2 gap-x-6 gap-y-4 text-sm font-bold uppercase">
            <div className="flex flex-col border-b-2 border-[#1a1a1a] pb-1">
              <label className="text-[9px] text-[#1a1a1a] opacity-60 font-bold tracking-widest">PERSONAGEM</label>
              <input type="text" value={ficha.nome} onChange={(e) => setFicha({...ficha, nome: e.target.value})} className="w-full focus:outline-none bg-transparent font-bold text-lg text-[#1a1a1a] placeholder-gray-400" placeholder="Nome..." />
            </div>
            <div className="flex flex-col border-b-2 border-[#1a1a1a] pb-1">
              <label className="text-[9px] text-[#1a1a1a] opacity-60 font-bold tracking-widest">ESPÉCIE</label>
              <select value={ficha.especie} onChange={(e) => setFicha({...ficha, especie: e.target.value})} className="w-full focus:outline-none bg-transparent cursor-pointer font-bold text-lg text-[#1a1a1a]">
                <option value="Humano">Humano</option><option value="Androide">Androide</option><option value="Mutante">Mutante</option>
              </select>
            </div>
            <div className="flex flex-col border-b-2 border-[#1a1a1a] pb-1">
              <label className="text-[9px] text-[#1a1a1a] opacity-60 font-bold tracking-widest">CLASSE E ESPECIALIZAÇÃO</label>
              <select value={ficha.classe} onChange={(e) => setFicha({...ficha, classe: e.target.value})} className="w-full focus:outline-none bg-transparent cursor-pointer font-bold text-lg text-[#1a1a1a]">
                <option value="Cosmonauta">Cosmonauta</option><option value="Cientista">Cientista</option><option value="Gatuno">Gatuno</option><option value="Mentálico">Mentálico</option>
              </select>
            </div>
            <div className="flex flex-col border-b-2 border-[#1a1a1a] pb-1">
              <label className="text-[9px] text-[#1a1a1a] opacity-60 font-bold tracking-widest">NÍVEL</label>
              <input type="number" value={ficha.nivel} onChange={(e) => setFicha({...ficha, nivel: Number(e.target.value)})} className="w-full focus:outline-none bg-transparent font-bold text-lg text-[#1a1a1a]" />
            </div>
            <div className="flex flex-col border-b-2 border-[#1a1a1a] pb-1">
              <label className="text-[9px] text-[#1a1a1a] opacity-60 font-bold tracking-widest">AFILIAÇÃO</label>
              <select value={ficha.afiliacao} onChange={(e) => setFicha({...ficha, afiliacao: e.target.value})} className="w-full focus:outline-none bg-transparent cursor-pointer font-bold text-lg text-[#1a1a1a]">
                <option value="Leal">Leal</option><option value="Neutro">Neutro</option><option value="Rebelde">Rebelde</option>
              </select>
            </div>
            <div className="flex flex-col border-b-2 border-[#1a1a1a] pb-1">
              <label className="text-[9px] text-[#1a1a1a] opacity-60 font-bold tracking-widest">DESCRIÇÃO</label>
              <input type="text" value={ficha.descricao} onChange={(e) => setFicha({...ficha, descricao: e.target.value})} className="w-full focus:outline-none bg-transparent font-bold text-lg text-[#1a1a1a]" />
            </div>
          </div>
        </header>

        {/* CORPO CENTRAL */}
        <div className="flex flex-col lg:flex-row justify-between gap-10">
          
          {/* COLUNA ESQUERDA: ATRIBUTOS */}
          <div className="lg:w-[40%] flex flex-col gap-5">
            
            {/* MODIFICADORES DE HUMANO */}
            {ficha.especie === 'Humano' && (
              <div className="flex gap-4 p-3 border-[3px] border-[#1a1a1a] border-dashed rounded-xl bg-white">
                <div className="flex-1 flex flex-col">
                  <label className="text-[9px] font-bold uppercase mb-1 text-[#1a1a1a]">+2 EM:</label>
                  <select value={ficha.humanoMods.bonus} onChange={(e) => setFicha({...ficha, humanoMods: {...ficha.humanoMods, bonus: e.target.value}})} className="w-full border-b-2 border-[#1a1a1a] bg-transparent font-bold focus:outline-none cursor-pointer text-[#129a80]">
                    <option value="for">FORÇA</option><option value="des">DESTREZA</option><option value="con">CONSTITUIÇÃO</option><option value="int">INTELECTO</option><option value="cie">CIÊNCIA</option><option value="com">COMUNICAÇÃO</option>
                  </select>
                </div>
                <div className="flex-1 flex flex-col">
                  <label className="text-[9px] font-bold uppercase mb-1 text-[#d9423e]">-2 EM:</label>
                  <select value={ficha.humanoMods.penalidade} onChange={(e) => setFicha({...ficha, humanoMods: {...ficha.humanoMods, penalidade: e.target.value}})} className="w-full border-b-2 border-[#1a1a1a] bg-transparent font-bold focus:outline-none cursor-pointer text-[#d9423e]">
                    <option value="for">FORÇA</option><option value="des">DESTREZA</option><option value="con">CONSTITUIÇÃO</option><option value="int">INTELECTO</option><option value="cie">CIÊNCIA</option><option value="com">COMUNICAÇÃO</option>
                  </select>
                </div>
              </div>
            )}

            {/* FOR */}
            <div className="flex items-center gap-3">
              <div className="w-16 text-right leading-none">
                <h2 className="text-4xl font-black tracking-tighter text-[#1a1a1a]">FOR</h2>
                <span className="text-[9px] font-bold uppercase text-[#1a1a1a]">FORÇA</span>
              </div>
              <button onClick={() => realizarTesteAtributo('FORÇA', attrFinais.for)} className="relative group cursor-pointer w-20 h-24">
                <div className="absolute inset-0 border-[3px] border-[#1a1a1a] bg-white rounded-[20px] group-hover:bg-[#129a80] group-hover:text-white transition-colors flex items-center justify-center text-4xl font-black z-10 text-[#1a1a1a]">{attrFinais.for}</div>
                <input type="number" value={ficha.atributosBase.for} onChange={(e) => handleAtributoBaseChange('for', Number(e.target.value))} onClick={(e)=>e.stopPropagation()} className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-10 text-center text-[10px] font-bold border-[2px] border-[#1a1a1a] bg-white z-20 focus:outline-none text-[#1a1a1a]" title="Base" />
              </button>
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center text-2xl font-bold text-[#1a1a1a]">{formataAjuste(statsFor.ajuste)}</div>
                <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70">AJUSTE</span>
              </div>
            </div>

            {/* DES */}
            <div className="flex items-center gap-3">
              <div className="w-16 text-right leading-none">
                <h2 className="text-4xl font-black tracking-tighter text-[#1a1a1a]">DES</h2>
                <span className="text-[9px] font-bold uppercase text-[#1a1a1a]">DESTREZA</span>
              </div>
              <button onClick={() => realizarTesteAtributo('DESTREZA', attrFinais.des)} className="relative group cursor-pointer w-20 h-24">
                <div className="absolute inset-0 border-[3px] border-[#1a1a1a] bg-white rounded-[20px] group-hover:bg-[#129a80] group-hover:text-white transition-colors flex items-center justify-center text-4xl font-black z-10 text-[#1a1a1a]">{attrFinais.des}</div>
                <input type="number" value={ficha.atributosBase.des} onChange={(e) => handleAtributoBaseChange('des', Number(e.target.value))} onClick={(e)=>e.stopPropagation()} className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-10 text-center text-[10px] font-bold border-[2px] border-[#1a1a1a] bg-white z-20 focus:outline-none text-[#1a1a1a]" title="Base" />
              </button>
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center text-2xl font-bold text-[#1a1a1a]">{formataAjuste(statsDes.ajuste)}</div>
                <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70">AJUSTE</span>
              </div>
            </div>

            {/* CON */}
            <div className="flex items-center gap-3">
              <div className="w-16 text-right leading-none">
                <h2 className="text-4xl font-black tracking-tighter text-[#1a1a1a]">CON</h2>
                <span className="text-[9px] font-bold uppercase text-[#1a1a1a]">CONSTITUIÇÃO</span>
              </div>
              <button onClick={() => realizarTesteAtributo('CONSTITUIÇÃO', attrFinais.con)} className="relative group cursor-pointer w-20 h-24">
                <div className="absolute inset-0 border-[3px] border-[#1a1a1a] bg-white rounded-[20px] group-hover:bg-[#129a80] group-hover:text-white transition-colors flex items-center justify-center text-4xl font-black z-10 text-[#1a1a1a]">{attrFinais.con}</div>
                <input type="number" value={ficha.atributosBase.con} onChange={(e) => handleAtributoBaseChange('con', Number(e.target.value))} onClick={(e)=>e.stopPropagation()} className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-10 text-center text-[10px] font-bold border-[2px] border-[#1a1a1a] bg-white z-20 focus:outline-none text-[#1a1a1a]" title="Base" />
              </button>
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center text-2xl font-bold text-[#1a1a1a]">{formataAjuste(statsCon.ajuste)}</div>
                <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70">AJUSTE</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center text-lg font-bold text-[#1a1a1a]">{statsCon.clonagem}%</div>
                <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70">% CLON.</span>
              </div>
            </div>

            {/* INT */}
            <div className="flex items-center gap-3">
              <div className="w-16 text-right leading-none">
                <h2 className="text-4xl font-black tracking-tighter text-[#1a1a1a]">INT</h2>
                <span className="text-[9px] font-bold uppercase text-[#1a1a1a]">INTELECTO</span>
              </div>
              <button onClick={() => realizarTesteAtributo('INTELECTO', attrFinais.int)} className="relative group cursor-pointer w-20 h-24">
                <div className="absolute inset-0 border-[3px] border-[#1a1a1a] bg-white rounded-[20px] group-hover:bg-[#129a80] group-hover:text-white transition-colors flex items-center justify-center text-4xl font-black z-10 text-[#1a1a1a]">{attrFinais.int}</div>
                <input type="number" value={ficha.atributosBase.int} onChange={(e) => handleAtributoBaseChange('int', Number(e.target.value))} onClick={(e)=>e.stopPropagation()} className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-10 text-center text-[10px] font-bold border-[2px] border-[#1a1a1a] bg-white z-20 focus:outline-none text-[#1a1a1a]" title="Base" />
              </button>
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center text-2xl font-bold text-[#1a1a1a]">{formataAjuste(statsInt.ajuste)}</div>
                <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70">PROTEÇÃO</span>
              </div>
            </div>

            {/* CIE */}
            <div className="flex items-center gap-3">
              <div className="w-16 text-right leading-none">
                <h2 className="text-4xl font-black tracking-tighter text-[#1a1a1a]">CIE</h2>
                <span className="text-[9px] font-bold uppercase text-[#1a1a1a]">CIÊNCIA</span>
              </div>
              <button onClick={() => realizarTesteAtributo('CIÊNCIA', attrFinais.cie)} className="relative group cursor-pointer w-20 h-24">
                <div className="absolute inset-0 border-[3px] border-[#1a1a1a] bg-white rounded-[20px] group-hover:bg-[#129a80] group-hover:text-white transition-colors flex items-center justify-center text-4xl font-black z-10 text-[#1a1a1a]">{attrFinais.cie}</div>
                <input type="number" value={ficha.atributosBase.cie} onChange={(e) => handleAtributoBaseChange('cie', Number(e.target.value))} onClick={(e)=>e.stopPropagation()} className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-10 text-center text-[10px] font-bold border-[2px] border-[#1a1a1a] bg-white z-20 focus:outline-none text-[#1a1a1a]" title="Base" />
              </button>
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center text-xl font-bold text-[#1a1a1a]">{formataAjuste(statsCie.aptidao)}%</div>
                <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70">APT. TEC.</span>
              </div>
            </div>

            {/* COM */}
            <div className="flex items-center gap-3">
              <div className="w-16 text-right leading-none">
                <h2 className="text-4xl font-black tracking-tighter text-[#1a1a1a]">COM</h2>
                <span className="text-[9px] font-bold uppercase text-[#1a1a1a]">COMUNICAÇÃO</span>
              </div>
              <button onClick={() => realizarTesteAtributo('COMUNICAÇÃO', attrFinais.com)} className="relative group cursor-pointer w-20 h-24">
                <div className="absolute inset-0 border-[3px] border-[#1a1a1a] bg-white rounded-[20px] group-hover:bg-[#129a80] group-hover:text-white transition-colors flex items-center justify-center text-4xl font-black z-10 text-[#1a1a1a]">{attrFinais.com}</div>
                <input type="number" value={ficha.atributosBase.com} onChange={(e) => handleAtributoBaseChange('com', Number(e.target.value))} onClick={(e)=>e.stopPropagation()} className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-10 text-center text-[10px] font-bold border-[2px] border-[#1a1a1a] bg-white z-20 focus:outline-none text-[#1a1a1a]" title="Base" />
              </button>
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center text-2xl font-bold text-[#1a1a1a]">{statsCom.seguidores}</div>
                <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70">SEGUID.</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center text-xl font-bold text-[#1a1a1a]">{formataAjuste(statsCom.reacao)}%</div>
                <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70">AJ. REAÇÃO</span>
              </div>
            </div>
          </div>

          {/* COLUNA DIREITA: DEFESAS */}
          <div className="lg:w-[60%] flex flex-col justify-between py-2 gap-6">
            
            {/* CP */}
            <div className="flex items-start gap-4">
              <div className="w-20 text-right pt-2 leading-none">
                <h2 className="text-5xl font-black text-[#1a1a1a]">CP</h2>
                <span className="text-[9px] font-bold uppercase leading-tight block mt-1 text-[#1a1a1a] opacity-70">COEFICIENTE<br/>DE PROTEÇÃO</span>
              </div>
              <div className="flex flex-col">
                <div className="w-[84px] h-20 border-[3px] border-[#1a1a1a] bg-white rounded-t-2xl border-b-0 flex items-center justify-center text-4xl font-black text-[#1a1a1a]">{cpTotal}</div>
                <div className="w-[84px] h-16 border-[3px] border-[#1a1a1a] bg-white rounded-b-2xl flex items-center justify-center p-1">
                  <input type="number" value={ficha.defesas.vestes} onChange={(e)=>setFicha({...ficha, defesas: {...ficha.defesas, vestes: Number(e.target.value)}})} className="w-full text-center text-xl font-bold outline-none bg-transparent text-[#1a1a1a]" title="Valor base da Veste" />
                </div>
                <span className="text-[9px] font-bold mt-1 text-center text-[#1a1a1a] opacity-70">VESTES</span>
              </div>
              <div className="grid grid-cols-3 gap-2 flex-1">
                 <div className="flex flex-col items-center">
                   <div className="w-full h-16 border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center text-xl font-bold text-[#1a1a1a]">{formataAjuste(statsDes.ajuste)}</div>
                   <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70">AJ. DES</span>
                 </div>
                 <div className="flex flex-col items-center">
                   <input type="number" value={ficha.defesas.mutacoesCP} onChange={(e)=>setFicha({...ficha, defesas: {...ficha.defesas, mutacoesCP: Number(e.target.value)}})} className="w-full h-16 border-[3px] border-[#1a1a1a] bg-white rounded-2xl text-center text-xl font-bold outline-none text-[#1a1a1a]" title="Bónus de Mutação" />
                   <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70">MUTAÇÕES</span>
                 </div>
                 <div className="flex flex-col items-center">
                   <div className="w-full h-16 border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center text-xl font-bold text-[#1a1a1a]">{formataAjuste(bnsCPNivel)}</div>
                   <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70">BNS. NÍVEL</span>
                 </div>
                 <div className="flex flex-col items-center">
                   <input type="number" value={ficha.defesas.escudo} onChange={(e)=>setFicha({...ficha, defesas: {...ficha.defesas, escudo: Number(e.target.value)}})} className="w-full h-16 border-[3px] border-[#1a1a1a] bg-white rounded-2xl text-center text-xl font-bold outline-none text-[#1a1a1a]" />
                   <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70">ESCUDO</span>
                 </div>
                 <div className="flex flex-col items-center">
                   <input type="number" value={ficha.defesas.podMent} onChange={(e)=>setFicha({...ficha, defesas: {...ficha.defesas, podMent: Number(e.target.value)}})} className="w-full h-16 border-[3px] border-[#1a1a1a] bg-white rounded-2xl text-center text-xl font-bold outline-none text-[#1a1a1a]" />
                   <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70">POD. MENT.</span>
                 </div>
              </div>
            </div>

            {/* JP */}
            <div className="flex items-start gap-4">
              <div className="w-20 text-right pt-2 leading-none">
                <h2 className="text-5xl font-black text-[#1a1a1a]">JP</h2>
                <span className="text-[9px] font-bold uppercase leading-tight block mt-1 text-[#1a1a1a] opacity-70">JOGADA DE<br/>PROTEÇÃO</span>
              </div>
              <div className="w-[84px] h-[84px] border-[3px] border-[#1a1a1a] bg-white rounded-[20px] flex items-center justify-center text-4xl font-black text-[#1a1a1a]">{baseJP}</div>
              <div className="grid grid-cols-3 gap-2 flex-1">
                 <button onClick={() => realizarTesteJP('REFLEXOS', statsDes.ajuste, baseJP)} className="flex flex-col items-center group cursor-pointer">
                   <div className="w-full h-[84px] border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center text-3xl font-bold group-hover:bg-[#129a80] group-hover:text-white transition-colors text-[#1a1a1a]">{baseJP + statsDes.ajuste}</div>
                   <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70 text-center">JPREFLEXOS <br/> AJ DES</span>
                 </button>
                 <button onClick={() => realizarTesteJP('FÍSICA', statsCon.ajuste, baseJP)} className="flex flex-col items-center group cursor-pointer">
                   <div className="w-full h-[84px] border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center text-3xl font-bold group-hover:bg-[#129a80] group-hover:text-white transition-colors text-[#1a1a1a]">{ficha.especie === 'Androide' ? 'Auto' : baseJP + statsCon.ajuste}</div>
                   <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70 text-center">JPFÍSICA <br/> AJ CON</span>
                 </button>
                 <button onClick={() => realizarTesteJP('MENTAL', statsInt.ajuste, baseJP)} className="flex flex-col items-center group cursor-pointer">
                   <div className="w-full h-[84px] border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center text-3xl font-bold group-hover:bg-[#129a80] group-hover:text-white transition-colors text-[#1a1a1a]">{baseJP + statsInt.ajuste}</div>
                   <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70 text-center">JPMENTAL <br/> PROT INT</span>
                 </button>
              </div>
            </div>

            {/* PV */}
            <div className="flex items-start gap-4">
              <div className="w-20 text-right pt-2 leading-none">
                <h2 className="text-5xl font-black text-[#1a1a1a]">PV</h2>
                <span className="text-[9px] font-bold uppercase leading-tight block mt-1 text-[#1a1a1a] opacity-70">PONTOS<br/>DE VIDA</span>
              </div>
              <div className="flex flex-col items-start w-[140px]">
                <div className="w-full h-20 border-[3px] border-[#1a1a1a] bg-white rounded-[20px] flex items-center justify-center text-5xl font-black text-[#1a1a1a]">{pvMaximo}</div>
                <span className="text-[8px] font-bold uppercase mt-1 text-[#1a1a1a] opacity-70 text-center">DV (RES. MÁX 1º NÍVEL) + AJ. CON</span>
              </div>
              <div className="grid grid-cols-2 gap-2 flex-1">
                 <div className="flex flex-col items-center relative">
                   <div className="w-full h-20 border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center relative">
                     <span className="absolute top-1 left-2 text-[12px] font-black uppercase text-[#1a1a1a]">DV</span>
                     <span className="absolute bottom-1 left-2 text-[8px] font-bold uppercase text-[#1a1a1a] opacity-70 leading-none">DADO<br/>DE<br/>VIDA</span>
                     <input type="number" value={ficha.vida.pvRolado} onChange={(e)=>setFicha({...ficha, vida: {pvRolado: Number(e.target.value)}})} className="w-16 text-center text-3xl font-black bg-transparent outline-none ml-4 text-[#1a1a1a]" />
                   </div>
                 </div>
                 <div className="flex flex-col items-center">
                   <div className="w-full h-20 border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center text-2xl font-bold text-[#1a1a1a]">{statsCon.danosMortais}</div>
                   <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70 text-center leading-none">DANOS<br/>MORTAIS</span>
                 </div>
              </div>
            </div>

            {/* MOVIMENTO E CARGA */}
            <div className="flex items-start gap-4 mt-2">
              <div className="w-32 text-right pt-2 leading-none">
                <h2 className="text-lg font-black uppercase text-[#1a1a1a]">MOVIMENTO</h2>
                <span className="text-[10px] font-bold uppercase text-[#1a1a1a] opacity-70">BASE 10 METROS</span>
              </div>
              <div className="w-[140px] h-16 border-[3px] border-[#1a1a1a] bg-white rounded-[20px] flex items-center justify-center text-4xl font-black text-[#1a1a1a]">10</div>
              <div className="grid grid-cols-2 gap-2 flex-1">
                 <div className="flex flex-col items-center">
                   <input type="number" className="w-full h-16 border-[3px] border-[#1a1a1a] bg-white rounded-2xl text-center text-xl font-bold outline-none text-[#1a1a1a]" />
                   <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70 text-center">VESTES</span>
                 </div>
                 <div className="flex flex-col items-center">
                   <div className="w-full h-16 border-[3px] border-[#1a1a1a] bg-white rounded-2xl flex items-center justify-center text-sm font-bold text-[#1a1a1a]">{statsFor.carga} kg</div>
                   <span className="text-[9px] font-bold mt-1 uppercase text-[#1a1a1a] opacity-70 text-center">CARGA (L/M/P)</span>
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECÇÃO INFERIOR: COMBATE E ARMAS */}
        <div className="mt-8 border-t-[4px] border-[#1a1a1a] pt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
             
             {/* BÔNUS DE ATAQUE E "OUTRO" */}
             <div>
               <div className="flex gap-4">
                  <div className="flex-1">
                    <p className="text-[10px] font-bold uppercase text-center mb-1 bg-[#129a80] text-white py-1 rounded">BÔNUS CORPO A CORPO</p>
                    <div className="flex items-center justify-center gap-1">
                       <button onClick={() => realizarAtaque('CORPO A CORPO', baseAtaque + statsFor.ajuste + (ficha.combate?.corpoOutro || 0))} className="w-14 h-14 border-[3px] border-[#1a1a1a] bg-white rounded-xl flex items-center justify-center text-xl font-black hover:bg-[#129a80] hover:text-white transition-colors cursor-pointer text-[#1a1a1a]">
                         {formataAjuste(baseAtaque + statsFor.ajuste + (ficha.combate?.corpoOutro || 0))}
                       </button>
                       <span className="font-black text-[#1a1a1a]">=</span>
                       <div className="flex flex-col items-center"><div className="w-9 h-9 border-[2px] border-[#1a1a1a] bg-white rounded-lg flex items-center justify-center text-xs font-bold text-[#1a1a1a]">{baseAtaque}</div><span className="text-[7px] font-bold mt-1 text-[#1a1a1a]">BASE</span></div>
                       <span className="font-black text-[#1a1a1a]">+</span>
                       <div className="flex flex-col items-center"><div className="w-9 h-9 border-[2px] border-[#1a1a1a] bg-white rounded-lg flex items-center justify-center text-xs font-bold text-[#1a1a1a]">{formataAjuste(statsFor.ajuste)}</div><span className="text-[7px] font-bold mt-1 text-[#1a1a1a]">AJ. FOR</span></div>
                       <span className="font-black text-[#1a1a1a]">+</span>
                       <div className="flex flex-col items-center"><input type="number" value={ficha.combate?.corpoOutro || ''} onChange={(e) => setFicha({...ficha, combate: {...(ficha.combate || {distOutro: 0}), corpoOutro: Number(e.target.value)}})} className="w-9 h-9 border-[2px] border-[#1a1a1a] bg-white rounded-lg text-center text-xs font-bold outline-none text-[#1a1a1a]" placeholder="0" /><span className="text-[7px] font-bold mt-1 text-[#1a1a1a]">OUTRO</span></div>
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold uppercase text-center mb-1 bg-[#129a80] text-white py-1 rounded">BÔNUS À DISTÂNCIA</p>
                    <div className="flex items-center justify-center gap-1">
                       <button onClick={() => realizarAtaque('À DISTÂNCIA', baseAtaque + statsDes.ajuste + (ficha.combate?.distOutro || 0))} className="w-14 h-14 border-[3px] border-[#1a1a1a] bg-white rounded-xl flex items-center justify-center text-xl font-black hover:bg-[#129a80] hover:text-white transition-colors cursor-pointer text-[#1a1a1a]">
                         {formataAjuste(baseAtaque + statsDes.ajuste + (ficha.combate?.distOutro || 0))}
                       </button>
                       <span className="font-black text-[#1a1a1a]">=</span>
                       <div className="flex flex-col items-center"><div className="w-9 h-9 border-[2px] border-[#1a1a1a] bg-white rounded-lg flex items-center justify-center text-xs font-bold text-[#1a1a1a]">{baseAtaque}</div><span className="text-[7px] font-bold mt-1 text-[#1a1a1a]">BASE</span></div>
                       <span className="font-black text-[#1a1a1a]">+</span>
                       <div className="flex flex-col items-center"><div className="w-9 h-9 border-[2px] border-[#1a1a1a] bg-white rounded-lg flex items-center justify-center text-xs font-bold text-[#1a1a1a]">{formataAjuste(statsDes.ajuste)}</div><span className="text-[7px] font-bold mt-1 text-[#1a1a1a]">AJ. DES</span></div>
                       <span className="font-black text-[#1a1a1a]">+</span>
                       <div className="flex flex-col items-center"><input type="number" value={ficha.combate?.distOutro || ''} onChange={(e) => setFicha({...ficha, combate: {...(ficha.combate || {corpoOutro: 0}), distOutro: Number(e.target.value)}})} className="w-9 h-9 border-[2px] border-[#1a1a1a] bg-white rounded-lg text-center text-xs font-bold outline-none text-[#1a1a1a]" placeholder="0" /><span className="text-[7px] font-bold mt-1 text-[#1a1a1a]">OUTRO</span></div>
                    </div>
                  </div>
               </div>
             </div>

             {/* IDIOMAS */}
             <div className="border-[3px] border-[#1a1a1a] bg-white p-4 rounded-xl flex flex-col justify-center">
                <h3 className="font-black tracking-widest uppercase mb-2 text-[#1a1a1a]">IDIOMAS</h3>
                <p className="text-[11px] font-bold mb-1 leading-relaxed text-[#1a1a1a]">FALADOS: <span className="font-normal border-b-2 border-gray-300 inline-block w-48 ml-1">PADRÃO GALÁCTICO, PLANETA NATAL,</span><br/>ADICIONAIS (BNS.COM): <span className="font-normal border-b-2 border-gray-300 inline-block w-16 ml-1">{statsCom.idiomas}</span></p>
                <p className="text-[11px] font-bold mt-2 text-[#1a1a1a]">ESCRITOS: COM/6: <span className="font-normal border-b-2 border-gray-300 inline-block w-16 ml-1">{Math.floor(attrFinais.com / 6)}</span> <span className="text-[9px] text-gray-500 italic ml-2">PERSONAGENS COM MENOS DE 6 SÃO ANALFABETOS.</span></p>
             </div>
          </div>

          {/* TABELA DE ARMAS */}
          <div className="mt-6 border-[3px] border-[#1a1a1a] bg-white rounded-xl p-4">
            <div className="grid grid-cols-[3fr_1fr_1fr_1.5fr_1.5fr_2fr_1fr] gap-2 text-[9px] font-black uppercase text-center mb-2 border-b-2 border-[#1a1a1a] pb-1 text-[#1a1a1a]">
              <div className="text-left">Arma</div><div>Tipo</div><div>Porte</div><div>Ataque</div><div>Dano</div><div>Alcance/Especial</div><div>Peso</div>
            </div>
            <div className="space-y-2">
              {(ficha.armas || []).map((arma, idx) => (
                <div key={arma.id} className="grid grid-cols-[3fr_1fr_1fr_1.5fr_1.5fr_2fr_1fr] gap-2">
                  <input type="text" value={arma.nome} onChange={(e) => handleArmaChange(idx, 'nome', e.target.value)} className="w-full border-b border-gray-300 focus:border-[#1a1a1a] bg-transparent text-xs font-bold outline-none text-[#1a1a1a]" />
                  <input type="text" value={arma.tipo} onChange={(e) => handleArmaChange(idx, 'tipo', e.target.value)} className="w-full border-b border-gray-300 focus:border-[#1a1a1a] bg-transparent text-xs text-center font-bold outline-none uppercase text-[#1a1a1a]" />
                  <input type="text" value={arma.porte} onChange={(e) => handleArmaChange(idx, 'porte', e.target.value)} className="w-full border-b border-gray-300 focus:border-[#1a1a1a] bg-transparent text-xs text-center font-bold outline-none uppercase text-[#1a1a1a]" />
                  <input type="text" value={arma.ataque} onChange={(e) => handleArmaChange(idx, 'ataque', e.target.value)} className="w-full border-b border-gray-300 focus:border-[#1a1a1a] bg-transparent text-xs text-center font-bold outline-none text-[#1a1a1a]" />
                  <input type="text" value={arma.dano} onChange={(e) => handleArmaChange(idx, 'dano', e.target.value)} className="w-full border-b border-gray-300 focus:border-[#1a1a1a] bg-transparent text-xs text-center font-bold outline-none text-[#1a1a1a]" />
                  <input type="text" value={arma.alcance} onChange={(e) => handleArmaChange(idx, 'alcance', e.target.value)} className="w-full border-b border-gray-300 focus:border-[#1a1a1a] bg-transparent text-xs text-center font-bold outline-none text-[#1a1a1a]" />
                  <input type="text" value={arma.peso} onChange={(e) => handleArmaChange(idx, 'peso', e.target.value)} className="w-full border-b border-gray-300 focus:border-[#1a1a1a] bg-transparent text-xs text-center font-bold outline-none text-[#1a1a1a]" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* HABILIDADES E EQUIPAMENTOS */}
        <div className="mt-8 border-t-[4px] border-[#1a1a1a] pt-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
           <div>
             {/* HABILIDADES */}
             <div className="border-[3px] border-[#1a1a1a] bg-white p-4 rounded-xl mb-6">
                <div className="flex justify-between items-end border-b-[2px] border-[#1a1a1a] pb-1 mb-4">
                  <h3 className="font-black tracking-widest uppercase text-[#1a1a1a]">TALENTOS DE {ficha.classe}</h3>
                </div>
                
                {ficha.classe === 'Cosmonauta' && (
                  <div className="grid grid-cols-4 gap-4 text-center">
                    <button onClick={() => realizarTestePercentual('PILOTAR NAVES', (statsClasse as any).pilotar[levelIndex])} className="border-[2px] border-[#1a1a1a] p-2 rounded-xl hover:bg-[#129a80] hover:text-white transition-colors cursor-pointer text-[#1a1a1a]"><p className="font-black text-xl">{(statsClasse as any).pilotar[levelIndex]}%</p><p className="text-[8px] font-bold uppercase mt-1 leading-tight">PILOTAR NAVES</p></button>
                    <button onClick={() => realizarTestePercentual('DESARMAR', (statsClasse as any).desarmar[levelIndex] + (statsDes.ajuste * 5))} className="border-[2px] border-[#1a1a1a] p-2 rounded-xl hover:bg-[#129a80] hover:text-white transition-colors cursor-pointer text-[#1a1a1a]"><p className="font-black text-xl">{(statsClasse as any).desarmar[levelIndex] + (statsDes.ajuste * 5)}%</p><p className="text-[8px] font-bold uppercase mt-1 leading-tight">DESARMAR</p></button>
                    <button onClick={() => realizarTestePercentual('SUBJUGAR', (statsClasse as any).desarmar[levelIndex] + (statsFor.ajuste * 5))} className="border-[2px] border-[#1a1a1a] p-2 rounded-xl hover:bg-[#129a80] hover:text-white transition-colors cursor-pointer text-[#1a1a1a]"><p className="font-black text-xl">{(statsClasse as any).desarmar[levelIndex] + (statsFor.ajuste * 5)}%</p><p className="text-[8px] font-bold uppercase mt-1 leading-tight">SUBJUGAR</p></button>
                    <div className="border-[2px] border-[#1a1a1a] p-2 rounded-xl bg-gray-50 flex flex-col justify-center text-[#1a1a1a]"><p className="font-black text-xl">{(statsClasse as any).danoCritico[levelIndex]}</p><p className="text-[8px] font-bold uppercase mt-1 leading-tight">DANO CRÍTICO</p></div>
                  </div>
                )}
                
                {ficha.classe === 'Gatuno' && (
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="border-[2px] border-[#1a1a1a] p-2 rounded-lg flex flex-col justify-center bg-gray-50 text-[#1a1a1a]"><p className="font-bold text-sm">{(statsClasse as any).sabotagem[levelIndex]}</p><p className="text-[8px] font-bold uppercase mt-1">SABOTAGEM</p></div>
                    <button onClick={() => realizarTestePercentual('ESCALAR', (statsClasse as any).escalar[levelIndex])} className="border-[2px] border-[#1a1a1a] p-2 rounded-lg hover:bg-[#129a80] hover:text-white transition-colors flex flex-col justify-center cursor-pointer text-[#1a1a1a]"><p className="font-bold text-sm">{(statsClasse as any).escalar[levelIndex]}%</p><p className="text-[8px] font-bold uppercase mt-1">ESCALAR</p></button>
                    <button onClick={() => realizarTestePercentual('FURTIVIDADE', (statsClasse as any).furtividade[levelIndex])} className="border-[2px] border-[#1a1a1a] p-2 rounded-lg hover:bg-[#129a80] hover:text-white transition-colors flex flex-col justify-center cursor-pointer text-[#1a1a1a]"><p className="font-bold text-sm">{(statsClasse as any).furtividade[levelIndex]}%</p><p className="text-[8px] font-bold uppercase mt-1">FURTIVIDADE</p></button>
                    <button onClick={() => realizarTestePercentual('FURTAR', (statsClasse as any).furtividade[levelIndex])} className="border-[2px] border-[#1a1a1a] p-2 rounded-lg hover:bg-[#129a80] hover:text-white transition-colors flex flex-col justify-center cursor-pointer text-[#1a1a1a]"><p className="font-bold text-sm">{(statsClasse as any).furtividade[levelIndex]}%</p><p className="text-[8px] font-bold uppercase mt-1">FURTAR</p></button>
                    <div className="border-[2px] border-[#1a1a1a] p-2 rounded-lg flex flex-col justify-center bg-gray-50 text-[#1a1a1a]"><p className="font-bold text-sm">{(statsClasse as any).percepcao[levelIndex]}</p><p className="text-[8px] font-bold uppercase mt-1">PERCEPÇÃO</p></div>
                    <div className="border-[2px] border-[#1a1a1a] p-2 rounded-lg flex flex-col justify-center bg-gray-50 text-[#1a1a1a]"><p className="font-black text-sm">{(statsClasse as any).ataqueFurtivo[levelIndex]}</p><p className="text-[8px] font-bold uppercase mt-1">ATAQ. FURTIVO</p></div>
                  </div>
                )}
                
                {ficha.classe === 'Cientista' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <button onClick={() => realizarTestePercentual('OPERAR MÁQUINAS', (statsClasse as any).operar[levelIndex])} className="border-[2px] border-[#1a1a1a] p-2 rounded-xl hover:bg-[#129a80] hover:text-white transition-colors cursor-pointer text-[#1a1a1a]"><p className="font-black text-xl">{(statsClasse as any).operar[levelIndex]}%</p><p className="text-[9px] font-bold uppercase mt-1">OPERAR MÁQUINAS</p></button>
                      <div className="border-[2px] border-[#1a1a1a] p-2 rounded-xl bg-gray-50 text-[#1a1a1a]"><p className="font-black text-xl">{(statsClasse as any).ntMax[levelIndex]}</p><p className="text-[9px] font-bold uppercase mt-1">NÍVEL TEC. MÁX.</p></div>
                    </div>
                    <div className="border-[2px] border-[#1a1a1a] p-3 rounded-xl bg-gray-50">
                      <p className="text-center text-[10px] font-bold mb-2 uppercase tracking-widest border-b border-[#1a1a1a] pb-1 text-[#1a1a1a]">DESATIVAR ROBÔS ({Math.max(1, calcAjuste(attrFinais.cie))} / {statsCie.robos})</p>
                      <div className="grid grid-cols-4 gap-2 text-center text-[#1a1a1a]">
                        <div className="border-[2px] border-[#1a1a1a] py-1 rounded bg-white"><p className="font-bold">{(statsClasse as any).robos.sucata[levelIndex]}</p><p className="text-[7px] font-bold uppercase mt-1">SUCATA</p></div>
                        <div className="border-[2px] border-[#1a1a1a] py-1 rounded bg-white"><p className="font-bold">{(statsClasse as any).robos.prototipo[levelIndex]}</p><p className="text-[7px] font-bold uppercase mt-1">PROTÓTIPO</p></div>
                        <div className="border-[2px] border-[#1a1a1a] py-1 rounded bg-white"><p className="font-bold">{(statsClasse as any).robos.repetidor[levelIndex]}</p><p className="text-[7px] font-bold uppercase mt-1">REPETIDOR</p></div>
                        <div className="border-[2px] border-[#1a1a1a] py-1 rounded bg-white"><p className="font-bold">{(statsClasse as any).robos.automato[levelIndex]}</p><p className="text-[7px] font-bold uppercase mt-1">AUTÔMATO</p></div>
                        <div className="border-[2px] border-[#1a1a1a] py-1 rounded bg-white"><p className="font-bold">{(statsClasse as any).robos.humanoide[levelIndex]}</p><p className="text-[7px] font-bold uppercase mt-1">HUMANOIDE</p></div>
                        <div className="border-[2px] border-[#1a1a1a] py-1 rounded bg-white"><p className="font-bold">{(statsClasse as any).robos.servical[levelIndex]}</p><p className="text-[7px] font-bold uppercase mt-1">SERVIÇAL</p></div>
                        <div className="border-[2px] border-[#1a1a1a] py-1 rounded bg-white"><p className="font-bold">{(statsClasse as any).robos.metahumano[levelIndex]}</p><p className="text-[7px] font-bold uppercase mt-1">META.</p></div>
                        <div className="border-[2px] border-[#1a1a1a] py-1 rounded bg-white"><p className="font-bold">{(statsClasse as any).robos.androide[levelIndex]}</p><p className="text-[7px] font-bold uppercase mt-1">ANDROIDE</p></div>
                      </div>
                    </div>
                  </div>
                )}
                
                {ficha.classe === 'Mentálico' && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center text-[#1a1a1a]">
                    <button onClick={() => realizarTestePercentual('REALIZAR E APRENDER', statsInt.realizar)} className="border-[2px] border-[#1a1a1a] p-2 rounded-xl hover:bg-[#129a80] hover:text-white transition-colors cursor-pointer flex flex-col justify-center items-center">
                      <p className="font-black text-xl">{statsInt.realizar}%</p>
                      <p className="text-[8px] font-bold uppercase mt-1 leading-tight">REALIZAR E APRENDER<br/>POD. MENT.</p>
                    </button>
                    <div className="border-[2px] border-[#1a1a1a] p-2 rounded-xl bg-gray-50 flex flex-col justify-center items-center">
                      <p className="font-black text-xl">{(statsClasse as any).alcanceMental[levelIndex] + statsInt.alcance}%</p>
                      <p className="text-[8px] font-bold uppercase mt-1 leading-tight">ALCANCE MENTAL</p>
                    </div>
                    <div className="border-[2px] border-[#1a1a1a] p-2 rounded-xl flex flex-col justify-center items-center bg-white">
                      <input type="text" value={ficha.especializacao?.podMentAdicional || ''} onChange={(e) => handleEspecializacaoChange('podMentAdicional', e.target.value)} className="w-full text-center text-sm font-black outline-none bg-transparent border-b-2 border-gray-300 focus:border-[#1a1a1a]" placeholder="Nome..." />
                      <p className="text-[8px] font-bold uppercase mt-1 leading-tight">POD. MENT.<br/>ADICIONAL</p>
                    </div>
                    <div className="border-[2px] border-[#1a1a1a] p-2 rounded-xl bg-gray-50 flex flex-col justify-center items-center">
                      <p className="font-black text-xl">{(statsClasse as any).grandeza[levelIndex]}ª</p>
                      <p className="text-[8px] font-bold uppercase mt-1 leading-tight">GRANDEZA MENTAL<br/>LIMITE</p>
                    </div>
                  </div>
                )}
             </div>

             {/* ESPECIALIZAÇÃO */}
             <div className="border-[3px] border-[#1a1a1a] bg-white p-4 rounded-xl">
               <h3 className="font-black tracking-widest uppercase mb-4 border-b-2 border-[#1a1a1a] pb-1 text-[#1a1a1a]">ESPECIALIZAÇÃO</h3>
               <div className="space-y-4">
                 <div className="flex items-end gap-2"><label className="w-16 text-[10px] font-bold text-[#1a1a1a]">5º NÍVEL</label><input type="text" value={ficha.especializacao?.nivel5 || ''} onChange={(e) => handleEspecializacaoChange('nivel5', e.target.value)} className="flex-1 border-b-[2px] border-gray-300 focus:border-[#1a1a1a] bg-transparent text-sm font-bold pb-1 focus:outline-none text-[#1a1a1a]" /></div>
                 <div className="flex items-end gap-2"><label className="w-16 text-[10px] font-bold text-[#1a1a1a]">10º NÍVEL</label><input type="text" value={ficha.especializacao?.nivel10 || ''} onChange={(e) => handleEspecializacaoChange('nivel10', e.target.value)} className="flex-1 border-b-[2px] border-gray-300 focus:border-[#1a1a1a] bg-transparent text-sm font-bold pb-1 focus:outline-none text-[#1a1a1a]" /></div>
                 <div className="flex items-end gap-2"><label className="w-16 text-[10px] font-bold text-[#1a1a1a]">20º NÍVEL</label><input type="text" value={ficha.especializacao?.nivel20 || ''} onChange={(e) => handleEspecializacaoChange('nivel20', e.target.value)} className="flex-1 border-b-[2px] border-gray-300 focus:border-[#1a1a1a] bg-transparent text-sm font-bold pb-1 focus:outline-none text-[#1a1a1a]" /></div>
               </div>
             </div>
           </div>

           {/* EQUIPAMENTO E NOTAS */}
           <div className="border-[3px] border-[#1a1a1a] bg-white p-4 rounded-xl flex flex-col h-[500px] lg:h-auto">
             <div className="flex justify-between items-end border-b-[2px] border-[#1a1a1a] pb-1 mb-4">
                <h3 className="font-black tracking-widest uppercase text-[#1a1a1a]">APARATOS, FEITOS, PODERES E EQUIPAMENTO</h3>
             </div>
             <textarea 
               value={ficha.notasExtras || ''} 
               onChange={(e) => setFicha({...ficha, notasExtras: e.target.value})} 
               className="flex-1 w-full bg-transparent text-sm font-bold text-gray-700 resize-none focus:outline-none leading-relaxed"
               style={{ backgroundImage: 'linear-gradient(transparent, transparent 27px, #e5e7eb 28px)', backgroundSize: '100% 28px' }}
             />
           </div>

        </div>
      </div>
    </main>
  );
}