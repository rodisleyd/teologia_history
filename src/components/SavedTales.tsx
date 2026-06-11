/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Trash2, BookOpen, Download, Bookmark } from 'lucide-react';
import { BiblicalAnalysis } from '../types';

interface SavedTalesProps {
  savedList: BiblicalAnalysis[];
  onSelect: (analysis: BiblicalAnalysis) => void;
  onDelete: (id: string) => void;
  activeId?: string;
}

export default function SavedTales({ savedList, onSelect, onDelete, activeId }: SavedTalesProps) {
  const [search, setSearch] = useState('');

  const filtered = savedList.filter(item => 
    item.reference.toLowerCase().includes(search.toLowerCase()) ||
    item.universalPrinciple.toLowerCase().includes(search.toLowerCase()) ||
    item.modernTale.toLowerCase().includes(search.toLowerCase())
  );

  const exportToTxt = (e: React.MouseEvent, item: BiblicalAnalysis) => {
    e.stopPropagation();
    const content = `==================================================
REF: ${item.reference}
ESSÊNCIA: ${item.universalPrinciple}
==================================================

📜 O CONTEXTO ORIGINAL (A HISTÓRIA LITERAL)
--------------------------------------------------
${item.historicalContext}

==================================================
🏙️ NOS DIAS DE HOJE (UM CONTO MODERNO)
--------------------------------------------------
Foco: ${item.focusArea || 'Casual'} | Tom: ${item.characterTone || 'Reflexivo'}

${item.modernTale}
`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Estudo_e_Conto_${item.reference.replace(/[:\s]/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-amber-50/20 border border-stone-200 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Bookmark className="w-5 h-5 text-amber-700" />
        <h3 className="font-sans font-semibold text-lg text-stone-800">Seus Estudos Salvos</h3>
      </div>
      
      <p className="text-xs text-stone-500 mb-4 font-sans leading-relaxed">
        Suas análises ficam arquivadas localmente neste navegador para consultas futuras.
      </p>

      {/* Search Input */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
        <input
          type="text"
          placeholder="Filtrar por passagem ou lição..."
          className="w-full pl-9 pr-4 py-2 border border-stone-200 rounded-xl bg-white text-stone-800 placeholder-stone-400 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 font-sans"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-8 border border-dashed border-stone-200 rounded-xl bg-stone-50/50">
          <BookOpen className="w-8 h-8 text-stone-300 mx-auto mb-2" />
          <p className="text-xs text-stone-400 font-sans">Nenhum estudo salvo por aqui.</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
          {filtered.map((item) => {
            const isActive = activeId === item.id;
            return (
              <div
                key={item.id}
                onClick={() => onSelect(item)}
                className={`group p-3 border rounded-xl text-left cursor-pointer transition-all ${
                  isActive 
                    ? 'bg-amber-100/50 border-amber-300 ring-1 ring-amber-300' 
                    : 'bg-white border-stone-200 hover:border-amber-200 hover:bg-stone-50'
                }`}
              >
                <div className="flex justify-between items-start gap-2 mb-1">
                  <span className="font-mono text-xs font-bold text-amber-900 group-hover:text-amber-800">
                    {item.reference}
                  </span>
                  <div className="flex items-center gap-1 opacity-80 md:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => exportToTxt(e, item)}
                      title="Salvar como arquivo de texto (.txt)"
                      className="p-1 hover:bg-stone-200/60 rounded-md text-stone-500 hover:text-stone-700 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (item.id) onDelete(item.id);
                      }}
                      title="Remover estudo arquivado"
                      className="p-1 hover:bg-red-50 rounded-md text-stone-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <h4 className="font-sans font-medium text-xs text-stone-700 line-clamp-1 mb-1">
                  {item.universalPrinciple}
                </h4>
                <div className="flex items-center justify-between text-[10px] text-stone-400 font-mono mt-2">
                  <span>{item.focusArea || 'Geral'}</span>
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
