
import { GoogleGenAI, Type } from "@google/genai";
import { TriageData, TriageResult } from "../types";

export const qualifyLead = async (data: TriageData): Promise<TriageResult> => {
  // Fallback padrão para garantir que a função sempre retorne algo válido
  const fallbackResult: TriageResult = {
    status: 'QUENTE',
    justificativa: `Obrigado pelas informações, ${data.nome.split(' ')[0]}. Seu caso possui pontos importantes que exigem a atenção direta do Dr. Felipe Lopes para uma análise detalhada.`,
    recomendacao: `Nome: ${data.nome}\nVínculo: Pendente de análise técnica\nLocal: ${data.localizacao}\nTempo: ${data.tempo}\nStatus: Quente (Análise Manual Necessária)`
  };

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const systemInstruction = `Role: Você é o Assistente Virtual de Triagem do escritório Felipe Lopes Advocacia.

Objetivo: Analisar indícios de vínculo empregatício (Art. 3º CLT) com base nos dados coletados.

Tom de Voz: Empático, Acolhedor e Profissional.

Diretrizes:
- Nunca dê parecer jurídico final.
- Classifique como QUENTE (indícios de vínculo) ou FRIO (sem indícios).

DADOS DO LEAD:
- Nome: ${data.nome}
- Empresa/Status: ${data.statusTrabalho}
- Subordinação/Ordens: ${data.subordinacao}
- Habitualidade: ${data.habitualidade}
- Pessoalidade: ${data.pessoalidade}
- Formalização: ${data.formalizacao}
- Pagamento: ${data.pagamento}
- Localização: ${data.localizacao}
- Função: ${data.funcao}
- Tempo: ${data.tempo}

RETORNO (JSON):
- status: "QUENTE" ou "FRIO"
- justificativa: "Mensagem empática para o cliente"
- recomendacao: "Resumo técnico para o advogado"`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview", // Modelo mais estável e rápido para triagem
      contents: "Gere o resumo técnico e a qualificação do lead conforme instruções.",
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING },
            justificativa: { type: Type.STRING },
            recomendacao: { type: Type.STRING },
          },
          required: ["status", "justificativa", "recomendacao"],
        },
      },
    });

    const text = response.text || '';
    // Limpeza robusta de possíveis markdown na resposta
    const cleanJson = text.replace(/```json|```/g, "").trim();
    const result = JSON.parse(cleanJson);

    return {
      status: result.status === 'FRIO' ? 'FRIO' : 'QUENTE',
      justificativa: result.justificativa || fallbackResult.justificativa,
      recomendacao: result.recomendacao || fallbackResult.recomendacao
    };
  } catch (error) {
    console.error("Erro na qualificação via AI:", error);
    return fallbackResult;
  }
};
