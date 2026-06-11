/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  RotateCcw, 
  Save, 
  Copy, 
  Check, 
  Sparkles, 
  Quote, 
  Scroll, 
  Building2, 
  ArrowRight, 
  Loader2, 
  BookmarkCheck, 
  Info,
  Maximize2
} from 'lucide-react';
import Markdown from 'react-markdown';
import PassageSelector from './components/PassageSelector';
import SavedTales from './components/SavedTales';
import DistractionFreeReader from './components/DistractionFreeReader';
import { PresetPassage, BiblicalAnalysis } from './types';
import { PRESET_PASSAGES } from './data/presets';

// Seed initial study if the local database is completely empty
const SEED_STUDY: BiblicalAnalysis = {
  id: 'seed-prodigal',
  reference: 'Lucas 15:11-32',
  passageText: 'Um homem tinha dois filhos. O mais moço disse ao pai: Pai, dá-me a parte dos bens que me cabe. E o pai repartiu entre eles os haveres...',
  historicalContext: `### O Contexto de Herança na Antiguidade
No antigo Oriente Médio, as leis de herança eram rígidas e profundamente enraizadas na honra familiar. De acordo com o livro de Deuteronômio (21:17), o filho mais velho tinha direito a uma porção dupla da herança (dois terços), enquanto o mais jovem recebia um terço.

### O Significado do Pedido
Pedir a herança antes da morte do pai era um ato de extrema rebeldia e desrespeito cultural. Equivalia a dizer publicamente: *"Gostaria que você estivesse morto"*. Na cultura judaica do primeiro século, o pai que concordasse com tal pedido estaria sujeitando a família à vergonha pública extrema perante o vilarejo.

### O Sinal de Restauração (O Anel e as Sandálias)
Quando o rapaz retorna, o pai ordena que lhe ponham o **anel de sinete** e **sandálias nos pés**. Fornecer sapatos significava que ele era recebido como **membro legítimo da família (filho)**, uma vez que escravos e servos andavam estritamente descalços. O anel representava a outorga de autoridade comercial da família restaurada.`,
  universalPrinciple: 'A verdadeira dignidade e o acolhimento não são adquiridos por merecimento ou orgulho egoísta, mas pela graça e amor ativo que quebram as barreiras do ressentimento.',
  modernTale: `### A Volta à Faria Lima

Gabriel ajeitou o colarinho amassado dentro do metrô lotado de quarta-feira. Três anos atrás, ele havia exigido que seu pai liquidasse as cotas da empresa de paisagismo da família para que ele pudesse fundar uma fintech de investimentos em São Paulo. Queria provar que era autossuficiente, longe da poeira das plantas e do ritmo analógico do interior paulista.

O capital evaporou em dezenas de reuniões infladas, aluguéis de escritórios luxuosos em Pinheiros e contratos mal fechados. Gabriel faliu silenciosamente. Morou de favor, comeu o pão que a humilhação amassa e terminou trabalhando de entregador de aplicativo, dormindo no chão de uma kitnet amarela.

O orgulho foi o último a morrer. O medo de encarar o irmão mais velho, Roberto — que havia ficado e expandido a empresa do pai com suor e planilhas discretas —, quase o impediu de subir no ônibus de volta a Campinas. Gabriel preparou um discurso ensaiado na mente: *"Pai, só preciso de uma vaga no almoxarifado. Me pague por hora como diarista. Não exijo nada mais"*.

Ao descer na rodoviária de Campinas com apenas uma mochila furada nas costas, Gabriel viu o sedã prata do pai estacionado próximo à calçada. Ele não esperou que o rapaz caminhasse. Seu pai correu de forma desajeitada pelo saguão, ignorando a postura elegante que sempre tivera, e o envolveu num abraço que cheirava a terra úmida e lavanda.

— Comprei as passaportes de volta e Roberto já preparou um jantar. — disse o pai de olhos vermelhos.
— Pai, eu quebrei tudo. Não mereço ser sócio. Me contrate como ajudante de caminhão... — balbuciou Gabriel.

O pai apenas retirou o próprio crachá magnético corporativo com acesso irrestrito às salas de reuniões e colocou-o sobre os ombros do filho. 

— Esqueça o almoxarifado. Você está em casa, meu filho. Seu lugar na mesa de decisões é seu por direito.`,
  focusArea: 'Família e Perdão',
  characterTone: 'Acolhedor e Profundo',
  createdAt: new Date('2026-06-01').toISOString()
};

