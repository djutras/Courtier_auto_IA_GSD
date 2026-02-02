export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ChatResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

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
  email?: string;
  phone?: string;
  vehicle1?: string;
  vehicle2?: string;
}