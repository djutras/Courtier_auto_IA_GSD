import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, Car, Menu, X, Phone, Languages } from 'lucide-react';

export function Navigation() {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem('appLanguage') || 'fr';
    } catch {
      return 'fr';
    }
  });

  // Listen for language changes
  useEffect(() => {
    const handleLanguageChange = () => {
      try {
        setLanguage(localStorage.getItem('appLanguage') || 'fr');
      } catch {}
    };
    window.addEventListener('languageChange', handleLanguageChange);
    window.addEventListener('storage', handleLanguageChange);
    return () => {
      window.removeEventListener('languageChange', handleLanguageChange);
      window.removeEventListener('storage', handleLanguageChange);
    };
  }, []);

  const isActive = (path: string) => location.pathname === path;

  const handleLanguageChange = (newLang: 'fr' | 'en') => {
    setLanguage(newLang);
    try {
      localStorage.setItem('appLanguage', newLang);
      window.dispatchEvent(new Event('languageChange'));
    } catch {}
  };

  const navLinks = [
    { to: '/hybrid', icon: Car, label: language === 'fr' ? 'Formulaire' : 'Form' },
    { to: '/chat', icon: MessageCircle, label: 'Chat' },
    { to: language === 'fr' ? '/fr/contact' : '/en/contact', icon: Phone, label: 'Contact' },
  ];

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/hybrid" className="flex items-center gap-2 text-lg sm:text-xl font-bold text-blue-600">
              <Car size={24} />
              <span className="hidden sm:inline">{language === 'fr' ? 'Sam, Courtier Auto IA' : 'Sam, AI Auto Broker'}</span>
              <span className="sm:hidden">Sam Auto</span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-4 lg:space-x-8">
            {navLinks.map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(to)
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            ))}

            {/* Language Selector */}
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 ml-4">
              <button
                onClick={() => handleLanguageChange('fr')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  language === 'fr'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                FR
              </button>
              <button
                onClick={() => handleLanguageChange('en')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  language === 'en'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                EN
              </button>
            </div>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t py-2">
            {navLinks.map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 text-base font-medium transition-colors ${
                  isActive(to)
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Icon size={20} />
                {label}
              </Link>
            ))}

            {/* Mobile Language Selector */}
            <div className="flex items-center gap-2 px-4 py-3 border-t mt-2">
              <Languages size={20} className="text-gray-500" />
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => { handleLanguageChange('fr'); setIsMobileMenuOpen(false); }}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    language === 'fr'
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  FR
                </button>
                <button
                  onClick={() => { handleLanguageChange('en'); setIsMobileMenuOpen(false); }}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    language === 'en'
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}