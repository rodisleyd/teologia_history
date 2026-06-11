/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Users, Compass, ShieldAlert, KeyRound, Sparkles, Heart } from 'lucide-react';
import { PresetPassage, PassageCategory } from '../types';
import { PRESET_PASSAGES } from '../data/presets';

interface PassageSelectorProps {
  onSelect: (preset: PresetPassage) => void;
  selectedId?: string;
}

const CATEGORY_MAP: Record<PassageCategory, { label: string; bg: string; text: string; icon: any }> = {
  relationships: {
    label: 'Relacionamentos',
    bg: 'bg-emerald-50 border-emerald-200',
    text: 'text-emerald-800',
    icon: Users
  },
  ethics: {
    label: 'Ética e Valores',
    bg: 'bg-purple-50 border-purple-200',
    text: 'text-purple-800',
    icon: ShieldAlert
  },
  courage: {
    label: 'Fé e Coragem',
    bg: 'bg-sky-50 border-sky-200',
    text: 'text-sky-800',
    icon: Compass
  },
  choices: {
    label: 'Escolhas de Vida',
    bg: 'bg-amber-50 border-amber-200',
    text: 'text-amber-800',
    icon: KeyRound
  },
  wisdom: {
    label: 'Sabedoria Dinâmica',
    bg: 'bg-indigo-50 border-indigo-200',
    text: 'text-indigo-800',
    icon: Sparkles
  },
  forgiveness: {
    label: 'Perdão e Restauração',
    bg: 'bg-rose-50 border-rose-200',
    text: 'text-rose-800',
    icon: Heart
  },
  humility: {
    label: 'Humildade Ativa',
    bg: 'bg-teal-50 border-teal-200',
    text: 'text-teal-800',
    icon: BookOpen
  }
};

export default function PassageSelector({ onSelect, selectedId }: PassageSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-amber-700" />
        <h3 className="font-sans font-bold text-sm text-stone-700 uppercase tracking-wider">
          Passagens Bíblicas Sugeridas
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {PRESET_PASSAGES.map((preset) => {
          const isSelected = selectedId === preset.id;
          const config = CATEGORY_MAP[preset.category];
          const IconComponent = config.icon;

          return (
            <button
              key={preset.id}
              onClick={() => onSelect(preset)}
              className={`group text-left border rounded-xl p-4 transition-all duration-200 relative ${
                isSelected
                  ? 'bg-amber-50/70 border-amber-400 shadow-md ring-1 ring-amber-400'
                  : 'bg-white border-stone-200/90 hover:border-amber-200 hover:shadow-sm'
              }`}
            >
              <div className="flex justify-between items-start gap-2 mb-2">
                <span className="font-mono text-xs font-bold text-amber-900 bg-amber-50 group-hover:bg-amber-100/80 px-2 py-0.5 rounded-md transition-colors">
                  {preset.reference}
                </span>

                <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border ${config.bg} ${config.text} font-medium`}>
                  <IconComponent className="w-2.5 h-2.5" />
                  {config.label}
                </span>
              </div>

              <h4 className="font-sans font-semibold text-sm text-stone-800 group-hover:text-amber-950 mb-1">
                {preset.title}
              </h4>

              <p className="font-sans text-xs text-stone-400 group-hover:text-stone-500 line-clamp-2 leading-relaxed">
                {preset.preview}
              </p>

              {/* Decorative side accent on hover or selection */}
              <div
                className={`absolute left-0 top-4 bottom-4 w-1 rounded-r transition-all duration-250 ${
                  isSelected ? 'bg-amber-500' : 'bg-transparent group-hover:bg-amber-300'
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
