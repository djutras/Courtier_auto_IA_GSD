import React, { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { Language } from '../services/openai';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  language: Language;
}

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

export function ChatInput({ onSendMessage, isLoading, language }: ChatInputProps) {
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isLoading) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleQuickSelect = (vehicleMessage: string) => {
    if (!isLoading) {
      onSendMessage(vehicleMessage);
    }
  };

  const vehicles = POPULAR_VEHICLES[language];

  return (
    <div className="border-t bg-white">
      {/* Input form */}
      <form onSubmit={handleSubmit} className="p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={language === 'en' ? 'Type your message...' : 'Tapez votre message...'}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!message.trim() || isLoading}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}
            {language === 'en' ? 'Send' : 'Envoyer'}
          </button>
        </div>
      </form>

      {/* Quick vehicle selection */}
      <div className="px-4 pb-4">
        <p className="text-sm text-gray-500 text-center mb-3">
          {language === 'fr'
            ? 'Vous pouvez aussi cliquer sur un véhicule populaire :'
            : 'You can also click on a popular vehicle:'}
        </p>

        <div className="flex flex-wrap justify-center gap-2">
          {vehicles.map((vehicle, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleQuickSelect(vehicle.message)}
              disabled={isLoading}
              className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-blue-100 text-gray-700 hover:text-blue-700 rounded-full border border-gray-200 hover:border-blue-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {vehicle.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-gray-400 text-center mt-3">
          {language === 'fr'
            ? "Sam est un outil d'aide et ne remplace pas un conseiller automobile."
            : 'Sam is a helpful tool and does not replace a car advisor.'}
        </p>
      </div>
    </div>
  );
}