const LOADING_STEPS = [
  "📜 Investigando escrituras e traduzindo hebraico/grego antigo...",
  "🏛️ Analisando leis, transações, geografia e tradições do período original...",
  "🎯 Extraindo o Princípio Universal imutável da passagem...",
  "🏙️ Criando personagens e adaptando tensões morais ao século XXI...",
  "✍️ Polindo a prosa literária e finalizando seu conto moderno..."
];

export default function App() {
  const [passage, setPassage] = useState('');
  const [customText, setCustomText] = useState('');
  const [focusArea, setFocusArea] = useState('Dilemas Profissionais e Ética no Cotidiano Moderno');
  const [characterTone, setCharacterTone] = useState('Acolhedor e Reflexivo');
  const [currentAnalysis, setCurrentAnalysis] = useState<BiblicalAnalysis | null>(SEED_STUDY);
  
  const [loading, setLoading] = useState(false);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const [savedList, setSavedList] = useState<BiblicalAnalysis[]>([]);
  const [activePresetId, setActivePresetId] = useState<string>('prodigal-son');
  
  const [copied, setCopied] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  
  // Tab states for output on small screens -> 'split' | 'history' | 'fiction'
  const [outputTab, setOutputTab] = useState<'split' | 'history' | 'fiction'>('split');

  // Multi-state configuration for Distraction-free Reader overlaid
  const [readerOpen, setReaderOpen] = useState(false);
  const [readerTitle, setReaderTitle] = useState('');
  const [readerSubtitle, setReaderSubtitle] = useState('');
  const [readerContent, setReaderContent] = useState('');

  // Load Saved Tales from LocalStorage
  useEffect(() => {
    const local = localStorage.getItem('escriba_saved_studies');
    if (local) {
      try {
        setSavedList(JSON.parse(local));
      } catch (e) {
        setSavedList([SEED_STUDY]);
      }
    } else {
      // Pre-populate with our seed study so the history look and feel is excellent on start
      setSavedList([SEED_STUDY]);
      localStorage.setItem('escriba_saved_studies', JSON.stringify([SEED_STUDY]));
    }
  }, []);

  // Sync Saved Tales helper
  const syncSavedList = (list: BiblicalAnalysis[]) => {
    setSavedList(list);
    localStorage.setItem('escriba_saved_studies', JSON.stringify(list));
  };

  // Rotate loading text messages
  useEffect(() => {
    let interval: any;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStepIdx((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 3000);
    } else {
      setLoadingStepIdx(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleSelectPreset = (preset: PresetPassage) => {
    setPassage(preset.reference);
    setCustomText(preset.preview);
    setActivePresetId(preset.id);
  };

  const handleClear = () => {
    setPassage('');
    setCustomText('');
    setActivePresetId('');
    setError(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passage || passage.trim() === '') {
      setError("Insira uma passagem ou selecione um estudo sugerido acima.");
      return;
    }

    setLoading(true);
    setError(null);
    setSavedSuccess(false);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passage,
          customText,
          focusArea,
          characterTone
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Ocorreu um erro ao gerar a análise.");
      }

      const newAnalysis: BiblicalAnalysis = {
        ...data,
        id: 'study_' + Date.now(),
        focusArea,
        characterTone,
        createdAt: new Date().toISOString()
      };

      setCurrentAnalysis(newAnalysis);
      // Automatically switch default preset id if reference does not match
      if (activePresetId) {
        setActivePresetId('');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Erro de conexão com o servidor. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToBookmarks = () => {
    if (!currentAnalysis) return;
    
    // Check if copy already exists
    const exists = savedList.find(item => 
      item.reference === currentAnalysis.reference && 
      item.universalPrinciple === currentAnalysis.universalPrinciple
    );

    if (exists) {
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
      return;
    }

    const updated = [
      {
        ...currentAnalysis,
        id: currentAnalysis.id || 'study_' + Date.now()
      },
      ...savedList
    ];
    syncSavedList(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleDeleteSaved = (id: string) => {
    const updated = savedList.filter(item => item.id !== id);
    syncSavedList(updated);
    if (currentAnalysis?.id === id) {
      // Keep state but clear its id references
      setCurrentAnalysis(prev => prev ? { ...prev, id: undefined } : null);
    }
  };

  const handleCopyStudy = () => {
    if (!currentAnalysis) return;
    const coreText = `Dossier Teológico e Literário - ${currentAnalysis.reference}
=========================================================
Princípio Eeterno: ${currentAnalysis.universalPrinciple}
=========================================================

📜 O CONTEXTO ORIGINAL:
${currentAnalysis.historicalContext}

🏙️ CONTO CONTEMPORÂNEO:
${currentAnalysis.modernTale}`;

    navigator.clipboard.writeText(coreText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Open overlay dedicated reading mode
  const triggerReader = (type: 'history' | 'tale') => {
    if (!currentAnalysis) return;
    if (type === 'history') {
      setReaderTitle(`Contexto Histórico: ${currentAnalysis.reference}`);
      setReaderSubtitle("Explicação Técnica, Cultural e Arqueológica");
      setReaderContent(currentAnalysis.historicalContext);
    } else {
      setReaderTitle(`O Conto: ${currentAnalysis.reference}`);
      setReaderSubtitle(`Eixo: ${currentAnalysis.focusArea || 'Casual'} | Princípio: ${currentAnalysis.universalPrinciple}`);
      setReaderContent(currentAnalysis.modernTale);
    }
    setReaderOpen(true);
  };

  return (
    <div id="app-root" className="min-h-screen bg-[#F6F4EE] text-stone-800 flex flex-col selection:bg-amber-100 selection:text-amber-900">
      {/* Editorial Header */}
      <header className="border-b border-stone-250 bg-[#FAF8F5] py-8 px-4 md:px-8 text-center relative">
        <div className="max-w-7xl mx-auto flex flex-col items-center">
          <div className="flex items-center gap-2 mb-1.5 grayscale opacity-90">
            <Scroll className="w-6 h-6 text-amber-800" />
            <div className="w-1.5 h-1.5 bg-amber-600 rounded-full" />
            <Building2 className="w-6 h-6 text-stone-700" />
          </div>
          <h1 className="font-serif font-extrabold text-3xl md:text-4xl text-stone-900 tracking-tight leading-tight">
            Escriba Moderno
          </h1>
          <p className="font-mono text-xs text-amber-800 uppercase tracking-widest mt-1">
            Gabinete de Teologia Histórica & Escritura Criativa Ficcional
          </p>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Inputs & Selector (Span 5) */}
        <section className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm">
            <h2 className="font-sans font-bold text-stone-800 text-lg mb-2 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-700" />
              Inicie Nova Investigação
            </h2>
            <p className="text-xs text-stone-500 font-sans leading-relaxed mb-6">
              Investigue as escrituras em seu tempo literal e veja a moral transportada para as complexidades éticas das carreiras, casamentos e mídias sociais contemporâneas.
            </p>

            {/* Presets Widget */}
            <div className="mb-6">
              <PassageSelector 
                onSelect={handleSelectPreset}
                selectedId={activePresetId}
              />
            </div>

            <hr className="border-stone-100 my-6" />

            {/* Manual Form Setup */}
            <form onSubmit={handleAnalyze} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-stone-600 uppercase tracking-wider mb-2 font-semibold">
                  1. Referência Bíblica (Passagem)
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Mateus 25:14-30 ou João 4:4-26"
                  className="w-full px-4 py-3 border border-stone-200 rounded-xl bg-stone-50 text-stone-800 placeholder-stone-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-sans text-sm"
                  value={passage}
                  onChange={(e) => {
                    setPassage(e.target.value);
                    if (activePresetId) setActivePresetId('');
                  }}
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-mono text-stone-600 uppercase tracking-wider font-semibold">
                    2. Texto Literário Base (Opcional)
                  </label>
                  {passage && (
                    <button
                      type="button"
                      onClick={handleClear}
                      className="text-[10px] text-stone-400 hover:text-amber-700 font-mono flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Limpar Campos
                    </button>
                  )}
                </div>
                <textarea
                  rows={4}
                  placeholder="Copie aqui os versículos textuais desejados se quiser uma exatidão específica de tradução comercial, caso contrário o Escriba fará a requisição integral da passagem automaticamente em português."
                  className="w-full px-4 py-3 border border-stone-200 rounded-xl bg-stone-50 text-stone-800 placeholder-stone-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-sans text-xs leading-relaxed"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                />
              </div>

              {/* Tuning Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-[10px] font-mono text-stone-600 uppercase tracking-wider mb-1.5 font-semibold">
                    Cenário das Crônicas
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50 text-stone-700 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-sans"
                    value={focusArea}
                    onChange={(e) => setFocusArea(e.target.value)}
                  >
                    <option value="Dilemas Profissionais e Ética no Cotidiano Moderno">💼 Trabalho e Mercado</option>
                    <option value="Família, Amizade e Organização Coletiva">🏡 Família e Comunidade</option>
                    <option value="Ambição, Dinheiro e Redes Sociais">📱 Redes Sociais e Consumo</option>
                    <option value="Saúde Mental, Luto e Resiliência Espiritual">🌿 Resiliência e Autocuidado</option>
                    <option value="Justiça Social e Ativismo Contemporâneo">✊ Engajamento e Cidadania</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-stone-600 uppercase tracking-wider mb-1.5 font-semibold">
                    Estilo do Texto
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50 text-stone-700 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-sans"
                    value={characterTone}
                    onChange={(e) => setCharacterTone(e.target.value)}
                  >
                    <option value="Acolhedor e Reflexivo">✨ Reflexivo & Calmo</option>
                    <option value="Contundente e Realista">🔥 Realista & Direto</option>
                    <option value="Lírico e Poético">🪶 Poético & Lírico</option>
                    <option value="Dramático e Provocador">⚡ Tenso & Psicológico</option>
                  </select>
                </div>
              </div>

              {/* Error Box */}
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-xs text-red-700 font-sans mt-3">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}

              {/* Submit Trigger */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 bg-stone-900 hover:bg-stone-800 text-amber-50 font-sans font-semibold py-3 px-4 rounded-xl disabled:bg-stone-300 disabled:text-stone-500 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
                    <span className="text-sm">Processando...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span className="text-sm">Analisar Passagem Bíblica</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Saved Tales Component Frame */}
          <SavedTales 
            savedList={savedList}
            onSelect={(item) => {
              setCurrentAnalysis(item);
              // Find matching preset reference to highlight
              const foundPreset = PRESET_PASSAGES.find(p => p.reference.toLowerCase() === item.reference.toLowerCase());
              if (foundPreset) {
                setActivePresetId(foundPreset.id);
                setPassage(foundPreset.reference);
                setCustomText(foundPreset.preview);
              } else {
                setActivePresetId('');
                setPassage(item.reference);
                setCustomText(item.passageText);
              }
              // Reset error
              setError(null);
            }}
            onDelete={handleDeleteSaved}
            activeId={currentAnalysis?.id}
          />
        </section>

        {/* Right Column: Dynamic Analysis Panels (Span 7) */}
        <section className="lg:col-span-7 space-y-6">
          
          {/* Active loader overlay inside results container */}
          {loading ? (
            <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center shadow-sm min-h-[500px] flex flex-col justify-center items-center">
              <Loader2 className="w-12 h-12 text-amber-700 animate-spin mb-6" />
              <h3 className="font-sans font-bold text-lg text-stone-800 mb-1">
                O Escriba está Trabalhando...
              </h3>
              <p className="text-xs text-stone-400 font-mono uppercase tracking-wider mb-8">
                Iniciando Ciclo Teológico-Narrativo
              </p>
              
              <div className="max-w-md bg-stone-50 border border-stone-100 rounded-xl p-4 text-stone-600">
                <span className="text-xs font-serif italic block mb-1 text-amber-900 transition-all duration-300">
                  {LOADING_STEPS[loadingStepIdx]}
                </span>
                <span className="text-[10px] text-stone-400 font-sans block">
                  Esta análise aprofundada utiliza IA generativa para decifrar dados históricos.
                </span>
              </div>
            </div>
          ) : currentAnalysis ? (
            <div className="space-y-6">
              
              {/* Floating Top Bar with Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F5] border border-stone-200 rounded-2xl px-5 py-3 shadow-sm">
                <div className="flex items-center gap-1.5">
                  <Quote className="w-4 h-4 text-amber-800" />
                  <span className="font-mono text-xs font-bold text-stone-800 uppercase tracking-widest">
                    Volume Ativo: {currentAnalysis.reference}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyStudy}
                    className="p-2 border border-stone-200 bg-white rounded-lg text-stone-500 hover:text-stone-800 hover:bg-stone-50 transition-colors flex items-center gap-1 text-xs font-sans"
                    title="Copiar estudo completo"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-green-600" />
                        <span className="text-green-600 font-semibold">Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Dossier</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleSaveToBookmarks}
                    className="p-2 border border-stone-200 bg-amber-50 text-amber-800 rounded-lg hover:bg-amber-100/85 transition-colors flex items-center gap-1 text-xs font-sans font-medium"
                    title="Salvar estudo na biblioteca local"
                  >
                    {savedSuccess ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5 text-amber-900" />
                        <span className="text-amber-900">Salvo!</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>Arquivar Estudo</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Main Scripture Text Showcase */}
              <div className="bg-amber-50/20 border-l-4 border-amber-500 p-5 rounded-r-2xl bg-white shadow-xs">
                <div className="flex items-center gap-2 mb-2">
                  <Quote className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="font-sans font-bold text-[10px] text-amber-800 uppercase tracking-wider">
                    O Texto Sagrado Lido Hoje
                  </span>
                </div>
                <p className="font-serif italic text-stone-700 text-sm md:text-base leading-relaxed">
                  "{currentAnalysis.passageText}"
                </p>
                <div className="font-mono text-[10px] text-stone-400 text-right mt-2 font-semibold">
                  — {currentAnalysis.reference}
                </div>
              </div>

              {/* Universal Principle Callout Card */}
              <div className="bg-amber-900 text-amber-50 border border-amber-950 rounded-2xl p-6 shadow-sm relative overflow-hidden">
                <div className="absolute right-4 top-4 opacity-10">
                  <Sparkles className="w-24 h-24 text-amber-100" />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span className="font-mono text-[9px] text-amber-300 uppercase tracking-widest font-bold">
                      A Ponte Teológica / Princípio Universal
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-lg md:text-xl leading-snug text-white">
                    {currentAnalysis.universalPrinciple}
                  </h3>
                </div>
              </div>

              {/* Tab Selector for Output Panels (Visual Rythym and responsiveness) */}
              <div className="border-b border-stone-200 flex justify-between items-center bg-white rounded-t-xl px-2">
                <div className="flex gap-1 py-2">
                  <button
                    onClick={() => setOutputTab('split')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-sans font-medium transition-all ${
                      outputTab === 'split' 
                        ? 'bg-stone-900 text-amber-50' 
                        : 'text-stone-500 hover:text-stone-800 hover:bg-stone-100'
                    }`}
                  >
                    Lado a Lado
                  </button>
                  <button
                    onClick={() => setOutputTab('history')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-sans font-medium transition-all ${
                      outputTab === 'history' 
                        ? 'bg-stone-900 text-amber-50' 
                        : 'text-stone-500 hover:text-stone-800 hover:bg-stone-100'
                    }`}
                  >
                    📜 Contexto Original
                  </button>
                  <button
                    onClick={() => setOutputTab('fiction')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-sans font-medium transition-all ${
                      outputTab === 'fiction' 
                        ? 'bg-stone-900 text-amber-50' 
                        : 'text-stone-500 hover:text-stone-800 hover:bg-stone-100'
                    }`}
                  >
                    🏙️ Conto Moderno
                  </button>
                </div>

                <div className="hidden sm:block text-[11px] text-stone-400 font-mono pr-2">
                  Use os menus para focar no seu formato preferido.
                </div>
              </div>

              {/* Dual Layout Panel Canvas */}
              <div className={`grid gap-6 ${outputTab === 'split' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
                
                {/* Panel 1: Original Historical Context */}
                {(outputTab === 'split' || outputTab === 'history') && (
                  <div className="bg-[#FCFAF6] border border-stone-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                    <div>
                      {/* Header */}
                      <div className="flex items-center justify-between border-b border-stone-150 pb-3 mb-4">
                        <div className="flex items-center gap-2">
                          <Scroll className="w-5 h-5 text-amber-800" />
                          <h3 className="font-serif font-extrabold text-stone-900 text-base md:text-lg">
                            O Contexto Original
                          </h3>
                        </div>
                        <button 
                          onClick={() => triggerReader('history')}
                          className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded"
                          title="Abrir no modo leitura"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Content */}
                      <div className="markdown-body text-xs text-stone-700 font-sans leading-relaxed selection:bg-amber-100">
                        <Markdown>{currentAnalysis.historicalContext}</Markdown>
                      </div>
                    </div>

                    <div className="mt-6 border-t border-stone-100 pt-3 flex justify-between items-center text-[10px] text-stone-400 font-mono">
                      <span>Teologia Histórica</span>
                      <button
                        onClick={() => triggerReader('history')}
                        className="text-amber-800 hover:text-amber-900 hover:underline font-semibold flex items-center gap-0.5"
                      >
                        Modo Foco <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Panel 2: Modern Tale Fiction */}
                {(outputTab === 'split' || outputTab === 'fiction') && (
                  <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                    <div>
                      {/* Header */}
                      <div className="flex items-center justify-between border-b border-stone-150 pb-3 mb-4">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-5 h-5 text-stone-700" />
                          <h3 className="font-serif font-extrabold text-[#292524] text-base md:text-lg">
                            Nos Dias de Hoje
                          </h3>
                        </div>
                        <button 
                          onClick={() => triggerReader('tale')}
                          className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded"
                          title="Abrir no modo leitura"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Info header tag */}
                      <div className="flex flex-wrap items-center justify-between text-[10px] text-stone-400 font-mono mb-4 bg-stone-50 border border-stone-100 px-3 py-1.5 rounded-lg">
                        <span>Foco: {currentAnalysis.focusArea || 'Dilema de Vida'}</span>
                        <span className="font-semibold text-stone-500">Tom: {currentAnalysis.characterTone || 'Reflexivo'}</span>
                      </div>

                      {/* Content */}
                      <div className="markdown-body text-stone-700 font-serif leading-relaxed text-sm antialiased selection:bg-amber-50">
                        <Markdown>{currentAnalysis.modernTale}</Markdown>
                      </div>
                    </div>

                    <div className="mt-6 border-t border-stone-100 pt-3 flex justify-between items-center text-[10px] text-stone-400 font-mono">
                      <span>Narrativa do Século XXI</span>
                      <button
                        onClick={() => triggerReader('tale')}
                        className="text-amber-800 hover:text-amber-900 hover:underline font-semibold flex items-center gap-0.5"
                      >
                        Modo Foco <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

              </div>

            </div>
          ) : (
            /* Empty State Prompt Canvas */
            <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center shadow-sm min-h-[500px] flex flex-col justify-center items-center">
              <Scroll className="w-16 h-16 text-stone-200 mb-4" />
              <h3 className="font-serif font-bold text-xl text-stone-700 mb-1">Dossier Teológico Vazio</h3>
              <p className="text-xs text-stone-400 font-mono uppercase tracking-wider mb-6">
                Aguardando Entrada de Passagem Bíblica
              </p>
              
              <div className="max-w-md text-stone-500 text-xs text-center font-sans space-y-3 leading-relaxed bg-stone-50 border border-stone-100 rounded-xl p-5">
                <p>
                  Para começar, escolha uma das <strong>Passagens Bíblicas Sugeridas</strong> no menu lateral esquerdo ou digite sua passagem customizada no campo de formulário.
                </p>
                <p className="text-[10px] text-stone-400 font-mono">
                  O Escriba Moderno irá calcular o contexto de herança jurídica, cunho social e geográfico antigo em paralelo com uma narrativa moderna profunda.
                </p>
              </div>
            </div>
          )}

        </section>

      </main>

      {/* Overlaid Distraction Free Parchment Overlay */}
      <DistractionFreeReader
        isOpen={readerOpen}
        onClose={() => setReaderOpen(false)}
        title={readerTitle}
        subtitle={readerSubtitle}
        markdownContent={readerContent}
      />

      {/* Premium Footer */}
      <footer className="border-t border-stone-200 bg-[#FAF8F5] py-6 px-4 text-center mt-12 font-mono text-[10px] text-stone-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <span>{new Date().getFullYear()} Escriba Moderno • Análise de Fontes Históricas</span>
          <span className="bg-stone-100 px-3 py-1 rounded-full text-stone-500">Desenvolvido com Teologia Acadêmica e Foco Literário Ficcional</span>
        </div>
      </footer>
    </div>
  );
}
