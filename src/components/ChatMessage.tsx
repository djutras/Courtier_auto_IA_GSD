import React from 'react';
import { User, Bot } from 'lucide-react';
import { Message } from '../types/chat';
import { Language } from '../services/openai';

interface ChatMessageProps {
  message: Message;
  language?: Language;
}

export function ChatMessage({ message, language = 'fr' }: ChatMessageProps) {
  const isUser = message.role === 'user';
  
  return (
    <div className={`flex gap-3 p-4 ${isUser ? 'bg-blue-50' : 'bg-gray-50'}`}>
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
        isUser ? 'bg-blue-500 text-white' : 'bg-gray-500 text-white'
      }`}>
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>
      <div className="flex-1">
        <div className="font-medium text-sm text-gray-600 mb-1">
          {isUser ? (language === 'en' ? 'You' : 'Vous') : 'Sam'}
        </div>
        <div className="text-gray-800 whitespace-pre-wrap">
          {message.content}
        </div>
        <div className="text-xs text-gray-400 mt-2">
          {message.timestamp.toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}