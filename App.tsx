
import React from 'react';
import { ChatInterface } from './components/ChatInterface';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#111827] flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* Decorative backgrounds */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#C19C56] rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-slate-700 rounded-full blur-[120px]"></div>
      </div>

      <div className="relative z-10 w-full max-w-6xl flex flex-col md:flex-row items-center gap-12">
        {/* Hero Section */}
        <div className="flex-1 text-white text-center md:text-left">
          <div className="inline-flex items-center gap-2 bg-[#C19C56]/10 border border-[#C19C56]/20 px-4 py-2 rounded-full mb-6">
            <span className="w-2 h-2 bg-[#C19C56] rounded-full animate-pulse"></span>
            <span className="text-[#C19C56] text-sm font-medium tracking-wide">Felipe Lopes Advocacia</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Excelência jurídica <br />
            <span className="text-[#C19C56]">ao alcance de um clique.</span>
          </h1>
          <p className="text-slate-400 text-lg mb-8 max-w-xl">
            Inicie sua triagem agora com nossa inteligência artificial personalizada. 
            Analisamos seu caso em segundos para direcioná-lo ao especialista correto.
          </p>
          
          <div className="grid grid-cols-2 gap-6 max-w-md mx-auto md:mx-0">
            <div className="p-4 bg-slate-800/30 rounded-2xl border border-white/5">
              <h3 className="text-[#C19C56] font-bold text-2xl mb-1">Agilidade</h3>
              <p className="text-slate-500 text-sm">Resumo técnico imediato para o advogado</p>
            </div>
            <div className="p-4 bg-slate-800/30 rounded-2xl border border-white/5">
              <h3 className="text-[#C19C56] font-bold text-2xl mb-1">Precisão</h3>
              <p className="text-slate-500 text-sm">Qualificação inteligente de leads</p>
            </div>
          </div>
        </div>

        {/* Chat Component */}
        <div className="w-full md:w-auto flex justify-center max-w-lg">
          <ChatInterface />
        </div>
      </div>

      {/* Footer Info */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-slate-500 text-[10px] font-bold tracking-widest uppercase opacity-30 whitespace-nowrap">
        © Felipe Lopes Advocacia | Tecnologia de Triagem Jurídica
      </div>
    </div>
  );
};

export default App;
