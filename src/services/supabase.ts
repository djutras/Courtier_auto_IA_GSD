import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Only initialize Supabase client if credentials are available
let supabase: ReturnType<typeof createClient> | null = null;

if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
} else {
  console.warn('Supabase credentials not found. Database functionality will be disabled.');
}

// Database types
export interface VehicleSubmission {
  id?: number;
  brand: string;
  condition: string;
  model: string;
  trim: string;
  dealerships: number;
  contact_method: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  privacy_level: string;
  request_ref: string;
  created_at?: string;
  updated_at?: string;
}

export interface ChatConversation {
  id?: number;
  conversation_id: string;
  user_message: string;
  assistant_response: string;
  full_history: any[];
  language: string;
  email: string;
  dealer_email_subject?: string;
  dealer_email_body?: string;
  webhook_status?: string;
  created_at?: string;
  updated_at?: string;
}

// Helper function to extract email from various formats
const extractEmailFromText = (text: string): string => {
  if (!text) return '';

  // Look for email pattern anywhere in the text
  const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  const emailMatch = text.match(emailPattern);
  if (emailMatch) {
    return emailMatch[0];
  }

  // Try splitting on common separators
  const separators = [' et ', ' and ', ' / ', ', ', ';'];
  for (const separator of separators) {
    if (text.includes(separator)) {
      const parts = text.split(separator);
      for (const part of parts) {
        const trimmed = part.trim();
        if (trimmed.includes('@')) {
          return trimmed;
        }
      }
    }
  }

  // If it contains @ symbol, return as is
  if (text.includes('@')) {
    return text.trim();
  }

  return '';
};

// Helper function to extract phone from text
const extractPhoneFromText = (text: string, email: string): string => {
  if (!text) return '';

  // Remove the email from the text to get remaining parts
  let remaining = text.replace(email, '').trim();

  // Remove common separators
  const separators = [' et ', ' and ', ' / ', ', ', ';'];
  for (const separator of separators) {
    remaining = remaining.replace(separator, ' ');
  }

  // Clean up extra spaces
  remaining = remaining.replace(/\s+/g, ' ').trim();

  // Look for phone number patterns
  const phonePattern = /[\d\s\-\(\)\+\.]{7,}/;
  const phoneMatch = remaining.match(phonePattern);
  if (phoneMatch) {
    return phoneMatch[0].trim();
  }

  return remaining;
};

// Helper function to extract number from dealership text
const extractDealershipCount = (text: string): number => {
  if (!text) return 1; // Default fallback

  // Look for numbers in the text
  const numberMatch = text.match(/\d+/);
  if (numberMatch) {
    const num = parseInt(numberMatch[0]);
    return isNaN(num) ? 1 : num;
  }

  // Handle word numbers
  const wordNumbers: { [key: string]: number } = {
    'un': 1, 'une': 1, 'deux': 2, 'trois': 3, 'quatre': 4, 'cinq': 5,
    'six': 6, 'sept': 7, 'huit': 8, 'neuf': 9, 'dix': 10,
    'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
    'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10
  };

  const words = text.toLowerCase().split(/\s+/);
  for (const word of words) {
    if (wordNumbers[word]) {
      return wordNumbers[word];
    }
  }

  return 1; // Default fallback
};

// Helper function to normalize privacy level to fit database constraints
const normalizePrivacyLevel = (privacyText: string): string => {
  if (!privacyText) return 'Unknown';

  // Normalize to shorter versions that fit the VARCHAR(50) constraint
  const privacyMap: { [key: string]: string } = {
    'A) Partager mes infos avec les concessionnaires gagnants seulement': 'Option A - Gagnants seulement',
    'B) Partager mes infos avec tous les concessionnaires participants': 'Option B - Tous participants',
    'Option A': 'Option A - Gagnants seulement',
    'Option B': 'Option B - Tous participants',
    'A': 'Option A - Gagnants seulement',
    'B': 'Option B - Tous participants'
  };

  // Check for exact matches first
  if (privacyMap[privacyText]) {
    return privacyMap[privacyText];
  }

  // Check for partial matches
  for (const [key, value] of Object.entries(privacyMap)) {
    if (privacyText.includes(key) || key.includes(privacyText)) {
      return value;
    }
  }

  // If it contains "A" or starts with "A)", map to Option A
  if (privacyText.toLowerCase().includes('option a') || privacyText.startsWith('A)') || privacyText === 'A') {
    return 'Option A - Gagnants seulement';
  }

  // If it contains "B" or starts with "B)", map to Option B
  if (privacyText.toLowerCase().includes('option b') || privacyText.startsWith('B)') || privacyText === 'B') {
    return 'Option B - Tous participants';
  }

  // Fallback: truncate to 50 characters if still too long
  return privacyText.length > 50 ? privacyText.substring(0, 47) + '...' : privacyText;
};

