import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, AlertCircle, Languages, Phone, Mail, X, UserRound, CheckCircle, Send, Loader2 } from 'lucide-react';
import { ChatMessage } from './ChatMessage';
import { Footer } from './Footer';
import { Message } from '../types/chat';
import { useSamChat } from '../hooks/useSamChat';
import { Language, CONTACT_INFO } from '../services/openai';

// Popular vehicles in Quebec based on 2024 sales data
const POPULAR_VEHICLES = {
  fr: [
    { label: 'Toyota RAV4', message: 'Je suis intéressé par un Toyota RAV4' },
    { label: 'Honda CR-V', message: 'Je suis intéressé par un Honda CR-V' },
    { label: 'Ford F-150', message: 'Je suis intéressé par un Ford F-150' },
    { label: 'Tesla Model 3', message: 'Je suis intéressé par une Tesla Model 3' },
    { label: 'Hyundai Ioniq 5', message: 'Je suis intéressé par une Hyundai Ioniq 5' },
    { label: 'Mazda CX-5', message: 'Je suis intéressé par un Mazda CX-5' },
    { label: 'Toyota Corolla', message: 'Je suis intéressé par une Toyota Corolla' },
    { label: 'Honda Civic', message: 'Je suis intéressé par une Honda Civic' },
    { label: 'Chevrolet Equinox EV', message: 'Je suis intéressé par un Chevrolet Equinox EV' },
    { label: 'Kia EV6', message: 'Je suis intéressé par une Kia EV6' },
    { label: 'Autre véhicule', message: 'Je cherche un autre type de véhicule' },
  ],
  en: [
    { label: 'Toyota RAV4', message: "I'm interested in a Toyota RAV4" },
    { label: 'Honda CR-V', message: "I'm interested in a Honda CR-V" },
    { label: 'Ford F-150', message: "I'm interested in a Ford F-150" },
    { label: 'Tesla Model 3', message: "I'm interested in a Tesla Model 3" },
    { label: 'Hyundai Ioniq 5', message: "I'm interested in a Hyundai Ioniq 5" },
    { label: 'Mazda CX-5', message: "I'm interested in a Mazda CX-5" },
    { label: 'Toyota Corolla', message: "I'm interested in a Toyota Corolla" },
    { label: 'Honda Civic', message: "I'm interested in a Honda Civic" },
    { label: 'Chevrolet Equinox EV', message: "I'm interested in a Chevrolet Equinox EV" },
    { label: 'Kia EV6', message: "I'm interested in a Kia EV6" },
    { label: 'Other vehicle', message: "I'm looking for a different type of vehicle" },
  ]
};

