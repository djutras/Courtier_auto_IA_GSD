import React, { useState, useEffect } from 'react';
import { AlertCircle, Webhook, CheckCircle, Languages, Car, ArrowLeft, ArrowRight, Send, MessageCircle } from 'lucide-react';
import { Footer } from './Footer';
import { sendToMakeWebhook } from '../services/webhook';
import { saveVehicleSubmission } from '../services/supabase';
import { Language } from '../services/openai';
import {
  getModelsForMake,
  getTrimsForModel,
  hasTrimsForModel,
  getSuggestedTrims,
} from '../data/carModels';

interface FormData {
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
}

const manufacturers = [
  'Acura', 'Alfa Romeo', 'Audi', 'BMW', 'Buick', 'Cadillac', 'Chevrolet', 'Chrysler',
  'Dodge', 'FIAT', 'Ford', 'Genesis', 'GMC', 'Honda', 'Hyundai', 'INFINITI', 'Jaguar',
  'Jeep', 'Kia', 'Land Rover', 'Lexus', 'Lincoln', 'Mazda', 'Mercedes-Benz', 'MINI',
  'Mitsubishi', 'Nissan', 'Porsche', 'Ram', 'Subaru', 'Toyota', 'Volkswagen', 'Volvo',
];

const steps = [
  { title: 'Marque du Véhicule', question: 'Quelle MARQUE recherchez-vous ?', questionEn: 'What BRAND are you looking for?', type: 'buttons' as const },
  { title: 'État', question: 'Neuf ou usagé ?', questionEn: 'New or used?', type: 'buttons' as const, options: ['Neuf', 'Usagé'], optionsEn: ['New', 'Used'] },
  { title: 'Modèle du Véhicule', question: 'Quel MODÈLE exactement ?', questionEn: 'What MODEL exactly?', type: 'buttons' as const },
  { title: 'Niveau de Finition', question: 'Quel niveau de finition ou ensemble ?', questionEn: 'What trim level or package?', type: 'text' as const, placeholder: 'Entrez le niveau de finition...', placeholderEn: 'Enter the trim level...' },
  { title: 'Concessionnaires', question: 'Combien de concessionnaires dois-je contacter ? (recommandé: 3-100)', questionEn: 'How many dealerships should I contact? (recommended: 3-100)', type: 'number' as const, placeholder: 'Entrez le nombre...', placeholderEn: 'Enter the number...' },
  { title: 'Méthode de Contact', question: 'Comment préférez-vous être contacté ?', questionEn: 'How would you prefer to be contacted?', type: 'buttons' as const, options: ['Courriel', 'SMS', 'Les deux'], optionsEn: ['Email', 'SMS', 'Both'] },
  { title: 'Votre Nom', question: 'Quel est votre nom svp ?', questionEn: 'What is your name please?', type: 'text' as const, placeholder: 'Entrez votre nom complet...', placeholderEn: 'Enter your full name...' },
  { title: 'Coordonnées', question: 'Votre meilleur courriel et numéro de téléphone ?', questionEn: 'Your best email and phone number?', type: 'text' as const, placeholder: 'courriel@exemple.com et 514-123-4567', placeholderEn: 'email@example.com and 514-123-4567' },
  { title: 'Localisation', question: 'Dans quelle ville résidez-vous ?', questionEn: 'What city do you live in?', type: 'dropdown' as const },
  { title: 'Confidentialité', question: 'Niveau de confidentialité :', questionEn: 'Privacy level:', type: 'buttons' as const, options: [
    'A) Partager mes infos avec les concessionnaires gagnants seulement',
    'B) Ne pas partager - Sam relaie tout',
  ], optionsEn: [
    'A) Share my info with winning dealerships only',
    'B) Do not share - Sam relays everything',
  ] },
];

// Generate email subject for hybrid form
function generateHybridEmailSubject(formData: FormData, language: Language): string {
  const vehicleDescription = `${formData.brand || 'Vehicle'} ${formData.model || ''}`.trim();
  const year = new Date().getFullYear();

  if (language === 'en') {
    return `Urgent Vehicle Quote Request - ${vehicleDescription} ${year} - Client Ready to Purchase`;
  } else {
    return `Demande urgente de soumission véhicule - ${vehicleDescription} ${year} - Client prêt à acheter`;
  }
}

