import { ItemLoja, LOJA_ITENS } from '../lib/spaceDragon';

type MercadoProps = {
  creditos: number;
  inventario: ItemLoja[];
  onComprar: (item: ItemLoja) => void;
  onRemover: (index: number, preco: number) => void;
};

export default function Mercado({ creditos, inventario, onComprar, onRemover }: MercadoProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
      <div className="border border-cyan-500/30 rounded-xl overflow-hidden flex flex-col h-[22rem]">
        <div className="bg-cyan-900/30 px-4 py-2 border-b border-cyan-500/30 flex justify-between items-center">
          <h3 className="font-bold text-cyan-400 text-sm tracking-widest">MERCADO GALÁCTICO</h3>
        </div>
        <div className="p-2 overflow-y-auto flex-1 space-y-2 bg-slate-900/50 scrollbar-thin scrollbar-thumb-cyan-900 scrollbar-track-transparent">
          {LOJA_ITENS.map(item => (
            <div key={item.id} className="flex justify-between items-center bg-slate-950 p-2 rounded border border-slate-800 hover:border-cyan-500/50 transition-colors">
              <div>
                <p className="text-xs font-bold text-slate-200">{item.nome}</p>
                <p className="text-[9px] text-slate-500 uppercase tracking-wider">{item.tipo} • {item.peso}kg</p>
              </div>
              <button 
                onClick={() => onComprar(item)}
                className="bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 border border-emerald-500/50 px-3 py-1 rounded text-xs font-bold transition-colors"
              >
                ${item.preco.toLocaleString('pt-BR')}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="border border-emerald-500/30 rounded-xl overflow-hidden flex flex-col h-[22rem]">
        <div className="bg-emerald-900/30 px-4 py-2 border-b border-emerald-500/30 flex justify-between items-center">
          <h3 className="font-bold text-emerald-400 text-sm tracking-widest">INVENTÁRIO</h3>
          <span className="text-[10px] text-emerald-500 font-bold bg-slate-950 px-2 py-1 rounded">
            CARGA: {inventario.reduce((acc, item) => acc + item.peso, 0).toFixed(1)}kg
          </span>
        </div>
        <div className="p-2 overflow-y-auto flex-1 space-y-2 bg-slate-900/50">
          {inventario.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-600">
              <span className="text-3xl mb-2">🎒</span>
              <p className="text-xs italic font-bold">Equipamento Vazio</p>
            </div>
          ) : (
            inventario.map((item, index) => (
              <div key={index} className="flex justify-between items-center bg-slate-950 p-2 rounded border border-slate-800 group">
                <div>
                  <p className="text-xs font-bold text-slate-200">{item.nome}</p>
                  <p className="text-[9px] text-slate-500 uppercase">{item.peso}kg</p>
                </div>
                <button 
                  onClick={() => onRemover(index, item.preco)}
                  className="text-rose-500 hover:text-white hover:bg-rose-600 px-2 py-1 rounded text-[9px] uppercase font-bold transition-colors"
                  title="Vender Item"
                >
                  Vender
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}