export function Chat() {
  const {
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
  } = useSamChat();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Clear everything on component mount
  useEffect(() => {
    restart();
  }, []);

  // Listen for language changes from header
  useEffect(() => {
    const handleLanguageChange = () => {
      try {
        const newLang = localStorage.getItem('appLanguage') as Language;
        if (newLang && newLang !== language) {
          switchLanguage(newLang);
        }
      } catch {}
    };
    window.addEventListener('languageChange', handleLanguageChange);
    window.addEventListener('storage', handleLanguageChange);
    return () => {
      window.removeEventListener('languageChange', handleLanguageChange);
      window.removeEventListener('storage', handleLanguageChange);
    };
  }, [language, switchLanguage]);

  // Convert history to Message format
  const historyMessages: Message[] = history.map((msg, index) => ({
    id: index.toString(),
    role: msg.role,
    content: msg.content,
    timestamp: new Date(),
  }));

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [historyMessages]);

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setMessage('');

    try {
      await send(content);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(message);
  };

  const handleLanguageChange = (newLanguage: Language) => {
    switchLanguage(newLanguage);
    try {
      localStorage.setItem('appLanguage', newLanguage);
      window.dispatchEvent(new Event('languageChange'));
    } catch {}
  };

  const welcomeText = language === 'en'
    ? "Hello! I'm Sam, your AI auto broker. How can I help you today?"
    : "Bonjour! Je suis Sam, votre courtier auto IA. Comment puis-je vous aider aujourd'hui?";

  const vehicles = POPULAR_VEHICLES[language];
  const hasConversation = history.length > 0;

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Banners at top */}
      {escalation.needed && (
        <div className="bg-amber-50 border-b border-amber-200 p-4">
          <div className="flex items-start justify-between max-w-3xl mx-auto">
            <div className="flex items-start gap-3">
              <UserRound className="text-amber-600 mt-0.5" size={20} />
              <div>
                <p className="font-medium text-amber-800">
                  {language === 'en' ? 'Need to speak with a human?' : 'Besoin de parler a un humain?'}
                </p>
                {escalation.reason && (
                  <p className="text-sm text-amber-700 mt-1">{escalation.reason}</p>
                )}
                <div className="flex flex-wrap gap-4 mt-2">
                  <a href={`mailto:${CONTACT_INFO.email}`} className="flex items-center gap-2 text-amber-700 hover:text-amber-900 font-medium">
                    <Mail size={16} /> {CONTACT_INFO.email}
                  </a>
                  <a href={`tel:${CONTACT_INFO.phone}`} className="flex items-center gap-2 text-amber-700 hover:text-amber-900 font-medium">
                    <Phone size={16} /> {CONTACT_INFO.phone}
                  </a>
                </div>
              </div>
            </div>
            <button onClick={dismissEscalation} className="text-amber-600 hover:text-amber-800 p-1">
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      {callbackRequest && (
        <div className="bg-green-50 border-b border-green-200 p-4">
          <div className="flex items-start justify-between max-w-3xl mx-auto">
            <div className="flex items-start gap-3">
              <Phone className="text-green-600 mt-0.5" size={20} />
              <div>
                <p className="font-medium text-green-800">
                  {language === 'en' ? 'Callback Requested' : 'Rappel demande'}
                </p>
                <div className="text-sm text-green-700 mt-1 space-y-1">
                  {callbackRequest.name && <p><span className="font-medium">{language === 'en' ? 'Name:' : 'Nom:'}</span> {callbackRequest.name}</p>}
                  {callbackRequest.phone && <p><span className="font-medium">{language === 'en' ? 'Phone:' : 'Tel:'}</span> {callbackRequest.phone}</p>}
                  {callbackRequest.time && <p><span className="font-medium">{language === 'en' ? 'Best time:' : 'Moment:'}</span> {callbackRequest.time}</p>}
                </div>
              </div>
            </div>
            <button onClick={dismissCallback} className="text-green-600 hover:text-green-800 p-1">
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 overflow-y-auto flex flex-col">
        {!hasConversation ? (
          /* Initial view - positioned towards top like JurisIA */
          <div className="flex flex-col items-center px-4 pt-12 pb-8 flex-1">
            {/* Welcome message bubble */}
            <div className="flex items-start gap-3 mb-8 max-w-2xl">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold">
                IA
              </div>
              <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-5 py-3">
                <p className="text-gray-800">{welcomeText}</p>
              </div>
            </div>

            {/* Centered input */}
            <form onSubmit={handleSubmit} className="w-full max-w-xl mb-6">
              <div className="flex items-center bg-white rounded-full border border-gray-200 shadow-sm px-4 py-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={language === 'en' ? 'What vehicle are you looking for?' : 'Quel véhicule recherchez-vous?'}
                  className="flex-1 px-2 py-2 bg-transparent focus:outline-none text-gray-700"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={!message.trim() || isLoading}
                  className="w-10 h-10 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                </button>
              </div>
            </form>

            {/* Quick selection text */}
            <p className="text-sm text-gray-500 mb-4">
              {language === 'fr'
                ? 'Vous pouvez aussi cliquer sur un véhicule populaire :'
                : 'You can also click on a popular vehicle:'}
            </p>

            {/* Vehicle buttons */}
            <div className="flex flex-wrap justify-center gap-2 max-w-2xl mb-6">
              {vehicles.map((vehicle, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleSendMessage(vehicle.message)}
                  disabled={isLoading}
                  className="px-4 py-2 text-sm bg-white hover:bg-blue-50 text-gray-700 hover:text-blue-700 rounded-full border border-gray-200 hover:border-blue-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {vehicle.label}
                </button>
              ))}
            </div>

            {/* Disclaimer */}
            <p className="text-xs text-gray-400 text-center">
              {language === 'fr'
                ? "Sam, votre conseiller IA pour économiser temps et argent sur l'achat de votre prochain véhicule."
                : 'Sam, your AI advisor to save time and money on your next vehicle purchase.'}
            </p>
          </div>
        ) : (
          /* Conversation view */
          <div className="max-w-3xl mx-auto">
            {historyMessages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} language={language} />
            ))}
            {isLoading && (
              <div className="flex gap-3 p-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold">
                  IA
                </div>
                <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-5 py-3">
                  <div className="animate-pulse text-gray-500">
                    {language === 'en' ? 'Thinking...' : 'Réflexion...'}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border-t border-red-200 p-4">
          <div className="flex items-center justify-center gap-2 max-w-3xl mx-auto">
            <AlertCircle className="text-red-400" size={20} />
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Bottom input when in conversation */}
      {hasConversation && (
        <div className="border-t bg-white p-4">
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
            <div className="flex items-center bg-gray-50 rounded-full border border-gray-200 px-4 py-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={language === 'en' ? 'Type your message...' : 'Tapez votre message...'}
                className="flex-1 px-2 py-2 bg-transparent focus:outline-none text-gray-700"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!message.trim() || isLoading}
                className="w-10 h-10 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Footer - only show when no conversation */}
      {!hasConversation && <Footer language={language} />}
    </div>
  );
}
