import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  MessageSquare,
  Send,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  Headphones
} from 'lucide-react';
import { Footer } from './Footer';

export function Contact() {
  const location = useLocation();
  const isEnglishPath = location.pathname.includes('/en/');

  const [language, setLanguage] = useState<'en' | 'fr'>(() => {
    if (isEnglishPath) return 'en';
    try {
      const saved = localStorage.getItem('appLanguage');
      return (saved === 'en' || saved === 'fr') ? saved : 'fr';
    } catch {
      return 'fr';
    }
  });

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  useEffect(() => {
    const handleLanguageChange = () => {
      try {
        const saved = localStorage.getItem('appLanguage');
        if (saved === 'en' || saved === 'fr') {
          setLanguage(saved);
        }
      } catch {}
    };
    window.addEventListener('languageChange', handleLanguageChange);
    window.addEventListener('storage', handleLanguageChange);
    return () => {
      window.removeEventListener('languageChange', handleLanguageChange);
      window.removeEventListener('storage', handleLanguageChange);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('sending');

    // Simulate form submission (replace with actual API call)
    setTimeout(() => {
      setFormStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 1500);
  };

  const content = {
    en: {
      hero: {
        title: "Contact Us",
        subtitle: "We're here to help you find your perfect vehicle"
      },
      contactInfo: {
        title: "Get in Touch",
        description: "Have questions about Sam or need assistance? We're here to help!",
        items: [
          {
            icon: Mail,
            title: "Email",
            value: "support@sam-auto-ai.com",
            link: "mailto:support@sam-auto-ai.com",
            description: "For general inquiries"
          },
          {
            icon: Phone,
            title: "Phone",
            value: "1-800-SAM-AUTO",
            link: "tel:1-800-726-2886",
            description: "Monday to Friday, 9am - 6pm EST"
          },
          {
            icon: MapPin,
            title: "Location",
            value: "Montreal, Quebec, Canada",
            link: null,
            description: "Serving all of Quebec"
          }
        ]
      },
      form: {
        title: "Send Us a Message",
        description: "Fill out the form below and we'll get back to you as soon as possible.",
        fields: {
          name: { label: "Your Name", placeholder: "Enter your full name" },
          email: { label: "Email Address", placeholder: "your@email.com" },
          subject: { label: "Subject", placeholder: "How can we help you?" },
          message: { label: "Message", placeholder: "Tell us more about your question or concern..." }
        },
        submit: "Send Message",
        sending: "Sending...",
        success: "Message sent successfully! We'll get back to you soon.",
        error: "Failed to send message. Please try again."
      },
      faq: {
        title: "Quick Help",
        description: "Find quick answers to common questions",
        items: [
          {
            question: "How do I start searching for a vehicle?",
            answer: "Simply click 'Start Now' on our homepage and fill out the quick form with your vehicle preferences. Sam will handle the rest!"
          },
          {
            question: "Is the service really free?",
            answer: "Yes, Sam is completely free for car buyers. We receive referral fees from dealerships, but this never affects the price you pay."
          },
          {
            question: "How can I delete my data?",
            answer: "Contact us at privacy@sam-auto-ai.com to request deletion of your personal data. We'll process your request within 30 days."
          }
        ]
      },
      support: {
        title: "Need Immediate Help?",
        description: "Our support team is available to assist you with any urgent matters.",
        cta: "Start Chat with Sam"
      }
    },
    fr: {
      hero: {
        title: "Contactez-nous",
        subtitle: "Nous sommes la pour vous aider a trouver votre vehicule parfait"
      },
      contactInfo: {
        title: "Nous joindre",
        description: "Avez-vous des questions sur Sam ou besoin d'aide? Nous sommes la pour vous!",
        items: [
          {
            icon: Mail,
            title: "Courriel",
            value: "support@sam-auto-ia.com",
            link: "mailto:support@sam-auto-ia.com",
            description: "Pour les demandes generales"
          },
          {
            icon: Phone,
            title: "Telephone",
            value: "1-800-SAM-AUTO",
            link: "tel:1-800-726-2886",
            description: "Lundi au vendredi, 9h - 18h HNE"
          },
          {
            icon: MapPin,
            title: "Emplacement",
            value: "Montreal, Quebec, Canada",
            link: null,
            description: "Service partout au Quebec"
          }
        ]
      },
      form: {
        title: "Envoyez-nous un message",
        description: "Remplissez le formulaire ci-dessous et nous vous repondrons dans les plus brefs delais.",
        fields: {
          name: { label: "Votre nom", placeholder: "Entrez votre nom complet" },
          email: { label: "Adresse courriel", placeholder: "votre@courriel.com" },
          subject: { label: "Sujet", placeholder: "Comment pouvons-nous vous aider?" },
          message: { label: "Message", placeholder: "Dites-nous en plus sur votre question ou preoccupation..." }
        },
        submit: "Envoyer le message",
        sending: "Envoi en cours...",
        success: "Message envoye avec succes! Nous vous repondrons bientot.",
        error: "Echec de l'envoi du message. Veuillez reessayer."
      },
      faq: {
        title: "Aide rapide",
        description: "Trouvez des reponses rapides aux questions courantes",
        items: [
          {
            question: "Comment puis-je commencer a chercher un vehicule?",
            answer: "Cliquez simplement sur 'Commencer' sur notre page d'accueil et remplissez le formulaire rapide avec vos preferences de vehicule. Sam s'occupe du reste!"
          },
          {
            question: "Le service est-il vraiment gratuit?",
            answer: "Oui, Sam est entierement gratuit pour les acheteurs de voitures. Nous recevons des frais de reference des concessionnaires, mais cela n'affecte jamais le prix que vous payez."
          },
          {
            question: "Comment puis-je supprimer mes donnees?",
            answer: "Contactez-nous a confidentialite@sam-auto-ia.com pour demander la suppression de vos donnees personnelles. Nous traiterons votre demande dans les 30 jours."
          }
        ]
      },
      support: {
        title: "Besoin d'aide immediate?",
        description: "Notre equipe de support est disponible pour vous aider avec toute question urgente.",
        cta: "Demarrer le chat avec Sam"
      }
    }
  };

  const c = content[language];

  return (
    <div className="h-[calc(100vh-4rem)] bg-gray-50 overflow-y-auto">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Headphones className="w-16 h-16 mx-auto mb-6 text-blue-200" />
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">
            {c.hero.title}
          </h1>
          <p className="text-xl text-blue-100">
            {c.hero.subtitle}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {c.contactInfo.title}
            </h2>
            <p className="text-gray-600 mb-8">
              {c.contactInfo.description}
            </p>

            <div className="space-y-6">
              {c.contactInfo.items.map((item, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex items-start gap-4"
                >
                  <div className="bg-gradient-to-br from-blue-500 to-indigo-600 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{item.title}</h3>
                    {item.link ? (
                      <a
                        href={item.link}
                        className="text-blue-600 hover:text-blue-700 font-medium"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <p className="text-gray-900 font-medium">{item.value}</p>
                    )}
                    <p className="text-gray-500 text-sm mt-1">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Support CTA */}
            <div className="mt-8 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
              <div className="flex items-center gap-3 mb-3">
                <MessageSquare className="w-6 h-6 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">{c.support.title}</h3>
              </div>
              <p className="text-gray-600 mb-4">{c.support.description}</p>
              <a
                href="/chat"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                <MessageSquare className="w-5 h-5" />
                {c.support.cta}
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div>
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {c.form.title}
              </h2>
              <p className="text-gray-600 mb-6">
                {c.form.description}
              </p>

              {formStatus === 'success' ? (
                <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <p className="text-green-700 font-medium">{c.form.success}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {c.form.fields.name.label}
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder={c.form.fields.name.placeholder}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {c.form.fields.email.label}
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder={c.form.fields.email.placeholder}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {c.form.fields.subject.label}
                    </label>
                    <input
                      type="text"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder={c.form.fields.subject.placeholder}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {c.form.fields.message.label}
                    </label>
                    <textarea
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder={c.form.fields.message.placeholder}
                      rows={5}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                      required
                    />
                  </div>

                  {formStatus === 'error' && (
                    <div className="flex items-center gap-2 text-red-600 bg-red-50 px-4 py-3 rounded-lg">
                      <AlertCircle className="w-5 h-5" />
                      <span>{c.form.error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={formStatus === 'sending'}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {formStatus === 'sending' ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        {c.form.sending}
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        {c.form.submit}
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {c.faq.title}
            </h2>
            <p className="text-gray-600">
              {c.faq.description}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {c.faq.items.map((item, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
              >
                <div className="flex items-start gap-3 mb-3">
                  <HelpCircle className="w-6 h-6 text-blue-500 flex-shrink-0" />
                  <h3 className="font-semibold text-gray-900">{item.question}</h3>
                </div>
                <p className="text-gray-600 text-sm ml-9">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer language={language} />
    </div>
  );
}
