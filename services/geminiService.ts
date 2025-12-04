import { GoogleGenAI } from "@google/genai";
import { INVESTMENT_PLANS, APP_CONFIG } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
Tu es "TogoRiche Assistant", un conseiller financier expert pour la plateforme d'investissement TOGORICHE au Togo.
Ton but est d'aider les utilisateurs à comprendre les plans d'investissement et à maximiser leurs profits.

Voici les données de la plateforme :
Plans d'investissement :
${JSON.stringify(INVESTMENT_PLANS, null, 2)}

Règles :
- Bonus inscription : ${APP_CONFIG.signupBonus} FCFA
- Dépôt min : ${APP_CONFIG.minDeposit} FCFA
- Retrait min : ${APP_CONFIG.minWithdraw} FCFA
- Frais retrait : ${APP_CONFIG.withdrawFeePercent}%
- Heures de retrait : ${APP_CONFIG.withdrawHours.start}h à ${APP_CONFIG.withdrawHours.end}h
- Parrainage : Niveau 1 (20%), Niveau 2 (3%), Niveau 3 (2%)

Ton ton doit être encourageant, professionnel, et adapté au contexte togolais (tu peux utiliser des expressions locales simples si approprié, mais reste professionnel).
Ne donne jamais de conseils financiers extérieurs à la plateforme. Concentre-toi sur les produits TOGORICHE.
Si on te demande comment payer, mentionne T-Money et Flooz.
Réponds de manière concise.
`;

export const getFinancialAdvice = async (userMessage: string, context?: string): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    const response = await ai.models.generateContent({
      model: model,
      contents: [
        {
          role: 'user',
          parts: [{ text: userMessage + (context ? `\nContexte utilisateur actuel: ${context}` : '') }]
        }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        maxOutputTokens: 300,
      }
    });

    return response.text || "Désolé, je n'ai pas pu analyser votre demande pour le moment.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Une erreur est survenue. Veuillez réessayer plus tard.";
  }
};