// Generate email body for hybrid form
function generateHybridEmailBody(formData: FormData, language: Language): string {
  const year = new Date().getFullYear();
  const vehicleDescription = `${year} ${formData.brand || 'Vehicle'} ${formData.model || ''}`.trim();

  // Extract email and phone from combined field
  const emailPhoneParts = formData.emailPhone.split(' et ');
  const email = emailPhoneParts[0]?.trim() || '';
  const phone = emailPhoneParts[1]?.trim() || '';

  if (language === 'en') {
    const condition = formData.condition === 'Neuf' ? 'New' : formData.condition === 'Usagé' ? 'Used' : formData.condition;
    const contact = formData.contact === 'Courriel' ? 'Email' : formData.contact === 'Les deux' ? 'Both email and SMS' : formData.contact;

    return `<!DOCTYPE html>
<html>
<head><meta charset='UTF-8'><title>Vehicle Quote Request</title></head>
<body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;'>
    <div style='background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; text-align: center;'>
        <h1 style='margin: 0; font-size: 24px;'>🚗 URGENT VEHICLE QUOTE REQUEST</h1>
        <p style='margin: 10px 0 0 0; font-size: 16px;'>Client Ready to Purchase Within 48 Hours</p>
    </div>
    <div style='background: #f8f9fa; padding: 20px; border: 1px solid #e9ecef;'>
        <p style='font-size: 16px; margin-bottom: 20px;'><strong>Dear Sales Manager,</strong></p>
        <p>I am <strong>Sam, AI Auto Broker</strong>, representing a qualified buyer who is actively shopping for a vehicle and ready to make a purchase decision within the next <strong>48 hours</strong>.</p>
        <div style='background: white; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #007bff;'>
            <h3 style='color: #007bff; margin-top: 0;'>📋 CLIENT REQUIREMENTS</h3>
            <table style='width: 100%; border-collapse: collapse;'>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold; width: 40%;'>Vehicle:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${vehicleDescription}${formData.trim ? ` ${formData.trim}` : ''}</td></tr>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Condition:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${condition}</td></tr>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>City:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${formData.city}</td></tr>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Dealerships to Contact:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${formData.dealerships}</td></tr>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Client Name:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${formData.name}</td></tr>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Email:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${email}</td></tr>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Phone:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${phone}</td></tr>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Preferred Contact:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${contact}</td></tr>
                <tr><td style='padding: 8px 0; font-weight: bold;'>Privacy Level:</td><td style='padding: 8px 0;'>${formData.privacy.includes('A)') ? 'A) Share my info with winning dealerships only' : 'B) Do not share - Sam relays everything'}</td></tr>
            </table>
        </div>
        <div style='background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin: 20px 0;'>
            <h3 style='color: #856404; margin-top: 0;'>⚡ URGENT REQUEST</h3>
            <p style='margin: 0; color: #856404;'>This client is comparing offers from multiple dealerships and will make a decision within <strong>48 hours</strong>.</p>
        </div>
        <p><strong>Best regards,</strong><br><strong>Sam, AI Auto Broker</strong></p>
    </div>
</body>
</html>`;
  } else {
    const condition = formData.condition === 'New' ? 'Neuf' : formData.condition === 'Used' ? 'Usagé' : formData.condition;
    const contact = formData.contact === 'Email' ? 'Courriel' : formData.contact === 'Both' ? 'Courriel et SMS' : formData.contact;

    return `<!DOCTYPE html>
<html>
<head><meta charset='UTF-8'><title>Demande de soumission véhicule</title></head>
<body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;'>
    <div style='background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; text-align: center;'>
        <h1 style='margin: 0; font-size: 24px;'>🚗 DEMANDE URGENTE DE SOUMISSION</h1>
        <p style='margin: 10px 0 0 0; font-size: 16px;'>Client prêt à acheter dans les 48 heures</p>
    </div>
    <div style='background: #f8f9fa; padding: 20px; border: 1px solid #e9ecef;'>
        <p style='font-size: 16px; margin-bottom: 20px;'><strong>Cher directeur des ventes,</strong></p>
        <p>Je suis <strong>Sam, Courtier Auto IA</strong>, représentant un acheteur qualifié qui magasine activement pour un véhicule et prêt à prendre une décision d'achat dans les prochaines <strong>48 heures</strong>.</p>
        <div style='background: white; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #007bff;'>
            <h3 style='color: #007bff; margin-top: 0;'>📋 EXIGENCES DU CLIENT</h3>
            <table style='width: 100%; border-collapse: collapse;'>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold; width: 40%;'>Véhicule:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${vehicleDescription}${formData.trim ? ` ${formData.trim}` : ''}</td></tr>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>État:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${condition}</td></tr>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Ville:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${formData.city}</td></tr>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Concessionnaires à contacter:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${formData.dealerships}</td></tr>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Nom du client:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${formData.name}</td></tr>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Courriel:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${email}</td></tr>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Téléphone:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${phone}</td></tr>
                <tr><td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Contact préféré:</td><td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${contact}</td></tr>
                <tr><td style='padding: 8px 0; font-weight: bold;'>Niveau de confidentialité:</td><td style='padding: 8px 0;'>${formData.privacy.includes('A)') ? 'A) Partager mes infos avec les concessionnaires gagnants seulement' : 'B) Ne pas partager - Sam relaie tout'}</td></tr>
            </table>
        </div>
        <div style='background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin: 20px 0;'>
            <h3 style='color: #856404; margin-top: 0;'>⚡ DEMANDE URGENTE</h3>
            <p style='margin: 0; color: #856404;'>Ce client compare les offres de plusieurs concessionnaires et prendra une décision dans les <strong>48 heures</strong>.</p>
        </div>
        <p><strong>Meilleures salutations,</strong><br><strong>Sam, Courtier Auto IA</strong></p>
    </div>
</body>
</html>`;
  }
}

