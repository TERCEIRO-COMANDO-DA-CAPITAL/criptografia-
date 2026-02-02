
import React, { useState, useEffect, useRef } from 'react';
import { Upload, Copy, ExternalLink, History, FileText, Code, Trash2, Zap, Terminal } from 'lucide-react';
import { uploadFile } from './services/uploadService';
import { analyzeFile } from './services/geminiService';
import { FileUploadResult } from './types';

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<FileUploadResult[]>([]);
  const [currentPreview, setCurrentPreview] = useState<string | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('rawdrop_history');
    if (saved) {
      setResults(JSON.parse(saved));
    }
  }, []);

  const saveToHistory = (result: FileUploadResult) => {
    const updated = [result, ...results].slice(0, 20);
    setResults(updated);
    localStorage.setItem('rawdrop_history', JSON.stringify(updated));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      
      // Generate simple text preview if it's a script/text file
      if (selected.type.startsWith('text/') || selected.name.match(/\.(lua|js|json|md|py|sh)$/)) {
        const reader = new FileReader();
        reader.onload = (e) => setCurrentPreview(e.target?.result as string);
        reader.readAsText(selected);
      } else {
        setCurrentPreview(null);
      }
      setAiAnalysis(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      const result = await uploadFile(file);
      
      // Get AI Analysis in parallel if it's text/code
      if (file.size < 1024 * 1024) { // Only analyze small-medium files
        analyzeFile(file).then(analysis => {
          setAiAnalysis(analysis);
          const updatedWithAi = { ...result, aiDescription: analysis };
          setResults(prev => prev.map(r => r.id === result.id ? updatedWithAi : r));
          localStorage.setItem('rawdrop_history', JSON.stringify([updatedWithAi, ...results.filter(r => r.id !== result.id)].slice(0, 20)));
        }).catch(console.error);
      }

      saveToHistory(result);
      setFile(null);
      setCurrentPreview(null);
      
      // Optional: Auto-copy raw link
      navigator.clipboard.writeText(result.rawUrl);
    } catch (error) {
      alert("Erro ao realizar upload. Tente novamente.");
    } finally {
      setUploading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Simple toast would go here
  };

  const clearHistory = () => {
    if (window.confirm("Limpar todo o histórico?")) {
      setResults([]);
      localStorage.removeItem('rawdrop_history');
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center max-w-6xl mx-auto">
      {/* Header */}
      <header className="w-full flex justify-between items-center mb-12">
        <div className="flex items-center gap-2">
          <div className="bg-cyan-500 p-2 rounded-lg">
            <Zap className="text-black w-6 h-6 fill-current" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">RawDrop</h1>
        </div>
        <div className="flex items-center gap-4 text-zinc-400 text-sm">
          <span className="hidden sm:inline">Endpoints Raw de Alta Performance</span>
          <button 
            onClick={clearHistory}
            className="p-2 hover:bg-zinc-800 rounded-full transition-colors"
            title="Limpar Histórico"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </header>

      <main className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Upload Section */}
        <div className="lg:col-span-5 space-y-6">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`
              relative group cursor-pointer border-2 border-dashed rounded-2xl p-8 transition-all
              flex flex-col items-center justify-center text-center
              ${file ? 'border-cyan-500/50 bg-cyan-500/5' : 'border-zinc-800 hover:border-zinc-600 bg-zinc-900/50 hover:bg-zinc-900'}
            `}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
            />
            <div className={`p-4 rounded-full mb-4 ${file ? 'bg-cyan-500/20 text-cyan-400' : 'bg-zinc-800 text-zinc-400'}`}>
              <Upload size={32} />
            </div>
            {file ? (
              <div className="space-y-1">
                <p className="font-medium text-white break-all">{file.name}</p>
                <p className="text-xs text-zinc-500">{(file.size / 1024).toFixed(2)} KB</p>
              </div>
            ) : (
              <div>
                <p className="font-medium text-zinc-300">Arraste seu arquivo aqui</p>
                <p className="text-sm text-zinc-500 mt-1">Scripts Lua, TXT, JSON, etc.</p>
              </div>
            )}
          </div>

          {file && (
            <button
              onClick={handleUpload}
              disabled={uploading}
              className={`
                w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all
                ${uploading ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' : 'bg-cyan-500 hover:bg-cyan-400 text-black active:scale-[0.98] shadow-lg shadow-cyan-500/20'}
              `}
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-zinc-500" />
                  Gerando Link Raw...
                </>
              ) : (
                <>
                  <Zap size={20} className="fill-current" />
                  GERAR ENDPOINT RAW
                </>
              )}
            </button>
          )}

          {/* AI Info / Preview Panel */}
          {(currentPreview || aiAnalysis) && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-zinc-800/50 p-3 border-b border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  <Terminal size={14} />
                  <span>Análise de Script</span>
                </div>
              </div>
              <div className="p-4 space-y-4 max-h-[400px] overflow-y-auto">
                {aiAnalysis && (
                  <div className="bg-cyan-500/10 border border-cyan-500/20 p-3 rounded-lg text-sm text-cyan-200 leading-relaxed italic">
                    {aiAnalysis}
                  </div>
                )}
                {currentPreview && (
                  <pre className="mono text-[11px] text-zinc-400 leading-relaxed overflow-x-auto whitespace-pre-wrap bg-black/40 p-3 rounded border border-zinc-800">
                    {currentPreview}
                  </pre>
                )}
              </div>
            </div>
          )}
        </div>

        {/* History Section */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2 text-zinc-400 font-medium mb-2 px-1">
            <History size={18} />
            <h2>Endpoints Recentes</h2>
          </div>
          
          <div className="space-y-3">
            {results.length === 0 ? (
              <div className="p-12 border border-zinc-900 bg-zinc-900/20 rounded-2xl flex flex-col items-center justify-center text-zinc-600 italic">
                Nenhum link gerado ainda.
              </div>
            ) : (
              results.map((res) => (
                <div key={res.id} className="group relative bg-zinc-900 border border-zinc-800 p-4 rounded-xl hover:border-zinc-700 transition-all shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${res.name.match(/\.(lua|js|py)$/) ? 'bg-yellow-500/10 text-yellow-500' : 'bg-zinc-800 text-zinc-400'}`}>
                        {res.name.match(/\.(lua|js|py)$/) ? <Code size={20} /> : <FileText size={20} />}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-zinc-200 truncate max-w-[200px] md:max-w-md">{res.name}</h3>
                        <p className="text-[10px] text-zinc-500 mono mt-1 flex items-center gap-2">
                          {new Date(res.timestamp).toLocaleTimeString()} • {(res.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => copyToClipboard(res.rawUrl)}
                        className="p-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-colors group/btn relative"
                      >
                        <Copy size={16} />
                        <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black text-[10px] px-2 py-1 rounded opacity-0 group-hover/btn:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-zinc-800">
                          Copiar Raw Link
                        </span>
                      </button>
                      <a 
                        href={res.rawUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="p-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-colors"
                      >
                        <ExternalLink size={16} />
                      </a>
                    </div>
                  </div>
                  {res.aiDescription && (
                    <div className="mt-3 text-[11px] text-zinc-500 border-t border-zinc-800 pt-2 flex gap-2 italic">
                      <span className="text-cyan-500 shrink-0 font-bold not-italic">AI:</span>
                      <span className="line-clamp-2">{res.aiDescription}</span>
                    </div>
                  )}
                  <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex items-center gap-2 bg-black/50 p-2 rounded text-[10px] text-zinc-500 mono truncate">
                      <span className="text-cyan-600 font-bold shrink-0 uppercase tracking-tighter text-[8px]">Direct Raw</span>
                      {res.rawUrl}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      <footer className="mt-auto py-12 text-zinc-600 text-[11px] uppercase tracking-[0.2em]">
        RawDrop &bull; Gerador de Link Direto Sem Espera
      </footer>
    </div>
  );
};

export default App;
