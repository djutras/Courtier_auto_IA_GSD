import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Car,
  MessageSquare,
  Search,
  Send,
  Trophy,
  Shield,
  Clock,
  DollarSign,
  CheckCircle,
  Users,
  Zap,
  ArrowRight
} from 'lucide-react';
import { Footer } from './Footer';

export function HowItWorks() {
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

  const content = {
    en: {
      hero: {
        title: "How Sam Works",
        subtitle: "Your AI-powered auto broker that negotiates the best deals for you",
        description: "Sam contacts multiple dealerships on your behalf, compares offers, and helps you get the lowest price without the hassle of traditional car shopping."
      },
      steps: {
        title: "Simple 4-Step Process",
        items: [
          {
            icon: Car,
            title: "Tell Us What You Want",
            description: "Fill out our quick form with your desired vehicle: brand, model, trim level, and whether you want new or used."
          },
          {
            icon: Send,
            title: "Sam Contacts Dealerships",
            description: "Our AI broker reaches out to multiple dealerships in your area, requesting competitive quotes on your behalf."
          },
          {
            icon: Search,
            title: "Compare Offers",
            description: "Sam collects and compares all the offers received, identifying the best deals based on price, terms, and availability."
          },
          {
            icon: Trophy,
            title: "Get the Best Deal",
            description: "You receive a summary of the best offers and can choose which dealership to work with. No pressure, no hidden fees."
          }
        ]
      },
      benefits: {
        title: "Why Choose Sam?",
        items: [
          {
            icon: Clock,
            title: "Save Time",
            description: "No more visiting multiple dealerships or spending hours on the phone. Sam does all the work for you."
          },
          {
            icon: DollarSign,
            title: "Save Money",
            description: "By creating competition between dealerships, Sam helps you secure prices you wouldn't get negotiating alone."
          },
          {
            icon: Shield,
            title: "Privacy Protected",
            description: "Choose how much information to share with dealerships. Sam can relay all communications if you prefer anonymity."
          },
          {
            icon: Users,
            title: "No Pressure",
            description: "Review offers at your own pace. No pushy salespeople, no awkward negotiations."
          }
        ]
      },
      cta: {
        title: "Ready to Find Your Perfect Car?",
        description: "Start your search now and let Sam negotiate the best deal for you.",
        button: "Start Now"
      },
      faq: {
        title: "Frequently Asked Questions",
        items: [
          {
            question: "Is Sam really free?",
            answer: "Yes! Sam is completely free for car buyers. We may receive a referral fee from dealerships, but this never affects the price you pay."
          },
          {
            question: "How many dealerships does Sam contact?",
            answer: "You choose! We recommend 3-100 dealerships for the best competitive pricing, but you can specify any number you're comfortable with."
          },
          {
            question: "Can I stay anonymous?",
            answer: "Absolutely. You can choose to have Sam relay all communications, keeping your personal information private until you're ready to proceed."
          },
          {
            question: "How quickly do I get responses?",
            answer: "Most dealerships respond within 24-48 hours. Sam compiles all offers and presents them to you as they come in."
          }
        ]
      }
    },
    fr: {
      hero: {
        title: "Comment Sam Fonctionne",
        subtitle: "Votre courtier auto propulse par l'IA qui negocie les meilleures offres pour vous",
        description: "Sam contacte plusieurs concessionnaires en votre nom, compare les offres et vous aide a obtenir le prix le plus bas sans les tracas du magasinage automobile traditionnel."
      },
      steps: {
        title: "Processus Simple en 4 Etapes",
        items: [
          {
            icon: Car,
            title: "Dites-nous ce que vous voulez",
            description: "Remplissez notre formulaire rapide avec le vehicule desire : marque, modele, niveau de finition, et si vous voulez neuf ou usage."
          },
          {
            icon: Send,
            title: "Sam contacte les concessionnaires",
            description: "Notre courtier IA contacte plusieurs concessionnaires dans votre region, demandant des soumissions competitives en votre nom."
          },
          {
            icon: Search,
            title: "Comparez les offres",
            description: "Sam recueille et compare toutes les offres recues, identifiant les meilleures affaires selon le prix, les conditions et la disponibilite."
          },
          {
            icon: Trophy,
            title: "Obtenez la meilleure offre",
            description: "Vous recevez un resume des meilleures offres et pouvez choisir avec quel concessionnaire travailler. Sans pression, sans frais caches."
          }
        ]
      },
      benefits: {
        title: "Pourquoi Choisir Sam?",
        items: [
          {
            icon: Clock,
            title: "Gagnez du temps",
            description: "Plus besoin de visiter plusieurs concessionnaires ou de passer des heures au telephone. Sam fait tout le travail pour vous."
          },
          {
            icon: DollarSign,
            title: "Economisez de l'argent",
            description: "En creant une competition entre les concessionnaires, Sam vous aide a obtenir des prix que vous n'auriez pas en negociant seul."
          },
          {
            icon: Shield,
            title: "Confidentialite protegee",
            description: "Choisissez combien d'informations partager avec les concessionnaires. Sam peut relayer toutes les communications si vous preferez l'anonymat."
          },
          {
            icon: Users,
            title: "Sans pression",
            description: "Examinez les offres a votre rythme. Pas de vendeurs insistants, pas de negociations embarrassantes."
          }
        ]
      },
      cta: {
        title: "Pret a trouver votre voiture parfaite?",
        description: "Commencez votre recherche maintenant et laissez Sam negocier la meilleure offre pour vous.",
        button: "Commencer"
      },
      faq: {
        title: "Questions Frequemment Posees",
        items: [
          {
            question: "Sam est-il vraiment gratuit?",
            answer: "Oui! Sam est entierement gratuit pour les acheteurs de voitures. Nous pouvons recevoir des frais de reference des concessionnaires, mais cela n'affecte jamais le prix que vous payez."
          },
          {
            question: "Combien de concessionnaires Sam contacte-t-il?",
            answer: "Vous choisissez! Nous recommandons 3-100 concessionnaires pour les meilleurs prix competitifs, mais vous pouvez specifier n'importe quel nombre avec lequel vous etes a l'aise."
          },
          {
            question: "Puis-je rester anonyme?",
            answer: "Absolument. Vous pouvez choisir de faire relayer toutes les communications par Sam, gardant vos informations personnelles privees jusqu'a ce que vous soyez pret a continuer."
          },
          {
            question: "A quelle vitesse recois-je des reponses?",
            answer: "La plupart des concessionnaires repondent dans les 24-48 heures. Sam compile toutes les offres et vous les presente au fur et a mesure qu'elles arrivent."
          }
        ]
      }
    }
  };

  const c = content[language];

  return (
    <div className="h-[calc(100vh-4rem)] bg-gray-50 overflow-y-auto">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
            {c.hero.title}
          </h1>
          <p className="text-xl sm:text-2xl text-blue-100 mb-4 max-w-3xl mx-auto">
            {c.hero.subtitle}
          </p>
          <p className="text-lg text-blue-200 max-w-2xl mx-auto">
            {c.hero.description}
          </p>
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-gray-900 mb-16">
            {c.steps.title}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {c.steps.items.map((step, index) => (
              <div key={index} className="relative">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 h-full border border-blue-100 hover:shadow-lg transition-shadow">
                  <div className="bg-gradient-to-br from-blue-500 to-indigo-600 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
                    <step.icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="absolute -top-4 -left-4 bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {step.title}
                  </h3>
                  <p className="text-gray-600">
                    {step.description}
                  </p>
                </div>
                {index < c.steps.items.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                    <ArrowRight className="w-8 h-8 text-blue-300" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 sm:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-gray-900 mb-16">
            {c.benefits.title}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {c.benefits.items.map((benefit, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow border border-gray-100 flex gap-6"
              >
                <div className="bg-gradient-to-br from-green-400 to-emerald-500 w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0">
                  <benefit.icon className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {benefit.title}
                  </h3>
                  <p className="text-gray-600">
                    {benefit.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-gray-900 mb-16">
            {c.faq.title}
          </h2>
          <div className="space-y-6">
            {c.faq.items.map((faq, index) => (
              <div
                key={index}
                className="bg-gray-50 rounded-xl p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-blue-500 flex-shrink-0 mt-0.5" />
                  {faq.question}
                </h3>
                <p className="text-gray-600 ml-9">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-24 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Zap className="w-16 h-16 mx-auto mb-6 text-yellow-300" />
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            {c.cta.title}
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            {c.cta.description}
          </p>
          <a
            href="/hybrid"
            className="inline-flex items-center gap-2 bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-colors shadow-lg"
          >
            {c.cta.button}
            <ArrowRight className="w-5 h-5" />
          </a>
        </div>
      </section>

      <Footer language={language} />
    </div>
  );
}
