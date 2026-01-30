
import React, { useState, useEffect, useRef } from 'react';
import { Message, TriageData, TriageResult } from '../types';
import { qualifyLead } from '../services/geminiService';

const WHATSAPP_NUMBER = "5582993220227"; 

export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Olá! 👋 Bem-vindo ao atendimento digital do Felipe Lopes Advocacia.\n\nSou o assistente virtual responsável por organizar seu caso para que nossos advogados possam analisá-lo com o máximo de atenção.\n\nPara começarmos, qual é o seu nome completo, por favor?',
      timestamp: new Date()
    }
  ]);
  const [step, setStep] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [triageData, setTriageData] = useState<TriageData>({
    nome: '',
    statusTrabalho: '',
    subordinacao: '',
    habitualidade: '',
    pessoalidade: '',
    formalizacao: '',
    pagamento: '',
    localizacao: '',
    funcao: '',
    tempo: ''
  });
  const [result, setResult] = useState<TriageResult | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const addMessage = (role: 'user' | 'assistant', content: string) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role,
      content,
      timestamp: new Date()
    }]);
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isTyping) return;

    const userMsg = inputValue;
    setInputValue('');
    addMessage('user', userMsg);
    
    setIsTyping(true);
    const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

    try {
      await delay(800);
      let nextMsg = "";

      switch(step) {
        case 0: // Nome
          const nomeCurto = userMsg.split(' ')[0];
          setTriageData(prev => ({ ...prev, nome: userMsg }));
          nextMsg = `Obrigado, ${nomeCurto}. Para entender melhor como podemos ajudar, me conte brevemente:\n\nVocê ainda está trabalhando na empresa ou já saiu (foi demitido ou pediu demissão)?`;
          setStep(1);
          break;
        case 1: // Status Trabalho
          setTriageData(prev => ({ ...prev, statusTrabalho: userMsg }));
          nextMsg = "Certo. Para que o Dr. Felipe possa avaliar seu caso, preciso entender como era sua rotina de trabalho. Vamos lá?\n\nVocê tinha horário fixo para entrar e sair? Havia alguém que controlava seu trabalho ou te dava ordens diretas?";
          setStep(2);
          break;
        case 2: // Subordinação
          setTriageData(prev => ({ ...prev, subordinacao: userMsg }));
          nextMsg = "Quantos dias por semana você trabalhava? Era algo fixo ou eles te chamavam só de vez em quando?";
          setStep(3);
          break;
        case 3: // Habitualidade
          setTriageData(prev => ({ ...prev, habitualidade: userMsg }));
          nextMsg = "Se você não pudesse ir (por doença, por exemplo), você podia mandar outra pessoa no seu lugar, ou tinha que ser você mesmo?";
          setStep(4);
          break;
        case 4: // Pessoalidade
          setTriageData(prev => ({ ...prev, pessoalidade: userMsg }));
          nextMsg = "Você chegou a assinar carteira de trabalho ou algum contrato de prestação de serviços (PJ/MEI)?";
          setStep(5);
          break;
        case 5: // Formalização
          setTriageData(prev => ({ ...prev, formalizacao: userMsg }));
          nextMsg = "Como era feito o pagamento? Era um valor fixo mensal/semanal ou você recebia por tarefa feita?";
          setStep(6);
          break;
        case 6: // Pagamento
          setTriageData(prev => ({ ...prev, pagamento: userMsg }));
          nextMsg = "Entendido perfeitamente. Só preciso de mais algumas informações básicas para o cadastro:\n\nQual sua Cidade e Estado?";
          setStep(7);
          break;
        case 7: // Localização
          setTriageData(prev => ({ ...prev, localizacao: userMsg }));
          nextMsg = "Qual foi a função exata que você exerceu?";
          setStep(8);
          break;
        case 8: // Função
          setTriageData(prev => ({ ...prev, funcao: userMsg }));
          nextMsg = "Quanto tempo você trabalhou lá (data de início e fim aproximada)?";
          setStep(9);
          break;
        case 9: // Duração / Finalização
          const updatedData = { ...triageData, tempo: userMsg };
          setTriageData(updatedData);
          
          // qualifyLead agora é ultra-resiliente e não joga erros
          const qualification = await qualifyLead(updatedData);
          setResult(qualification);
          
          addMessage('assistant', `Obrigado pelas informações! ✅\nCom base no que você me disse, seu caso precisa de uma análise cuidadosa do Dr. Felipe.`);
          setStep(10);
          break;
      }

      if (nextMsg) addMessage('assistant', nextMsg);
    } catch (err) {
      console.error("Erro no fluxo do chat:", err);
      addMessage('assistant', "Tivemos uma pequena instabilidade, mas não se preocupe. O Dr. Felipe já foi notificado sobre o seu interesse e pode te atender no WhatsApp abaixo.");
      setStep(10); // Força o fim para mostrar o botão de WhatsApp mesmo com erro
      setResult({
        status: 'QUENTE',
        justificativa: "Sua triagem foi concluída. Clique no botão abaixo para falar diretamente com o advogado.",
        recomendacao: `Nome: ${triageData.nome}\nStatus: Necessita revisão manual`
      });
    } finally {
      setIsTyping(false);
    }
  };

  const renderFinalResult = () => {
    if (!result) return null;

    const waText = `Olá, vim pelo chat virtual da Felipe Lopes Advocacia. Gostaria de prosseguir com meu atendimento.\n\n--- RESUMO DO CASO ---\n${result.recomendacao}`;

    return (
      <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <div className="bg-slate-900/60 border border-[#C19C56]/40 p-6 rounded-3xl shadow-2xl backdrop-blur-md">
          <p className="text-slate-200 text-sm mb-6 leading-relaxed">
            {result.justificativa}
          </p>

          <div className="bg-slate-800/50 p-4 rounded-2xl mb-6 border border-white/5">
            <p className="text-[#C19C56] font-bold text-xs uppercase tracking-widest mb-3">
              JÁ PREPAREI SEU RESUMO. CLIQUE NO LINK ABAIXO:
            </p>
            <a 
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 w-full bg-[#C19C56] hover:bg-[#a88949] text-white py-4 rounded-xl font-bold transition-all shadow-lg shadow-[#C19C56]/20 active:scale-95"
            >
              <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766 0-3.187-2.575-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.512-2.96-2.626-.087-.114-.694-.924-.694-1.762 0-.837.44-1.245.596-1.419.157-.174.341-.217.455-.217h.325c.105 0 .245-.039.384.283.144.331.494 1.205.536 1.292.043.087.072.188.014.302-.058.114-.087.188-.174.288l-.261.302c-.087.1-.18.209-.077.387.103.178.458.753.983 1.221.677.602 1.248.789 1.428.877.18.088.285.074.39-.05.105-.124.446-.517.565-.694.119-.177.239-.148.405-.087.166.061 1.053.497 1.236.589.183.092.305.138.35.215.045.077.045.446-.099.851z"/></svg>
              🔗 CLIQUE AQUI PARA FALAR NO WHATSAPP
            </a>
          </div>

          <div className="relative pt-4 border-t border-white/10">
            <div className="text-slate-500 text-[10px] font-bold tracking-widest uppercase mb-3">
              --- (Cópia interna do Resumo) ---
            </div>
            <pre className="bg-slate-950/80 p-5 rounded-2xl text-slate-400 text-[11px] font-mono overflow-x-auto border border-white/5 leading-relaxed shadow-inner">
              {result.recomendacao}
            </pre>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-[740px] w-full bg-[#0f172a] rounded-[3rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)] overflow-hidden border-2 border-[#C19C56]/50 relative">
      <div className="bg-[#111827] p-8 text-white relative overflow-hidden border-b border-[#C19C56]/20">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#C19C56] opacity-10 rounded-full blur-[70px] -mr-24 -mt-24"></div>
        <div className="flex items-center gap-5 relative z-10">
          <div className="w-16 h-16 bg-[#C19C56] rounded-3xl flex items-center justify-center rotate-6 shadow-2xl border border-white/20">
             <svg className="w-9 h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"></path></svg>
          </div>
          <div>
            <h2 className="font-bold text-2xl leading-tight tracking-tight">Felipe Lopes</h2>
            <p className="text-[#C19C56] text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mt-1">Advocacia Especializada</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 space-y-8 chat-scrollbar bg-[#0f172a] scroll-smooth">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-500`}>
            <div className={`max-w-[85%] p-5 rounded-3xl text-sm leading-relaxed shadow-lg ${
              m.role === 'user' 
                ? 'bg-[#C19C56] text-white rounded-tr-none shadow-[#C19C56]/20' 
                : 'bg-slate-800/80 text-slate-200 rounded-tl-none border border-white/5 backdrop-blur-sm'
            }`}>
              <p className="whitespace-pre-wrap">{m.content}</p>
              <div className={`mt-2 text-[9px] opacity-40 font-bold tracking-tighter ${m.role === 'user' ? 'text-right' : 'text-left'}`}>
                {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-slate-800/50 border border-white/5 p-5 rounded-2xl flex gap-2 shadow-sm backdrop-blur-sm">
              <div className="w-2 h-2 bg-[#C19C56]/30 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
              <div className="w-2 h-2 bg-[#C19C56]/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-[#C19C56] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        )}

        {step === 10 && renderFinalResult()}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-8 bg-[#111827] border-t border-[#C19C56]/20 shadow-[0_-15px_40px_rgba(0,0,0,0.4)]">
        {step < 10 ? (
          <div className="relative group">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={isTyping}
              placeholder={step === 0 ? "Ex: João dos Santos" : "Sua resposta..."}
              className="w-full bg-slate-900 border-2 border-transparent focus:border-[#C19C56]/50 rounded-2xl pl-6 pr-16 py-5 text-sm text-white focus:bg-slate-950 outline-none transition-all placeholder:text-slate-700 font-medium disabled:opacity-50"
            />
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || isTyping}
              className="absolute right-3 top-3 bg-[#C19C56] text-white p-3.5 rounded-xl hover:bg-[#a88949] disabled:opacity-30 transition-all active:scale-90 shadow-xl shadow-[#C19C56]/20"
            >
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7"></path></svg>
            </button>
          </div>
        ) : (
          <div className="text-center py-2">
            <button 
              onClick={() => window.location.reload()} 
              className="text-[#C19C56] text-[11px] font-black uppercase tracking-[0.3em] hover:text-white transition-colors duration-300"
            >
              Reiniciar Atendimento
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
