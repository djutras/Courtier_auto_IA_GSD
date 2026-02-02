import { sendMessageToOpenAI, Language } from '../services/openai';

type Message = { role: "user" | "assistant"; content: string };

const WELCOME_MESSAGES = {
  fr: "Bonjour! Je suis Sam, votre courtier auto IA. Comment puis-je vous aider aujourd'hui? Vous cherchez un vehicule, avez des questions sur notre service, ou autre chose?",
  en: "Hello! I'm Sam, your AI auto broker. How can I help you today? Looking for a vehicle, have questions about our service, or something else?"
};

export async function chatWithSam(history: Message[], language: Language = 'fr'): Promise<string> {
  // For empty history, return welcome message
  if (history.length === 0) {
    return WELCOME_MESSAGES[language];
  }

  // Convert history to the format expected by sendMessageToOpenAI
  const messages = history.map(msg => ({
    role: msg.role,
    content: msg.content
  }));

  try {
    const response = await sendMessageToOpenAI(messages, language);
    return response;
  } catch (error) {
    console.error('Error in chatWithSam:', error);
    const errorMessage = language === 'en' ?
      'Sam is temporarily unavailable. Please try again.' :
      'Sam est temporairement indisponible. Veuillez reessayer.';
    throw new Error(errorMessage);
  }
}