// Database operations
export const saveVehicleSubmission = async (formData: {
  brand: string;
  condition: string;
  model: string;
  trim: string;
  dealerships: string;
  contact: string;
  name: string;
  emailPhone: string;
  city: string;
  privacy: string;
}, requestRef: string): Promise<VehicleSubmission | null> => {
  if (!supabase) {
    console.warn('Supabase not configured. Submission not saved to database.');
    return null;
  }

  try {
    console.log('🔍 Processing form data for database insertion:', {
      formData,
      requestRef
    });

    // Extract email and phone with improved logic
    const email = extractEmailFromText(formData.emailPhone || '');
    const phone = extractPhoneFromText(formData.emailPhone || '', email);
    const dealershipCount = extractDealershipCount(formData.dealerships || '');
    const normalizedPrivacy = normalizePrivacyLevel(formData.privacy || '');

    console.log('📋 Extracted data:', {
      email,
      phone,
      dealershipCount,
      normalizedPrivacy,
      originalEmailPhone: formData.emailPhone,
      originalDealerships: formData.dealerships,
      originalPrivacy: formData.privacy
    });

    // Validate required fields and provide fallbacks
    const submission: Omit<VehicleSubmission, 'id' | 'created_at' | 'updated_at'> = {
      brand: formData.brand || 'Unknown',
      condition: formData.condition || 'Unknown',
      model: formData.model || 'Unknown',
      trim: formData.trim || 'Unknown',
      dealerships: dealershipCount,
      contact_method: formData.contact || 'Unknown',
      name: formData.name || 'Unknown',
      email: email || 'no-email@placeholder.com',
      phone: phone || 'No phone provided',
      city: formData.city || 'Unknown',
      privacy_level: normalizedPrivacy,
      request_ref: requestRef || `fallback_${Date.now()}`,
    };

    console.log('💾 Final submission object:', submission);

    // Validate that we have minimum required data
    if (!submission.brand || submission.brand === 'Unknown' ||
        !submission.name || submission.name === 'Unknown') {
      throw new Error('Missing critical form data: brand or name');
    }

    const { data, error } = await supabase
      .from('vehicle_submissions')
      .insert([submission])
      .select()
      .single();

    if (error) {
      console.error('❌ Supabase insertion error:', {
        error,
        errorMessage: error.message,
        errorDetails: error.details,
        errorHint: error.hint,
        submission
      });
      throw error;
    }

    console.log('✅ Successfully saved to database:', data);
    return data;
  } catch (error) {
    console.error('❌ Critical error saving vehicle submission:', {
      error,
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
      errorStack: error instanceof Error ? error.stack : undefined,
      formData,
      requestRef
    });
    throw error; // Re-throw to allow calling code to handle
  }
};

// Get all submissions (for admin view)
export const getAllSubmissions = async (): Promise<VehicleSubmission[]> => {
  if (!supabase) {
    console.warn('Supabase not configured.');
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('vehicle_submissions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching submissions:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching submissions:', error);
    return [];
  }
};

// Get submission by ID
export const getSubmissionById = async (id: number): Promise<VehicleSubmission | null> => {
  if (!supabase) {
    return null;
  }

  try {
    const { data, error } = await supabase
      .from('vehicle_submissions')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching submission:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error fetching submission:', error);
    return null;
  }
};

// Check if Supabase is configured
export const isSupabaseConfigured = (): boolean => {
  return supabase !== null;
};

// Chat conversation operations
export const saveChatConversation = async (conversationData: {
  conversationId: string;
  userMessage: string;
  assistantResponse: string;
  fullHistory: any[];
  language: string;
  email: string;
  dealerEmailSubject?: string;
  dealerEmailBody?: string;
  webhookStatus?: string;
}): Promise<ChatConversation | null> => {
  if (!supabase) {
    console.warn('Supabase not configured. Chat conversation not saved to database.');
    return null;
  }

  try {
    const conversation: Omit<ChatConversation, 'id' | 'created_at' | 'updated_at'> = {
      conversation_id: conversationData.conversationId,
      user_message: conversationData.userMessage,
      assistant_response: conversationData.assistantResponse,
      full_history: conversationData.fullHistory,
      language: conversationData.language,
      email: conversationData.email,
      dealer_email_subject: conversationData.dealerEmailSubject || '',
      dealer_email_body: conversationData.dealerEmailBody || '',
      webhook_status: conversationData.webhookStatus || 'pending',
    };

    const { data, error } = await supabase
      .from('chat_conversations')
      .upsert([conversation], { onConflict: 'conversation_id' })
      .select()
      .single();

    if (error) {
      console.error('Error saving chat conversation to Supabase:', error);
      return null;
    }

    console.log('✅ Chat conversation saved/updated in database:', data);
    return data;
  } catch (error) {
    console.error('Error saving chat conversation:', error);
    return null;
  }
};

// Get all chat conversations (for admin view)
export const getAllChatConversations = async (): Promise<ChatConversation[]> => {
  if (!supabase) {
    console.warn('Supabase not configured.');
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('chat_conversations')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching chat conversations:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching chat conversations:', error);
    return [];
  }
};

// Get chat conversation by ID
export const getChatConversationById = async (id: number): Promise<ChatConversation | null> => {
  if (!supabase) {
    return null;
  }

  try {
    const { data, error } = await supabase
      .from('chat_conversations')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching chat conversation:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error fetching chat conversation:', error);
    return null;
  }
};

export { supabase };