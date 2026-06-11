import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export default async function handler(req: any, res: any) {
  // Apenas aceita requisições POST
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  try {
    const { passage, customText, focusArea, characterTone } = req.body;

    if (!passage || passage.trim() === '') {
      return res.status(400).json({ error: "Por favor, selecione ou digite uma passagem bíblica para análise." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "A chave de API do Gemini não está configurada na Vercel (GEMINI_API_KEY). Por favor, configure-a no dashboard da Vercel."
      });
    }

    const systemInstruction = 
      "Você é o Escriba Moderno, um prestigiado Especialista em Teologia Histórica de nível acadêmico e um Escritor Criativo Contemporâneo de grande sensibilidade humana. " +
      "Seu papel é analisar a passagem bíblica fornecida, decifrando seus mistérios históricos e socioculturais do período original, definir seu ensinamento imutável " +
      "e criar uma obra literária de ficção moderna ambientada nos dias de hoje que expresse perfeitamente essa mesma lição moral, utilizando as tensões e dilemas do século XXI.";

    const prompt = 
      `Por favor, analise a passagem bíblica: "${passage}". \n` +
      `${customText ? `Texto complementar copiado ou versículo correspondente:\n"""\n${customText}\n"""\n` : ''}` +
      `Foco temático para a história contemporânea: ${focusArea || 'Dilemas Profissionais e Ética no Cotidiano Moderno'}\n` +
      `Tom literário desejado: ${characterTone || 'Acolhedor e Reflexivo'}\n\n` +
      `Instruções detalhadas:\n` +
      `1. No campo "historicalContext", apresente uma análise científica, rica em termos culturais, termos originais se aplicável, costumes civis, leis vigentes, geografia ou pressupostos sociais dos tempos bíblicos. Evite clichês e sermões religiosos heréticos; seja um historiador técnico e didático. Escreva em formato Markdown elegante.\n` +
      `2. No campo "universalPrinciple", sintetize o ensinamento eterno prático em uma frase curta de impacto moral (ponte entre o passado e o presente).\n` +
      `3. No campo "modernTale", produza um conto contemporâneo fascinante ambientado rigorosamente nos dias de hoje (século XXI, por exemplo, trabalhadores autônomos, escritórios inteligentes, teletrabalho, redes virtuais, pressões financeiras, ética pessoal). NENHUM de seus personagens deve herdar nomes bíblicos de forma óbvia nem referenciar elementos e milagres divinos fantasiosos diretamente. Transmita o ponto central da passagem através do realismo cotidiano moderno. Utilize excelente desenvolvimento de personagem e parágrafos fluidos formatados em Markdown.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reference: {
              type: Type.STRING,
              description: "A referência exata da passagem bíblica analisada."
            },
            passageText: {
              type: Type.STRING,
              description: "O texto integral ou resumido em português da passagem bíblica analisada."
            },
            historicalContext: {
              type: Type.STRING,
              description: "Análise histórica e sociocultural detalhada em formato Markdown rico."
            },
            universalPrinciple: {
              type: Type.STRING,
              description: "Frase de impacto que resume a essência teológica e moral da verdade intemporal."
            },
            modernTale: {
              type: Type.STRING,
              description: "O conto contemporâneo fictício, emocionante e ambientado estritamente nos dias atuais em formato Markdown rico."
            }
          },
          required: ["reference", "passageText", "historicalContext", "universalPrinciple", "modernTale"]
        }
      }
    });

    const outputText = response.text;
    if (!outputText) {
      throw new Error("O modelo não retornou uma resposta válida.");
    }

    const data = JSON.parse(outputText.trim());
    return res.status(200).json(data);

  } catch (error: any) {
    console.error("Erro na rota de análise serverless:", error);
    return res.status(500).json({
      error: "Ocorreu um erro ao processar sua passagem bíblica.",
      details: error.message || error
    });
  }
}
