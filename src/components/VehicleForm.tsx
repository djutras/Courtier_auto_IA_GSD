import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Car, ArrowLeft, ArrowRight, CheckCircle, Send } from 'lucide-react';
import { Footer } from './Footer';
import { sendToMakeWebhook } from '../services/webhook';
import { saveVehicleSubmission, isSupabaseConfigured } from '../services/supabase';
import {
  getModelsForMake,
  getTrimsForModel,
  hasTrimsForModel,
  getSuggestedTrims,
} from '../data/carModels';
import { generateDealerEmailBody, generateDealerEmailSubject } from '../utils/dealerEmail';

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
  'Acura',
  'Alfa Romeo',
  'Audi',
  'BMW',
  'Buick',
  'Cadillac',
  'Chevrolet',
  'Chrysler',
  'Dodge',
  'FIAT',
  'Ford',
  'Genesis',
  'GMC',
  'Honda',
  'Hyundai',
  'INFINITI',
  'Jaguar',
  'Jeep',
  'Kia',
  'Land Rover',
  'Lexus',
  'Lincoln',
  'Mazda',
  'Mercedes-Benz',
  'MINI',
  'Mitsubishi',
  'Nissan',
  'Porsche',
  'Ram',
  'Subaru',
  'Toyota',
  'Volkswagen',
  'Volvo',
];

const steps = [
  { title: 'Marque du Véhicule', question: 'Quelle MARQUE recherchez-vous ?', type: 'buttons' as const },
  { title: 'État', question: 'Neuf ou usagé ?', type: 'buttons' as const, options: ['Neuf', 'Usagé'] },
  { title: 'Modèle du Véhicule', question: 'Quel MODÈLE exactement ?', type: 'buttons' as const },
  { title: 'Niveau de Finition', question: 'Quel niveau de finition ou ensemble ?', type: 'text' as const, placeholder: 'Entrez le niveau de finition...' },
  { title: 'Concessionnaires', question: 'Combien de concessionnaires dois-je contacter ? (recommandé: 3-100)', type: 'number' as const, placeholder: 'Entrez le nombre...' },
  { title: 'Méthode de Contact', question: 'Comment préférez-vous être contacté ?', type: 'buttons' as const, options: ['Courriel', 'SMS', 'Les deux'] },
  { title: 'Votre Nom', question: 'Quel est votre nom svp ?', type: 'text' as const, placeholder: 'Entrez votre nom complet...' },
  { title: 'Coordonnées', question: 'Votre meilleur courriel et numéro de téléphone ?', type: 'text' as const, placeholder: 'courriel@exemple.com et 514-123-4567' },
  { title: 'Localisation', question: 'Dans quelle ville résidez-vous ? (Pour vous jumeler avec les concessionnaires les plus près)', type: 'dropdown' as const },
  { title: 'Confidentialité', question: 'Niveau de confidentialité :', type: 'buttons' as const, options: [
    'A) Partager mes infos avec les concessionnaires gagnants seulement',
    'B) Ne pas partager - Sam relaie tout',
  ] },
];

const quebecCities = [
  'Montréal',
  'Québec',
  'Laval',
  'Gatineau',
  'Longueuil',
  'Sherbrooke',
  'Saguenay',
  'Lévis',
  'Trois-Rivières',
  'Terrebonne',
  'Saint-Jean-sur-Richelieu',
  'Repentigny',
  'Brossard',
  'Drummondville',
  'Saint-Jérôme',
  'Granby',
  'Blainville',
  'Saint-Hyacinthe',
  'Shawinigan',
  'Dollard-des-Ormeaux',
  'Joliette',
  'Victoriaville',
  'Rimouski',
  'Saint-Eustache',
  'Saint-Bruno-de-Montarville',
  'Mascouche',
  'Beloeil',
  'Châteauguay',
  'Saint-Constant',
  'Mirabel',
  'Chambly',
  'Saint-Lambert',
  'Boucherville',
  'Candiac',
  'Rouyn-Noranda',
  'Alma',
  'Sorel-Tracy',
  "Val-d'Or",
  'Sept-Îles',
  'Thetford Mines',
  'Sainte-Julie',
  'Vaudreuil-Dorion',
  'Saint-Georges',
  'Varennes',
  'Autre',
];

