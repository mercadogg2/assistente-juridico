
export type LeadStatus = 'QUENTE' | 'MORNO' | 'FRIO' | 'PENDENTE';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface TriageData {
  nome: string;
  statusTrabalho: string; // Ainda na empresa ou saiu?
  subordinacao: string; // Horário/Ordens
  habitualidade: string; // Dias na semana
  pessoalidade: string; // Pode mandar outro?
  formalizacao: string; // Carteira/Contrato
  pagamento: string; // Valor fixo/Tarefa
  localizacao: string; // Cidade/Estado
  funcao: string; // Função exata
  tempo: string; // Duração total
}

export interface TriageResult {
  status: 'QUENTE' | 'FRIO';
  justificativa: string;
  recomendacao: string;
}
