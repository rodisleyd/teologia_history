/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, ZoomIn, ZoomOut, Maximize2, Share2, Copy, Check, Printer } from 'lucide-react';
import Markdown from 'react-markdown';

interface DistractionFreeReaderProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  markdownContent: string;
}

export default function DistractionFreeReader({
  isOpen,
  onClose,
  title,
  subtitle,
  markdownContent
}: DistractionFreeReaderProps) {
  const [fontSize, setFontSize] = useState<number>(18); // default px size
  const [copied, setCopied] = useState<boolean>(false);

  // Prevent background scroll when reader is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(`${title}\n${subtitle}\n\n${markdownContent}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const increaseFont = () => {
    if (fontSize < 26) setFontSize(prev => prev + 2);
  };

  const decreaseFont = () => {
    if (fontSize > 14) setFontSize(prev => prev - 2);
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex justify-center items-center p-0 md:p-6 transition-all duration-300">
      {/* Container simulating high-quality textured parchment */}
      <div 
        className="w-full h-full md:max-w-4xl md:h-[90vh] bg-[#FAF8F5] md:rounded-2xl shadow-2xl border border-stone-200/80 flex flex-col overflow-hidden relative"
        style={{
          backgroundImage: `radial-gradient(ellipse at center, rgba(239, 235, 226, 0.2) 0%, rgba(218, 212, 196, 0.1) 100%)`
        }}
      >
        {/* Reader Header */}
        <div className="px-6 py-4 border-b border-stone-200 bg-amber-50/20 flex justify-between items-center z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] tracking-widest font-mono uppercase text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full font-bold">
                Modo Leitura
              </span>
            </div>
            <h2 className="font-sans font-bold text-stone-800 text-base md:text-lg mt-1 truncate max-w-md">
              {title}
            </h2>
          </div>

          {/* Reader Controls */}
          <div className="flex items-center gap-2">
            {/* Font Control */}
            <div className="flex items-center border border-stone-200 rounded-lg p-0.5 bg-white">
              <button 
                onClick={decreaseFont}
                title="Diminuir zoom do texto"
                className="p-1.5 text-stone-500 hover:text-stone-800 hover:bg-stone-50 rounded"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs px-2 font-mono text-stone-600 select-none">
                {fontSize}px
              </span>
              <button 
                onClick={increaseFont}
                title="Aumentar zoom do texto"
                className="p-1.5 text-stone-500 hover:text-stone-800 hover:bg-stone-50 rounded"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {/* Utility buttons */}
            <button
              onClick={handleCopy}
              className="p-2 border border-stone-200 rounded-lg bg-white text-stone-500 hover:text-stone-800 hover:bg-stone-50 transition-all flex items-center gap-1.5 text-xs font-sans"
              title="Copiar conteúdo"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-green-600" />
                  <span className="hidden sm:inline text-green-600">Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span className="hidden sm:inline">Copiar</span>
                </>
              )}
            </button>

            <button
              onClick={handlePrint}
              className="p-2 border border-stone-200 rounded-lg bg-white text-stone-500 hover:text-stone-800 hover:bg-stone-50 transition-all hidden sm:flex items-center gap-1.5 text-xs font-sans"
              title="Imprimir página"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir</span>
            </button>

            <div className="w-px h-6 bg-stone-200 my-auto mx-1" />

            {/* Close button */}
            <button
              onClick={onClose}
              className="p-2 bg-stone-100 hover:bg-stone-200 text-stone-600 hover:text-stone-900 rounded-xl transition-all"
              title="Sair do modo leitura"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content canvas */}
        <div className="flex-1 overflow-y-auto px-6 py-10 md:px-16 md:py-14 select-text">
          <article className="max-w-2xl mx-auto">
            {/* Epigraph */}
            <header className="mb-10 text-center border-b border-stone-250/50 pb-8">
              <h1 className="font-sans font-extrabold text-3xl text-stone-800 tracking-tight leading-normal mb-2">
                {title}
              </h1>
              <p className="font-mono text-sm text-amber-800 tracking-wide">
                {subtitle}
              </p>
            </header>

            {/* Markdown rendered text with custom editable font sizes */}
            <div 
              className="markdown-body font-serif text-stone-800 leading-relaxed space-y-6 antialiased"
              style={{ fontSize: `${fontSize}px` }}
            >
              <Markdown>{markdownContent}</Markdown>
            </div>
          </article>
        </div>

        {/* Reader Footer info */}
        <div className="px-8 py-3 bg-stone-100 border-t border-stone-200 text-[11px] text-stone-400 font-mono flex justify-between items-center">
          <span>Escriba Moderno • Modo Leitura Direta</span>
          <span className="hidden sm:inline">Use os botões superiores para ajustar o tamanho das letras.</span>
        </div>
      </div>
    </div>
  );
}