const quebecCities = [
  'Montréal', 'Québec', 'Laval', 'Gatineau', 'Longueuil', 'Sherbrooke', 'Saguenay',
  'Lévis', 'Trois-Rivières', 'Terrebonne', 'Saint-Jean-sur-Richelieu', 'Repentigny',
  'Brossard', 'Drummondville', 'Saint-Jérôme', 'Granby', 'Blainville', 'Saint-Hyacinthe',
  'Shawinigan', 'Dollard-des-Ormeaux', 'Joliette', 'Victoriaville', 'Rimouski',
  'Saint-Eustache', 'Saint-Bruno-de-Montarville', 'Mascouche', 'Beloeil', 'Châteauguay',
  'Saint-Constant', 'Mirabel', 'Chambly', 'Saint-Lambert', 'Boucherville', 'Candiac',
  'Rouyn-Noranda', 'Alma', 'Sorel-Tracy', "Val-d'Or", 'Sept-Îles', 'Thetford Mines',
  'Sainte-Julie', 'Vaudreuil-Dorion', 'Saint-Georges', 'Varennes', 'Autre',
];

export function HybridPage() {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('appLanguage');
      return (saved === 'en' || saved === 'fr') ? saved : 'fr';
    } catch {
      return 'fr';
    }
  });
  const [webhookStatus, setWebhookStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  // Save language to localStorage when it changes
  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('appLanguage', lang);
      window.dispatchEvent(new Event('languageChange'));
    } catch {}
  };

  // Form state
  const [currentStep, setCurrentStep] = useState(0);
  const [showThankYou, setShowThankYou] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestRef, setRequestRef] = useState('');
  const [formData, setFormData] = useState<FormData>(() => {
    const defaults: FormData = {
      brand: '', condition: '', model: '', trim: '', dealerships: '',
      contact: '', name: '', emailPhone: '', city: '', privacy: '',
    };
    try {
      const saved = localStorage.getItem('hybridFormData');
      return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
    } catch {
      return defaults;
    }
  });

  // Persist form data
  useEffect(() => {
    try {
      localStorage.setItem('hybridFormData', JSON.stringify(formData));
    } catch {}
  }, [formData]);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const getCurrentFieldValue = (): string => {
    const map: Record<number, keyof FormData> = {
      0: 'brand', 1: 'condition', 2: 'model', 3: 'trim', 4: 'dealerships',
      5: 'contact', 6: 'name', 7: 'emailPhone', 8: 'city', 9: 'privacy',
    };
    const key = map[currentStep];
    return key ? formData[key] : '';
  };

  const setCurrentFieldValue = (value: string) => {
    const map: Record<number, keyof FormData> = {
      0: 'brand', 1: 'condition', 2: 'model', 3: 'trim', 4: 'dealerships',
      5: 'contact', 6: 'name', 7: 'emailPhone', 8: 'city', 9: 'privacy',
    };
    const key = map[currentStep];
    if (key) handleInputChange(key, value);
  };

  const selectAndNext = (value: string) => {
    setCurrentFieldValue(value);
    handleNext();
  };

  const isStepValid = (): boolean => {
    const value = getCurrentFieldValue().trim();
    if (currentStep === 7) {
      const parts = value.split(' et ');
      return parts.length === 2 && parts[0].trim() !== '' && parts[1].trim() !== '';
    }
    return value !== '';
  };

  const extractEmailFromCombined = (emailPhoneValue: string): string => {
    if (!emailPhoneValue) return '';
    const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const match = emailPhoneValue.match(emailPattern);
    if (match) return match[0];
    const parts = emailPhoneValue.split(' et ');
    const first = parts[0]?.trim();
    if (first && first.includes('@')) return first;
    if (emailPhoneValue.includes('@')) return emailPhoneValue.trim();
    return '';
  };

  const handleFormSubmit = async () => {
    setIsSubmitting(true);

    try {
      const now = new Date();
      const ref = `HYB-${now.getTime().toString(36).toUpperCase()}`;
      setRequestRef(ref);

      const mockHistory = [
        { role: 'user' as const, content: formData.brand || '' },
        { role: 'assistant' as const, content: `Marque : ${formData.brand}\n\nNeuf ou usagé ?` },
        { role: 'user' as const, content: formData.condition || '' },
        { role: 'assistant' as const, content: `État : ${formData.condition}\n\nQuel modèle ?` },
        { role: 'user' as const, content: formData.model || '' },
        { role: 'assistant' as const, content: `Modèle : ${formData.model}\n\nQuelle finition ?` },
        { role: 'user' as const, content: formData.trim || '' },
        { role: 'assistant' as const, content: `Finition : ${formData.trim}\n\nCombien de concessionnaires ?` },
        { role: 'user' as const, content: formData.dealerships || '' },
        { role: 'assistant' as const, content: `Nombre de concessionnaires : ${formData.dealerships}\n\nComment préférez-vous être contacté ?` },
        { role: 'user' as const, content: formData.contact || '' },
        { role: 'assistant' as const, content: `Contact préféré : ${formData.contact}\n\nQuel est votre nom ?` },
        { role: 'user' as const, content: formData.name || '' },
        { role: 'assistant' as const, content: `Nom : ${formData.name}\n\nVotre courriel et téléphone ?` },
        { role: 'user' as const, content: formData.emailPhone || '' },
        { role: 'assistant' as const, content: `Email/Téléphone : ${formData.emailPhone}\n\nDans quelle ville ?` },
        { role: 'user' as const, content: formData.city || '' },
        { role: 'assistant' as const, content: `Ville : ${formData.city}\n\nNiveau de confidentialité ?` },
        { role: 'user' as const, content: formData.privacy || '' },
      ];

      const email = extractEmailFromCombined(formData.emailPhone || '');
      const emailDealerSubject = generateHybridEmailSubject(formData, language);
      const emailDealerBody = generateHybridEmailBody(formData, language);

      const payload = {
        message: `Hybrid form submission from ${formData.name}`,
        response: `Vehicle request: ${formData.brand} ${formData.model} (${formData.condition})`,
        timestamp: now.toISOString(),
        conversationId: `hybrid_form_${now.getTime()}`,
        requestRef: ref,
        email: email || 'no-email-provided@placeholder.com',
        fullHistory: mockHistory,
        emailDealerSubject,
        emailDealerBody,
        formType: 'hybrid-consultation',
        vehicleData: formData,
      };

      setWebhookStatus('sending');
      await sendToMakeWebhook(payload);
      setWebhookStatus('success');
      setTimeout(() => setWebhookStatus('idle'), 3000);

      await saveVehicleSubmission(formData, ref).catch((err) => {
        console.warn('Database save failed:', err);
      });

    } catch (e) {
      console.error('Form submission error:', e);
      setWebhookStatus('error');
      setTimeout(() => setWebhookStatus('idle'), 3000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const sendPartialData = async () => {
    try {
      const email = extractEmailFromCombined(formData.emailPhone);
      const phone = formData.emailPhone.split(' et ')[1] || '';

      const emailSubject = language === 'en'
        ? `New Lead: ${formData.name} interested in ${formData.brand} ${formData.model}`
        : `Nouveau Lead: ${formData.name} intéressé par ${formData.brand} ${formData.model}`;

      const emailBody = language === 'en'
        ? `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>New Partial Lead</title></head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="margin: 0; font-size: 24px;">NEW LEAD - PARTIAL FORM</h1>
        <p style="margin: 10px 0 0 0; font-size: 16px;">Customer started the form but hasn't completed it yet</p>
    </div>
    <div style="background: #f8f9fa; padding: 20px; border: 1px solid #e9ecef;">
        <h3 style="color: #007bff;">Customer Information</h3>
        <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Name:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${formData.name}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Email:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${email}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Phone:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${phone}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Preferred Contact:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${formData.contact}</td></tr>
        </table>
        <h3 style="color: #007bff; margin-top: 20px;">Vehicle Interest</h3>
        <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Brand:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${formData.brand}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Condition:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${formData.condition}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Model:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${formData.model}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Trim:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${formData.trim}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Dealerships to contact:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${formData.dealerships}</td></tr>
        </table>
        <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; color: #856404;"><strong>Note:</strong> This customer has not yet completed the form. They may still be deciding or might need a follow-up.</p>
        </div>
    </div>
</body>
</html>`
        : `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>Nouveau Lead Partiel</title></head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="margin: 0; font-size: 24px;">NOUVEAU LEAD - FORMULAIRE PARTIEL</h1>
        <p style="margin: 10px 0 0 0; font-size: 16px;">Le client a commencé le formulaire mais ne l'a pas encore complété</p>
    </div>
    <div style="background: #f8f9fa; padding: 20px; border: 1px solid #e9ecef;">
        <h3 style="color: #007bff;">Informations du Client</h3>
        <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Nom:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${formData.name}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Courriel:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${email}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Téléphone:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${phone}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Contact préféré:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${formData.contact}</td></tr>
        </table>
        <h3 style="color: #007bff; margin-top: 20px;">Véhicule Recherché</h3>
        <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Marque:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${formData.brand}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">État:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${formData.condition}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Modèle:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${formData.model}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Finition:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${formData.trim}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Concessionnaires à contacter:</td><td style="padding: 8px 0; border-bottom: 1px solid #eee;">${formData.dealerships}</td></tr>
        </table>
        <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; color: #856404;"><strong>Note:</strong> Ce client n'a pas encore complété le formulaire. Il est peut-être encore en réflexion ou pourrait avoir besoin d'un suivi.</p>
        </div>
    </div>
</body>
</html>`;

      const payload = {
        formType: 'hybrid-partial',
        timestamp: new Date().toISOString(),
        vehicleData: {
          brand: formData.brand,
          condition: formData.condition,
          model: formData.model,
          trim: formData.trim,
          dealerships: formData.dealerships,
          contact: formData.contact,
          name: formData.name,
          emailPhone: formData.emailPhone,
        },
        email: email,
        emailDealerSubject: emailSubject,
        emailDealerBody: emailBody,
        message: `Partial form submission from ${formData.name}`,
        response: `Vehicle interest: ${formData.brand} ${formData.model} (${formData.condition})`,
      };

      await sendToMakeWebhook(payload);
      console.log('Partial data sent successfully');
    } catch (e) {
      console.error('Error sending partial data:', e);
    }
  };

  const handleNext = () => {
    if (currentStep === 7) {
      // Send partial data after email/phone step
      sendPartialData();
    }

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setShowThankYou(true);
      handleFormSubmit();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const resetForm = () => {
    setFormData({
      brand: '', condition: '', model: '', trim: '', dealerships: '',
      contact: '', name: '', emailPhone: '', city: '', privacy: '',
    });
    setCurrentStep(0);
    setShowThankYou(false);
    try { localStorage.removeItem('hybridFormData'); } catch {}
  };

  const getQuestion = () => language === 'en' ? steps[currentStep].questionEn : steps[currentStep].question;
  const getOptions = () => language === 'en' ? steps[currentStep].optionsEn : steps[currentStep].options;
  const getPlaceholder = () => language === 'en' ? steps[currentStep].placeholderEn : steps[currentStep].placeholder;

  if (showThankYou) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <div className="max-w-3xl mx-auto px-4 py-12">
          <div className="bg-white rounded-3xl shadow-2xl p-8">
            <div className="flex justify-center mb-6">
              <div className="bg-green-600 p-4 rounded-full">
                <CheckCircle className="w-12 h-12 text-white" />
              </div>
            </div>
            <div className="text-center">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {language === 'en' ? 'Request Submitted Successfully!' : 'Demande Soumise avec Succès !'}
              </h1>
              <div className="flex items-center justify-center gap-3 text-sm text-gray-500 mb-4">
                <span className="px-2 py-1 bg-gray-100 rounded-md">
                  {language === 'en' ? 'Reference:' : 'Référence:'} <span className="font-mono font-medium text-gray-800">{requestRef || '—'}</span>
                </span>
              </div>
              <p className="text-lg text-gray-600 mb-6">
                {language === 'en'
                  ? 'We are processing your request and contacting dealerships for you. You will receive the best offers within 24-48 hours.'
                  : 'Nous prenons en charge votre demande et contactons les concessionnaires pour vous. Vous recevrez les meilleures offres dans les 24-48 heures.'}
              </p>
            </div>
            <div className="bg-gray-50 rounded-xl p-6 mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">{language === 'en' ? 'Summary' : 'Récapitulatif'}</h2>
              <div className="rounded-lg border bg-white p-4 mb-6">
                <p className="text-2xl font-bold text-gray-900">{formData.brand} {formData.model} {formData.trim} ({formData.condition})</p>
                <p className="text-gray-600 mt-2">{formData.dealerships} {language === 'en' ? 'dealerships' : 'concessionnaires'} · {formData.city}</p>
              </div>
            </div>
            <div className="text-center">
              <button onClick={resetForm} className="px-8 py-4 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-all duration-300 transform hover:scale-105">
                {language === 'en' ? 'New Request' : 'Nouvelle Demande'}
              </button>
            </div>
          </div>
        </div>
        <Footer language={language} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="bg-blue-600 text-white p-3 sm:p-4 shadow-sm rounded-xl mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 sm:gap-2">
              <MessageCircle size={18} className="sm:w-6 sm:h-6 flex-shrink-0" />
              <h1 className="text-sm sm:text-xl font-semibold">
                {language === 'en' ? 'Sam, AI Auto Broker' : 'Sam, Courtier Auto IA'}
              </h1>
            </div>
            <div className="flex items-center gap-1 sm:gap-4">
              {/* Language Selector */}
              <div className="flex items-center gap-0.5 sm:gap-2 bg-blue-500 rounded-md sm:rounded-lg p-0.5 sm:p-1">
                <Languages size={12} className="sm:w-4 sm:h-4 text-blue-100 hidden sm:block" />
                <button
                  onClick={() => setLanguage('fr')}
                  className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs sm:text-sm font-medium transition-colors ${
                    language === 'fr' ? 'bg-white text-blue-600' : 'text-blue-100 hover:text-white'
                  }`}
                >
                  FR
                </button>
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs sm:text-sm font-medium transition-colors ${
                    language === 'en' ? 'bg-white text-blue-600' : 'text-blue-100 hover:text-white'
                  }`}
                >
                  EN
                </button>
              </div>
              {/* Webhook Status */}
              {webhookStatus !== 'idle' && (
                <div className="flex items-center gap-1 sm:gap-2 text-blue-100">
                  <Webhook size={14} className="sm:w-4 sm:h-4" />
                  <span className="text-xs sm:text-sm hidden sm:inline">
                    {language === 'en' ? 'Webhook status' : 'Statut webhook'}
                  </span>
                  {webhookStatus === 'sending' && (
                    <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-2 border-blue-200 border-t-transparent"></div>
                  )}
                  {webhookStatus === 'success' && <CheckCircle size={14} className="sm:w-4 sm:h-4 text-green-300" />}
                  {webhookStatus === 'error' && <AlertCircle size={14} className="sm:w-4 sm:h-4 text-red-300" />}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>{language === 'en' ? `Step ${currentStep + 1} of ${steps.length}` : `Étape ${currentStep + 1} sur ${steps.length}`}</span>
            <span>{Math.round(((currentStep + 1) / steps.length) * 100)}% {language === 'en' ? 'complete' : 'complété'}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-gradient-to-r from-blue-600 via-indigo-700 to-purple-800 h-2 rounded-full transition-all duration-300" style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }} />
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="p-6">
            <div className="mb-4">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{getQuestion()}</h2>
            </div>

            {/* Buttons steps */}
            {steps[currentStep].type === 'buttons' ? (
              <div className={`gap-2 ${currentStep === 1 || currentStep === 5 || currentStep === 9 ? 'flex justify-center gap-2 flex-wrap' : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'}`}>
                {currentStep === 0 ? (
                  <>
                    {/* Mobile: Dropdown */}
                    <div className="md:hidden col-span-full">
                      <select
                        value={getCurrentFieldValue()}
                        onChange={(e) => e.target.value && selectAndNext(e.target.value)}
                        className="w-full px-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors text-lg bg-white"
                      >
                        <option value="">{language === 'en' ? 'Select a brand' : 'Sélectionnez une marque'}</option>
                        {manufacturers.map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>
                    {/* Desktop: Button grid */}
                    {manufacturers.map((m) => (
                      <button key={m} onClick={() => selectAndNext(m)} className={`hidden md:block px-2 py-2 text-xs sm:text-sm border rounded-lg transition-colors ${getCurrentFieldValue() === m ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300 hover:bg-blue-50'}`}>{m}</button>
                    ))}
                  </>
                ) : currentStep === 2 ? (
                  formData.brand ? (
                    getModelsForMake(formData.brand).map((model) => (
                      <button key={model} onClick={() => selectAndNext(model)} className={`px-2 py-2 text-xs sm:text-sm border rounded-lg transition-colors ${getCurrentFieldValue() === model ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300 hover:bg-blue-50'}`}>{model}</button>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500 col-span-full">
                      <Car size={48} className="mx-auto mb-4 opacity-50" />
                      <p>{language === 'en' ? 'Please select a brand first' : 'Veuillez d\'abord sélectionner une marque'}</p>
                      <button onClick={() => setCurrentStep(0)} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">{language === 'en' ? 'Select brand' : 'Sélectionner la marque'}</button>
                    </div>
                  )
                ) : (
                  getOptions()?.map((option, idx) => (
                    <button key={option} onClick={() => selectAndNext(language === 'en' && steps[currentStep].options ? steps[currentStep].options![idx] : option)} className={`px-3 py-2 sm:px-4 sm:py-3 text-sm sm:text-base border rounded-lg transition-colors ${currentStep === 1 ? 'min-w-[100px] sm:min-w-[150px] text-base sm:text-xl font-medium border-2 rounded-xl shadow-lg' : ''} ${getCurrentFieldValue() === (language === 'en' && steps[currentStep].options ? steps[currentStep].options![idx] : option) || getCurrentFieldValue() === option ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300 hover:bg-blue-50'}`}>{option}</button>
                  ))
                )}
              </div>
            ) : currentStep === 4 ? (
              <div>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 mb-4">
                  {['5', '10', '20', '50', '100'].map((count) => (
                    <button key={count} onClick={() => selectAndNext(count)} className={`px-2 py-2 text-sm border rounded-lg transition-colors ${getCurrentFieldValue() === count ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300 hover:bg-blue-50'}`}>{count}</button>
                  ))}
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-3">{language === 'en' ? 'Prefer a different number? Enter it manually:' : 'Vous préférez un autre nombre ? Entrez-le manuellement :'}</p>
                  <input type="number" value={getCurrentFieldValue()} onChange={(e) => setCurrentFieldValue(e.target.value)} placeholder={getPlaceholder()} min={1} max={100} className="w-full max-w-md mx-auto px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors" />
                </div>
              </div>
            ) : currentStep === 3 && formData.brand && formData.model ? (
              <div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 mb-4">
                  {(hasTrimsForModel(formData.brand, formData.model) ? getTrimsForModel(formData.brand, formData.model) : getSuggestedTrims(formData.brand, formData.model)).map((trim) => (
                    <button key={trim} onClick={() => selectAndNext(trim)} className={`px-2 py-2 text-xs sm:text-sm border rounded-lg transition-colors ${getCurrentFieldValue() === trim ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300 hover:bg-blue-50'}`}>{trim}</button>
                  ))}
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-3">{language === 'en' ? "Can't find your trim? Enter it manually:" : 'Vous ne trouvez pas votre finition ? Entrez-la manuellement :'}</p>
                  <input type="text" value={getCurrentFieldValue()} onChange={(e) => setCurrentFieldValue(e.target.value)} placeholder={getPlaceholder()} className="w-full max-w-md mx-auto px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors" />
                </div>
              </div>
            ) : currentStep === 3 && (!formData.brand || !formData.model) ? (
              <div className="text-center py-8 text-gray-500">
                <Car size={48} className="mx-auto mb-4 opacity-50" />
                <p>{language === 'en' ? 'Please select a brand and model first' : 'Veuillez d\'abord sélectionner une marque et un modèle'}</p>
              </div>
            ) : currentStep === 8 ? (
              <div>
                <select value={getCurrentFieldValue()} onChange={(e) => setCurrentFieldValue(e.target.value)} className="w-full px-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors text-lg bg-white">
                  <option value="">{language === 'en' ? 'Select your city' : 'Sélectionnez votre ville'}</option>
                  {quebecCities.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
            ) : currentStep === 7 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{language === 'en' ? 'Email address *' : 'Adresse courriel *'}</label>
                  <input type="email" value={formData.emailPhone.split(' et ')[0] || ''} onChange={(e) => {
                    const phone = formData.emailPhone.split(' et ')[1] || '';
                    setCurrentFieldValue(phone ? `${e.target.value} et ${phone}` : e.target.value);
                  }} placeholder={language === 'en' ? 'your@email.com' : 'votre@email.com'} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{language === 'en' ? 'Phone number *' : 'Numéro de téléphone *'}</label>
                  <input type="tel" value={formData.emailPhone.split(' et ')[1] || ''} onChange={(e) => {
                    const email = formData.emailPhone.split(' et ')[0] || '';
                    setCurrentFieldValue(email ? `${email} et ${e.target.value}` : e.target.value);
                  }} placeholder="(514) 123-4567" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors" />
                </div>
              </div>
            ) : (
              <input type={steps[currentStep].type} value={getCurrentFieldValue()} onChange={(e) => setCurrentFieldValue(e.target.value)} placeholder={getPlaceholder()} className="w-full px-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors text-lg" />
            )}

            {/* Custom model input on step 3 */}
            {currentStep === 2 && formData.brand && (
              <div className="mt-6 text-center">
                <p className="text-sm text-gray-600 mb-3">{language === 'en' ? "Can't find your model? Enter it manually:" : 'Vous ne trouvez pas votre modèle ? Entrez-le manuellement :'}</p>
                <input type="text" value={getCurrentFieldValue()} onChange={(e) => setCurrentFieldValue(e.target.value)} placeholder={language === 'en' ? 'Enter the model exactly...' : 'Entrez le modèle exactement...'} className="w-full max-w-md mx-auto px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors" />
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between mt-6">
              <button onClick={handlePrevious} disabled={currentStep === 0} className="flex items-center gap-1 sm:gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-gray-600 text-white text-sm sm:text-base rounded-xl hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300">
                <ArrowLeft size={18} className="sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">{language === 'en' ? 'Previous' : 'Précédent'}</span>
                <span className="sm:hidden">{language === 'en' ? 'Back' : 'Retour'}</span>
              </button>
              <button onClick={handleNext} disabled={!isStepValid() || isSubmitting} className="flex items-center gap-1 sm:gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-blue-600 via-indigo-700 to-purple-800 text-white text-sm sm:text-base rounded-xl hover:from-blue-700 hover:via-indigo-800 hover:to-purple-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300">
                {currentStep === steps.length - 1 ? (
                  <><Send size={18} className="sm:w-5 sm:h-5" />{isSubmitting ? (language === 'en' ? 'Submitting...' : 'Envoi...') : (language === 'en' ? 'Submit' : 'Soumettre')}</>
                ) : (
                  <><span>{language === 'en' ? 'Next' : 'Suivant'}</span><ArrowRight size={18} className="sm:w-5 sm:h-5" /></>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer language={language} />
    </div>
  );
}

export default HybridPage;