export function VehicleForm() {
  const location = useLocation();

  const [currentStep, setCurrentStep] = useState(0);
  const [showThankYou, setShowThankYou] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [requestRef, setRequestRef] = useState('');
  const [submittedAt, setSubmittedAt] = useState('');

  const [formData, setFormData] = useState<FormData>(() => {
    const defaults: FormData = {
      brand: '',
      condition: '',
      model: '',
      trim: '',
      dealerships: '',
      contact: '',
      name: '',
      emailPhone: '',
      city: '',
      privacy: '',
    };
    try {
      const saved = localStorage.getItem('vehicleFormData');
      return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
    } catch {
      return defaults;
    }
  });

  // Sync step from ?step= query param (1-based)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const stepParam = params.get('step');
    if (stepParam) {
      const stepNum = parseInt(stepParam, 10);
      if (!Number.isNaN(stepNum) && stepNum > 0 && stepNum <= steps.length) {
        setCurrentStep(stepNum - 1);
      }
    }
  }, [location.search]);

  // Persist form data
  useEffect(() => {
    try {
      localStorage.setItem('vehicleFormData', JSON.stringify(formData));
    } catch {}
  }, [formData]);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const getCurrentFieldValue = (): string => {
    const map: Record<number, keyof FormData> = {
      0: 'brand',
      1: 'condition',
      2: 'model',
      3: 'trim',
      4: 'dealerships',
      5: 'contact',
      6: 'name',
      7: 'emailPhone',
      8: 'city',
      9: 'privacy',
    };
    const key = map[currentStep];
    return key ? formData[key] : '';
  };

  const setCurrentFieldValue = (value: string) => {
    const map: Record<number, keyof FormData> = {
      0: 'brand',
      1: 'condition',
      2: 'model',
      3: 'trim',
      4: 'dealerships',
      5: 'contact',
      6: 'name',
      7: 'emailPhone',
      8: 'city',
      9: 'privacy',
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

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const now = new Date();
      const ref = `VF-${now.getTime().toString(36).toUpperCase()}`;
      setRequestRef(ref);
      setSubmittedAt(now.toLocaleString('fr-CA'));

      // Build mock history for email generation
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

      // Extract email from combined field
      const email = extractEmailFromCombined(formData.emailPhone || '');

      // Generate email content
      const emailDealerSubject = generateDealerEmailSubject(mockHistory as any, 'fr');
      const emailDealerBody = generateDealerEmailBody(mockHistory as any, 'fr');

      // Send to Make.com webhook
      const payload = {
        message: `Vehicle form submission from ${formData.name}`,
        response: `Vehicle request: ${formData.brand} ${formData.model} (${formData.condition})`,
        timestamp: now.toISOString(),
        conversationId: `vehicle_form_${now.getTime()}`,
        requestRef: ref,
        email: email || 'no-email-provided@placeholder.com',
        fullHistory: mockHistory,
        emailDealerSubject,
        emailDealerBody,
        formType: 'vehicle-consultation',
        vehicleData: formData,
      };

      await sendToMakeWebhook(payload);

      // Save to database (optional, non-blocking)
      const databaseSave = saveVehicleSubmission(formData, ref);
      const dbResult = await databaseSave.catch((err) => {
        console.warn('Database save failed, but continuing:', err);
        return null;
      });

      if (dbResult) {
        console.log('✅ Submission saved to database with ID:', dbResult.id);
      }

      setSubmitStatus('success');
    } catch (e) {
      console.error('Form submission error:', e);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setShowThankYou(true);
      handleSubmit();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const resetForm = () => {
    setFormData({
      brand: '',
      condition: '',
      model: '',
      trim: '',
      dealerships: '',
      contact: '',
      name: '',
      emailPhone: '',
      city: '',
      privacy: '',
    });
    setCurrentStep(0);
    setShowThankYou(false);
    setSubmitStatus('idle');
    try { localStorage.removeItem('vehicleFormData'); } catch {}
  };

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
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Demande Soumise avec Succès !</h1>
              <div className="flex items-center justify-center gap-3 text-sm text-gray-500 mb-4">
                <span className="px-2 py-1 bg-gray-100 rounded-md">
                  Référence: <span className="font-mono font-medium text-gray-800">{requestRef || '—'}</span>
                </span>
                <span>•</span>
                <span>Soumis le {submittedAt || new Date().toLocaleString('fr-CA')}</span>
              </div>
              <p className="text-lg text-gray-600 mb-6">
                Nous prenons en charge votre demande et contactons les concessionnaires pour vous. Vous recevrez les meilleures offres dans les 24-48 heures.
              </p>
            </div>
            <div className="bg-gray-50 rounded-xl p-6 mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Récapitulatif</h2>
              <div className="rounded-lg border bg-white p-4 mb-6">
                <p className="text-2xl font-bold text-gray-900">{formData.brand} {formData.model} {formData.trim} ({formData.condition})</p>
                <p className="text-gray-600 mt-2">{formData.dealerships} concessionnaires · {formData.city}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 hidden">
                <div className="flex justify-between"><span className="text-gray-700 font-medium">Marque :</span><span className="text-gray-900">{formData.brand}</span></div>
                <div className="flex justify-between"><span className="text-gray-700 font-medium">État :</span><span className="text-gray-900">{formData.condition}</span></div>
                <div className="flex justify-between"><span className="text-gray-700 font-medium">Modèle :</span><span className="text-gray-900">{formData.model}</span></div>
                <div className="flex justify-between"><span className="text-gray-700 font-medium">Finition :</span><span className="text-gray-900">{formData.trim}</span></div>
                <div className="flex justify-between"><span className="text-gray-700 font-medium">Concessionnaires :</span><span className="text-gray-900">{formData.dealerships}</span></div>
                <div className="flex justify-between"><span className="text-gray-700 font-medium">Contact :</span><span className="text-gray-900">{formData.contact}</span></div>
                <div className="flex justify-between"><span className="text-gray-700 font-medium">Nom :</span><span className="text-gray-900">{formData.name}</span></div>
                <div className="flex justify-between"><span className="text-gray-700 font-medium">Courriel/Téléphone :</span><span className="text-gray-900">{formData.emailPhone}</span></div>
                <div className="flex justify-between"><span className="text-gray-700 font-medium">Ville :</span><span className="text-gray-900">{formData.city}</span></div>
                <div className="flex justify-between"><span className="text-gray-700 font-medium">Confidentialité :</span><span className="text-gray-900">{formData.privacy}</span></div>
              </div>
            </div>
            <div className="text-center">
              <button onClick={resetForm} className="px-8 py-4 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-all duration-300 transform hover:scale-105">Nouvelle Demande</button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 p-4 rounded-full">
              <Car className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 bg-gradient-to-r from-blue-600 via-indigo-700 to-purple-800 bg-clip-text text-transparent">Formulaire de Véhicule</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-4">Remplissez ce formulaire pour que Sam trouve les meilleures offres pour votre véhicule</p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Étape {Math.min(currentStep + 1, steps.length)} sur {steps.length}</span>
            <span>{Math.round((Math.min(currentStep + 1, steps.length) / steps.length) * 100)}% complété</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-gradient-to-r from-blue-600 via-indigo-700 to-purple-800 h-2 rounded-full transition-all duration-300" style={{ width: `${(Math.min(currentStep + 1, steps.length) / steps.length) * 100}%` }} />
          </div>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="p-8">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{steps[currentStep].question}</h2>
            </div>

            {/* Buttons steps */}
            {steps[currentStep].type === 'buttons' ? (
              <div className={`gap-2 ${currentStep === 1 || currentStep === 5 || currentStep === 9 ? 'flex justify-center gap-2 flex-wrap' : 'grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'}`}>
                {currentStep === 0 ? (
                  manufacturers.map((m) => (
                    <button key={m} onClick={() => selectAndNext(m)} className={`px-2 py-2 text-xs sm:text-sm border rounded-lg transition-colors ${getCurrentFieldValue() === m ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300 hover:bg-blue-50'}`}>{m}</button>
                  ))
                ) : currentStep === 2 ? (
                  formData.brand ? (
                    getModelsForMake(formData.brand).map((model) => (
                      <button key={model} onClick={() => selectAndNext(model)} className={`px-2 py-2 text-xs sm:text-sm border rounded-lg transition-colors ${getCurrentFieldValue() === model ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300 hover:bg-blue-50'}`}>{model}</button>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500 col-span-full">
                      <Car size={48} className="mx-auto mb-4 opacity-50" />
                      <p>Veuillez d'abord sélectionner une marque</p>
                      <button onClick={() => setCurrentStep(0)} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">Sélectionner la marque</button>
                    </div>
                  )
                ) : (
                  steps[currentStep].options?.map((option) => (
                    <button key={option} onClick={() => selectAndNext(option)} className={`px-3 py-2 sm:px-4 sm:py-3 text-sm sm:text-base border rounded-lg transition-colors ${currentStep === 1 ? 'min-w-[100px] sm:min-w-[150px] text-base sm:text-xl font-medium border-2 rounded-xl shadow-lg' : ''} ${getCurrentFieldValue() === option ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300 hover:bg-blue-50'}`}>{option}</button>
                  ))
                )}
              </div>
            ) : currentStep === 2 && !formData.brand ? (
              <div className="text-center py-8 text-gray-500">
                <Car size={48} className="mx-auto mb-4 opacity-50" />
                <p>Veuillez d'abord sélectionner une marque</p>
                <button onClick={() => setCurrentStep(0)} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">Sélectionner la marque</button>
              </div>
            ) : currentStep === 4 ? (
              <div>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 mb-4">
                  {['5', '10', '20', '50', '100'].map((count) => (
                    <button key={count} onClick={() => selectAndNext(count)} className={`px-2 py-2 text-sm border rounded-lg transition-colors ${getCurrentFieldValue() === count ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300 hover:bg-blue-50'}`}>{count}</button>
                  ))}
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-3">Vous préférez un autre nombre ? Entrez-le manuellement :</p>
                  <input type="number" value={getCurrentFieldValue()} onChange={(e) => setCurrentFieldValue(e.target.value)} placeholder="Entrez le nombre de concessionnaires..." min={1} max={100} className="w-full max-w-md mx-auto px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors" />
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
                  <p className="text-sm text-gray-600 mb-3">Vous ne trouvez pas votre finition ? Entrez-la manuellement :</p>
                  <input type="text" value={getCurrentFieldValue()} onChange={(e) => setCurrentFieldValue(e.target.value)} placeholder="Entrez la finition exactement..." className="w-full max-w-md mx-auto px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors" />
                </div>
              </div>
            ) : currentStep === 3 && (!formData.brand || !formData.model) ? (
              <div className="text-center py-8 text-gray-500">
                <Car size={48} className="mx-auto mb-4 opacity-50" />
                <p>Veuillez d'abord sélectionner une marque et un modèle</p>
              </div>
            ) : currentStep === 8 ? (
              <div>
                <select value={getCurrentFieldValue()} onChange={(e) => setCurrentFieldValue(e.target.value)} className="w-full px-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors text-lg bg-white">
                  <option value="">Sélectionnez votre ville</option>
                  {quebecCities.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
            ) : (
              currentStep === 7 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="vf-email" className="block text-sm font-medium text-gray-700 mb-2">Adresse courriel *</label>
                    <input id="vf-email" type="email" value={formData.emailPhone.split(' et ')[0] || ''} onChange={(e) => {
                      const phone = formData.emailPhone.split(' et ')[1] || '';
                      const newValue = phone ? `${e.target.value} et ${phone}` : e.target.value;
                      setCurrentFieldValue(newValue);
                    }} placeholder="votre@email.com" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Numéro de téléphone *</label>
                    <input id="vf-phone" type="tel" value={formData.emailPhone.split(' et ')[1] || ''} onChange={(e) => {
                      const email = formData.emailPhone.split(' et ')[0] || '';
                      const newValue = email ? `${email} et ${e.target.value}` : e.target.value;
                      setCurrentFieldValue(newValue);
                    }} placeholder="(514) 123-4567" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors" />
                  </div>
                </div>
              ) : (
                <input type={steps[currentStep].type} value={getCurrentFieldValue()} onChange={(e) => setCurrentFieldValue(e.target.value)} placeholder={steps[currentStep].placeholder} className="w-full px-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors text-lg" />
              )
            )}

            {/* Custom model input on step 3 */}
            {currentStep === 2 && formData.brand && (
              <div className="mt-6 text-center">
                <p className="text-sm text-gray-600 mb-3">Vous ne trouvez pas votre modèle ? Entrez-le manuellement :</p>
                <input type="text" value={getCurrentFieldValue()} onChange={(e) => setCurrentFieldValue(e.target.value)} placeholder="Entrez le modèle exactement..." className="w-full max-w-md mx-auto px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors" />
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between mt-8">
              <button onClick={handlePrevious} disabled={currentStep === 0} className="flex items-center gap-1 sm:gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-gray-600 text-white text-sm sm:text-base rounded-xl hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"><ArrowLeft size={18} className="sm:w-5 sm:h-5" /><span className="hidden sm:inline">Précédent</span><span className="sm:hidden">Retour</span></button>
              <button onClick={handleNext} disabled={!isStepValid()} className="flex items-center gap-1 sm:gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-blue-600 via-indigo-700 to-purple-800 text-white text-sm sm:text-base rounded-xl hover:from-blue-700 hover:via-indigo-800 hover:to-purple-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300">{currentStep === steps.length - 1 ? (<><Send size={18} className="sm:w-5 sm:h-5" />Soumettre</>) : (<><span className="hidden sm:inline">Suivant</span><span className="sm:hidden">Suivant</span><ArrowRight size={18} className="sm:w-5 sm:h-5" /></>)}</button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default VehicleForm;