import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Shield,
  Lock,
  Eye,
  Database,
  UserCheck,
  FileText,
  Mail,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { Footer } from './Footer';

export function Privacy() {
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
        title: "Privacy Policy",
        subtitle: "Your privacy is our priority",
        lastUpdated: "Last updated: January 2025"
      },
      intro: {
        text: "At Sam AI Auto Expert, we are committed to protecting your personal information. This policy explains how we collect, use, and safeguard your data when you use our vehicle brokerage service."
      },
      sections: [
        {
          icon: Database,
          title: "Information We Collect",
          items: [
            "Contact information (name, email, phone number)",
            "Location information (city of residence)",
            "Vehicle preferences (brand, model, trim level, new/used)",
            "Communication preferences",
            "Privacy preferences for dealership contact"
          ]
        },
        {
          icon: Eye,
          title: "How We Use Your Information",
          items: [
            "To contact dealerships on your behalf and request quotes",
            "To communicate offers and updates to you",
            "To improve our service and user experience",
            "To provide customer support",
            "To comply with legal obligations"
          ]
        },
        {
          icon: UserCheck,
          title: "Your Privacy Choices",
          description: "You have control over how your information is shared:",
          items: [
            "Option A: Share your contact info with winning dealerships only - Your information is only shared after you choose to proceed with a specific dealership.",
            "Option B: Sam relays everything - Your personal information remains completely private. Sam acts as an intermediary for all communications."
          ]
        },
        {
          icon: Lock,
          title: "Data Security",
          items: [
            "We use industry-standard encryption to protect your data",
            "Access to personal information is restricted to authorized personnel",
            "We regularly review and update our security practices",
            "Data is stored securely in compliance with Canadian privacy laws"
          ]
        },
        {
          icon: FileText,
          title: "Data Retention",
          items: [
            "Active requests: Data is retained for the duration of your vehicle search",
            "Completed requests: Contact information may be retained for up to 2 years for follow-up service",
            "You can request deletion of your data at any time"
          ]
        },
        {
          icon: Shield,
          title: "Your Rights",
          items: [
            "Access: Request a copy of your personal data",
            "Correction: Update or correct inaccurate information",
            "Deletion: Request removal of your data from our systems",
            "Portability: Receive your data in a portable format",
            "Withdraw consent: Opt out of communications at any time"
          ]
        }
      ],
      dealerships: {
        title: "Information Shared with Dealerships",
        description: "When you choose to share your information with dealerships, we may provide:",
        items: [
          "Your name and contact information (based on your privacy preference)",
          "Vehicle specifications you're looking for",
          "Your preferred contact method",
          "Your city/region for inventory matching"
        ],
        note: "We never sell your information to third parties or use it for purposes unrelated to your vehicle search."
      },
      cookies: {
        title: "Cookies and Local Storage",
        description: "We use minimal tracking to improve your experience:",
        items: [
          "Language preferences are stored locally",
          "Form progress is saved to prevent data loss",
          "No third-party advertising cookies are used"
        ]
      },
      contact: {
        title: "Contact Us About Privacy",
        description: "If you have questions about this privacy policy or want to exercise your rights, contact us:",
        email: "privacy@sam-auto-ai.com"
      },
      changes: {
        title: "Changes to This Policy",
        description: "We may update this privacy policy from time to time. We will notify you of any significant changes by posting the new policy on this page and updating the \"Last updated\" date."
      }
    },
    fr: {
      hero: {
        title: "Politique de Confidentialite",
        subtitle: "Votre vie privee est notre priorite",
        lastUpdated: "Derniere mise a jour : Janvier 2025"
      },
      intro: {
        text: "Chez Sam Expert Auto IA, nous nous engageons a proteger vos informations personnelles. Cette politique explique comment nous collectons, utilisons et protegeons vos donnees lorsque vous utilisez notre service de courtage automobile."
      },
      sections: [
        {
          icon: Database,
          title: "Informations que nous collectons",
          items: [
            "Coordonnees (nom, courriel, numero de telephone)",
            "Informations de localisation (ville de residence)",
            "Preferences de vehicule (marque, modele, niveau de finition, neuf/usage)",
            "Preferences de communication",
            "Preferences de confidentialite pour le contact avec les concessionnaires"
          ]
        },
        {
          icon: Eye,
          title: "Comment nous utilisons vos informations",
          items: [
            "Pour contacter les concessionnaires en votre nom et demander des soumissions",
            "Pour vous communiquer les offres et mises a jour",
            "Pour ameliorer notre service et l'experience utilisateur",
            "Pour fournir un support client",
            "Pour respecter les obligations legales"
          ]
        },
        {
          icon: UserCheck,
          title: "Vos choix de confidentialite",
          description: "Vous avez le controle sur le partage de vos informations :",
          items: [
            "Option A : Partager vos informations avec les concessionnaires gagnants seulement - Vos informations ne sont partagees qu'apres votre choix de proceder avec un concessionnaire specifique.",
            "Option B : Sam relaie tout - Vos informations personnelles restent completement privees. Sam agit comme intermediaire pour toutes les communications."
          ]
        },
        {
          icon: Lock,
          title: "Securite des donnees",
          items: [
            "Nous utilisons un chiffrement aux normes de l'industrie pour proteger vos donnees",
            "L'acces aux informations personnelles est limite au personnel autorise",
            "Nous revisons et mettons a jour regulierement nos pratiques de securite",
            "Les donnees sont stockees de maniere securisee conformement aux lois canadiennes sur la vie privee"
          ]
        },
        {
          icon: FileText,
          title: "Conservation des donnees",
          items: [
            "Demandes actives : Les donnees sont conservees pendant la duree de votre recherche de vehicule",
            "Demandes completees : Les coordonnees peuvent etre conservees jusqu'a 2 ans pour le service de suivi",
            "Vous pouvez demander la suppression de vos donnees a tout moment"
          ]
        },
        {
          icon: Shield,
          title: "Vos droits",
          items: [
            "Acces : Demander une copie de vos donnees personnelles",
            "Correction : Mettre a jour ou corriger les informations inexactes",
            "Suppression : Demander la suppression de vos donnees de nos systemes",
            "Portabilite : Recevoir vos donnees dans un format portable",
            "Retrait du consentement : Se desabonner des communications a tout moment"
          ]
        }
      ],
      dealerships: {
        title: "Informations partagees avec les concessionnaires",
        description: "Lorsque vous choisissez de partager vos informations avec les concessionnaires, nous pouvons fournir :",
        items: [
          "Votre nom et vos coordonnees (selon votre preference de confidentialite)",
          "Les specifications du vehicule que vous recherchez",
          "Votre methode de contact preferee",
          "Votre ville/region pour la correspondance d'inventaire"
        ],
        note: "Nous ne vendons jamais vos informations a des tiers et ne les utilisons pas a des fins non liees a votre recherche de vehicule."
      },
      cookies: {
        title: "Cookies et stockage local",
        description: "Nous utilisons un suivi minimal pour ameliorer votre experience :",
        items: [
          "Les preferences de langue sont stockees localement",
          "La progression du formulaire est sauvegardee pour prevenir la perte de donnees",
          "Aucun cookie publicitaire tiers n'est utilise"
        ]
      },
      contact: {
        title: "Nous contacter concernant la confidentialite",
        description: "Si vous avez des questions sur cette politique de confidentialite ou souhaitez exercer vos droits, contactez-nous :",
        email: "confidentialite@sam-auto-ia.com"
      },
      changes: {
        title: "Modifications de cette politique",
        description: "Nous pouvons mettre a jour cette politique de confidentialite de temps en temps. Nous vous informerons de tout changement significatif en publiant la nouvelle politique sur cette page et en mettant a jour la date de \"Derniere mise a jour\"."
      }
    }
  };

  const c = content[language];

  return (
    <div className="h-[calc(100vh-4rem)] bg-gray-50 overflow-y-auto">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Shield className="w-16 h-16 mx-auto mb-6 text-blue-200" />
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">
            {c.hero.title}
          </h1>
          <p className="text-xl text-blue-100 mb-2">
            {c.hero.subtitle}
          </p>
          <p className="text-blue-200 text-sm">
            {c.hero.lastUpdated}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Introduction */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 mb-8">
          <p className="text-lg text-gray-700 leading-relaxed">
            {c.intro.text}
          </p>
        </div>

        {/* Main Sections */}
        <div className="space-y-8">
          {c.sections.map((section, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100"
            >
              <div className="flex items-start gap-4 mb-6">
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                  <section.icon className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 pt-2">
                  {section.title}
                </h2>
              </div>
              {section.description && (
                <p className="text-gray-600 mb-4">{section.description}</p>
              )}
              <ul className="space-y-3">
                {section.items.map((item, itemIndex) => (
                  <li key={itemIndex} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Dealerships Section */}
        <div className="bg-blue-50 rounded-2xl p-8 border border-blue-100 mt-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {c.dealerships.title}
          </h2>
          <p className="text-gray-600 mb-4">{c.dealerships.description}</p>
          <ul className="space-y-2 mb-6">
            {c.dealerships.items.map((item, index) => (
              <li key={index} className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                <span className="text-gray-700">{item}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-start gap-3 bg-white rounded-lg p-4 border border-blue-200">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-gray-700 font-medium">{c.dealerships.note}</p>
          </div>
        </div>

        {/* Cookies Section */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 mt-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {c.cookies.title}
          </h2>
          <p className="text-gray-600 mb-4">{c.cookies.description}</p>
          <ul className="space-y-2">
            {c.cookies.items.map((item, index) => (
              <li key={index} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <span className="text-gray-700">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Section */}
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 text-white mt-8">
          <div className="flex items-center gap-4 mb-4">
            <Mail className="w-8 h-8 text-blue-400" />
            <h2 className="text-2xl font-bold">{c.contact.title}</h2>
          </div>
          <p className="text-gray-300 mb-4">{c.contact.description}</p>
          <a
            href={`mailto:${c.contact.email}`}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            <Mail className="w-5 h-5" />
            {c.contact.email}
          </a>
        </div>

        {/* Changes Section */}
        <div className="bg-gray-100 rounded-2xl p-8 mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-3">
            {c.changes.title}
          </h2>
          <p className="text-gray-600">
            {c.changes.description}
          </p>
        </div>
      </div>

      <Footer language={language} />
    </div>
  );
}
