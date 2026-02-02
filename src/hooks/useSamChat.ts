import { useState, useCallback } from "react";
import { samHandler } from "../api/sam";
import { Language } from "../services/openai";
import { sendEmail } from "../services/sendgrid";
import { saveChatConversation } from "../services/supabase";

type Msg = { role: "user" | "assistant"; content: string };

export interface EscalationInfo {
  needed: boolean;
  reason?: string;
}

export interface CallbackRequest {
  name?: string;
  phone?: string;
  time?: string;
  subject?: string;
}

export interface ContactCollected {
  name?: string;
  city?: string;
  email?: string;
  phone?: string;
  vehicle1?: string;
  vehicle2?: string;
  budget?: string;
  urgency?: string;
  privacy?: string;
}

// Function to send email when contact is collected from chat
async function sendContactEmail(contact: ContactCollected, conversationHistory: Msg[]) {
  try {
    const requestRef = `CHAT-${Date.now().toString(36).toUpperCase()}`;

    // Build conversation summary
    const conversationSummary = conversationHistory
      .map(msg => `${msg.role === 'user' ? 'Client' : 'Sam'}: ${msg.content}`)
      .join('\n\n');

    const subject = `Nouvelle demande Chat: ${contact.vehicle1 || 'Véhicule'} - ${contact.name || contact.email}`;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #3b82f6, #6366f1, #8b5cf6); color: white; padding: 20px; border-radius: 10px 10px 0 0; text-align: center; }
    .content { background: #f8fafc; padding: 20px; border: 1px solid #e2e8f0; }
    .field { margin-bottom: 15px; padding: 10px; background: white; border-radius: 5px; border-left: 4px solid #6366f1; }
    .label { font-weight: bold; color: #4f46e5; font-size: 12px; text-transform: uppercase; }
    .value { font-size: 16px; margin-top: 5px; }
    .footer { background: #1e293b; color: #94a3b8; padding: 15px; text-align: center; border-radius: 0 0 10px 10px; font-size: 12px; }
    .ref { background: #fef3c7; padding: 10px; border-radius: 5px; text-align: center; margin-bottom: 20px; }
    .conversation { background: #f1f5f9; padding: 15px; border-radius: 5px; margin-top: 20px; white-space: pre-wrap; font-size: 14px; max-height: 400px; overflow-y: auto; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="margin: 0;">💬 Nouvelle Demande via Chat</h1>
      <p style="margin: 10px 0 0 0; opacity: 0.9;">Sam Courtier Auto IA</p>
    </div>
    <div class="content">
      <div class="ref">
        <strong>Référence:</strong> ${requestRef}<br>
        <small>${new Date().toLocaleString('fr-CA')}</small>
      </div>

      <h2 style="color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">👤 Contact</h2>

      <div class="field">
        <div class="label">Nom</div>
        <div class="value">${contact.name || 'Non fourni'}</div>
      </div>

      <div class="field">
        <div class="label">Ville</div>
        <div class="value">${contact.city || 'Non fourni'}</div>
      </div>

      <div class="field">
        <div class="label">Courriel</div>
        <div class="value">${contact.email || 'Non fourni'}</div>
      </div>

      <div class="field">
        <div class="label">Téléphone</div>
        <div class="value">${contact.phone || 'Non fourni'}</div>
      </div>

      <h2 style="color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-top: 30px;">🚙 Véhicules Recherchés</h2>

      <div class="field">
        <div class="label">Premier choix</div>
        <div class="value">${contact.vehicle1 || 'Non spécifié'}</div>
      </div>

      <div class="field">
        <div class="label">Deuxième choix</div>
        <div class="value">${contact.vehicle2 || 'Non spécifié'}</div>
      </div>

      <h2 style="color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-top: 30px;">⚙️ Préférences</h2>

      <div class="field">
        <div class="label">Budget / Financement</div>
        <div class="value">${contact.budget || 'Non spécifié'}</div>
      </div>

      <div class="field">
        <div class="label">Urgence</div>
        <div class="value">${contact.urgency || 'Non spécifié'}</div>
      </div>

      <div class="field">
        <div class="label">Confidentialité</div>
        <div class="value">${contact.privacy === 'A' ? 'Option A: Partager avec concessionnaires gagnants' : contact.privacy === 'B' ? 'Option B: Anonymat complet (Sam relaie tout)' : contact.privacy || 'Non spécifié'}</div>
      </div>

      <h2 style="color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-top: 30px;">💬 Conversation Complète</h2>
      <div class="conversation">${conversationSummary}</div>
    </div>
    <div class="footer">
      Sam Courtier Auto IA - Assistant d'achat automobile<br>
      © ${new Date().getFullYear()} autobyemail.com
    </div>
  </div>
</body>
</html>
    `.trim();

    await sendEmail({ subject, html });
    console.log('Contact email sent successfully for:', contact.email);
  } catch (error) {
    console.error('Failed to send contact email:', error);
  }
}

export function useSamChat() {
  const [history, setHistory] = useState<Msg[]>([]);
  const [language, setLanguage] = useState<Language>('fr');
  const [escalation, setEscalation] = useState<EscalationInfo>({ needed: false });
  const [callbackRequest, setCallbackRequest] = useState<CallbackRequest | null>(null);
  const [contactCollected, setContactCollected] = useState<ContactCollected | null>(null);
  // Generate unique conversation ID once per chat session
  const [conversationId, setConversationId] = useState(() => `chat_${Date.now().toString(36).toUpperCase()}`);

  const restart = useCallback(() => {
    setHistory([]);
    setEscalation({ needed: false });
    setCallbackRequest(null);
    setContactCollected(null);
    // Generate new conversation ID for new session
    setConversationId(`chat_${Date.now().toString(36).toUpperCase()}`);
  }, []);

  const switchLanguage = useCallback((newLanguage: Language) => {
    setLanguage(newLanguage);
    setHistory([]);
    setEscalation({ needed: false });
    setCallbackRequest(null);
    setContactCollected(null);
  }, []);

  // Parse special tags from AI response
  const parseSpecialTags = useCallback((response: string, conversationHistory: Msg[], currentLanguage: Language, sessionConversationId: string): string => {
    let cleanedResponse = response;

    // Check for escalation tag
    const escalationMatch = response.match(/\[ESCALATION_NEEDED:\s*\{([^}]+)\}\]/);
    if (escalationMatch) {
      const reasonMatch = escalationMatch[1].match(/raison:\s*["']?([^"',}]+)["']?/i) ||
                          escalationMatch[1].match(/reason:\s*["']?([^"',}]+)["']?/i);
      setEscalation({
        needed: true,
        reason: reasonMatch ? reasonMatch[1].trim() : escalationMatch[1].trim()
      });
      cleanedResponse = cleanedResponse.replace(escalationMatch[0], '').trim();
    }

    // Check for callback request tag
    const callbackMatch = response.match(/\[CALLBACK_REQUEST:\s*\{([^}]+)\}\]/);
    if (callbackMatch) {
      const info = callbackMatch[1];
      const callback: CallbackRequest = {};

      // Parse name
      const nameMatch = info.match(/(?:nom|name):\s*["']?([^"',}]+)["']?/i);
      if (nameMatch) callback.name = nameMatch[1].trim();

      // Parse phone
      const phoneMatch = info.match(/(?:telephone|phone):\s*["']?([^"',}]+)["']?/i);
      if (phoneMatch) callback.phone = phoneMatch[1].trim();

      // Parse time
      const timeMatch = info.match(/(?:moment|time):\s*["']?([^"',}]+)["']?/i);
      if (timeMatch) callback.time = timeMatch[1].trim();

      // Parse subject
      const subjectMatch = info.match(/(?:sujet|subject):\s*["']?([^"',}]+)["']?/i);
      if (subjectMatch) callback.subject = subjectMatch[1].trim();

      if (Object.keys(callback).length > 0) {
        setCallbackRequest(callback);
      }
      cleanedResponse = cleanedResponse.replace(callbackMatch[0], '').trim();
    }

    // Check for contact collected tag
    const contactMatch = response.match(/\[CONTACT_COLLECTED:\s*\{([^}]+)\}\]/);
    if (contactMatch) {
      const info = contactMatch[1];
      const contact: ContactCollected = {};

      // Parse name
      const nameMatch = info.match(/(?:nom|name):\s*["']?([^"',}]+)["']?/i);
      if (nameMatch) contact.name = nameMatch[1].trim();

      // Parse city
      const cityMatch = info.match(/(?:ville|city):\s*["']?([^"',}]+)["']?/i);
      if (cityMatch) contact.city = cityMatch[1].trim();

      // Parse email
      const emailMatch = info.match(/email:\s*["']?([^"',}]+)["']?/i);
      if (emailMatch) contact.email = emailMatch[1].trim();

      // Parse phone
      const phoneMatch = info.match(/phone:\s*["']?([^"',}]+)["']?/i);
      if (phoneMatch) contact.phone = phoneMatch[1].trim();

      // Parse vehicle 1
      const vehicle1Match = info.match(/(?:vehicule1|vehicle1):\s*["']?([^"',}]+)["']?/i);
      if (vehicle1Match) contact.vehicle1 = vehicle1Match[1].trim();

      // Parse vehicle 2
      const vehicle2Match = info.match(/(?:vehicule2|vehicle2):\s*["']?([^"',}]+)["']?/i);
      if (vehicle2Match) contact.vehicle2 = vehicle2Match[1].trim();

      // Parse budget
      const budgetMatch = info.match(/budget:\s*["']?([^"',}]+)["']?/i);
      if (budgetMatch) contact.budget = budgetMatch[1].trim();

      // Parse urgency
      const urgencyMatch = info.match(/(?:urgence|urgency):\s*["']?([^"',}]+)["']?/i);
      if (urgencyMatch) contact.urgency = urgencyMatch[1].trim();

      // Parse privacy option
      const privacyMatch = info.match(/(?:confidentialite|privacy):\s*["']?([^"',}]+)["']?/i);
      if (privacyMatch) contact.privacy = privacyMatch[1].trim();

      if (Object.keys(contact).length > 0) {
        setContactCollected(contact);
        // Send email notification when contact is collected
        sendContactEmail(contact, conversationHistory);

        // Update conversation in Supabase with completed status and dealer info
        const lastUserMsg = conversationHistory.filter(m => m.role === 'user').pop();
        const lastAssistantMsg = conversationHistory.filter(m => m.role === 'assistant').pop();

        saveChatConversation({
          conversationId: sessionConversationId,
          userMessage: lastUserMsg?.content || '',
          assistantResponse: lastAssistantMsg?.content || '',
          fullHistory: conversationHistory,
          language: currentLanguage,
          email: contact.email || '',
          dealerEmailSubject: `Demande: ${contact.vehicle1 || 'Véhicule'} - ${contact.name}`,
          dealerEmailBody: `Contact: ${contact.name}, ${contact.email}, ${contact.phone}`,
          webhookStatus: 'completed'
        }).then(result => {
          if (result) {
            console.log('✅ Chat conversation saved to database:', result.id);
          }
        }).catch(err => {
          console.warn('Failed to save chat to database:', err);
        });
      }
      cleanedResponse = cleanedResponse.replace(contactMatch[0], '').trim();
    }

    return cleanedResponse;
  }, []);

  const send = useCallback(async (text: string) => {
    const draft: Msg[] = [...history, { role: "user", content: text }];
    setHistory(draft);

    try {
      const assistantReply = await samHandler(draft, language);

      // Parse special tags and get cleaned response
      const cleanedReply = parseSpecialTags(assistantReply, draft, language, conversationId);

      const updated: Msg[] = [...draft, { role: "assistant", content: cleanedReply }];
      const slim = pruneForTokens(updated);
      setHistory(slim);

      // Save conversation to Supabase after each exchange
      saveChatConversation({
        conversationId,
        userMessage: text,
        assistantResponse: cleanedReply,
        fullHistory: slim,
        language,
        email: contactCollected?.email || '',
        webhookStatus: 'in_progress'
      }).catch(err => console.warn('Failed to save chat:', err));

      console.log('Chat history updated:', slim.length, 'messages');
    } catch (error) {
      console.error('Error sending message to Sam:', error);
      const errorMsg = language === 'en' ?
        "Sam is temporarily unavailable. Please try again." :
        "Sam est temporairement indisponible. Veuillez reessayer.";
      setHistory([...draft, { role: "assistant", content: errorMsg }]);
    }
  }, [history, language, parseSpecialTags, conversationId, contactCollected]);

  const dismissEscalation = useCallback(() => {
    setEscalation({ needed: false });
  }, []);

  const dismissCallback = useCallback(() => {
    setCallbackRequest(null);
  }, []);

  return {
    history,
    send,
    restart,
    language,
    switchLanguage,
    escalation,
    dismissEscalation,
    callbackRequest,
    dismissCallback,
    contactCollected
  };
}

// Keep conversation manageable - 30 messages for good context
function pruneForTokens(all: Msg[]): Msg[] {
  const MAX_MESSAGES = 30;
  if (all.length <= MAX_MESSAGES) return all;
  return all.slice(-MAX_MESSAGES);
}
