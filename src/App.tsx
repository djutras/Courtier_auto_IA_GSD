import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Chat } from './components/Chat';
import { Inscription } from './components/Inscription';
import { WebhookTest } from './components/WebhookTest';
import { AutomatedChatTest } from './components/AutomatedChatTest';
import { Navigation } from './components/Navigation';
import { VehicleForm } from './components/VehicleForm';
import { HybridPage } from './components/HybridPage';
import { EmailsDashboard } from './components/EmailsDashboard';
import { SubmissionsDashboard } from './components/SubmissionsDashboard';
import { PasswordProtected } from './components/PasswordProtected';
import { HowItWorks } from './components/HowItWorks';
import { Privacy } from './components/Privacy';
import { Contact } from './components/Contact';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 overflow-auto">
        <Navigation />
        <Routes>
          <Route path="/" element={<Navigate to="/hybrid" replace />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/inscription" element={<Inscription />} />
          <Route path="/webhook-test" element={<WebhookTest />} />
          <Route path="/automated-test" element={<PasswordProtected><AutomatedChatTest /></PasswordProtected>} />
          <Route path="/vehicle-form" element={<VehicleForm />} />
          <Route path="/hybrid" element={<HybridPage />} />
          <Route path="/emails" element={<EmailsDashboard />} />
          <Route path="/submissions" element={<PasswordProtected><SubmissionsDashboard /></PasswordProtected>} />
          {/* How It Works / Fonctionnement pages */}
          <Route path="/en/how-it-works" element={<HowItWorks />} />
          <Route path="/fr/fonctionnement" element={<HowItWorks />} />
          {/* Privacy / Confidentialite pages */}
          <Route path="/en/privacy" element={<Privacy />} />
          <Route path="/fr/confidentialite" element={<Privacy />} />
          {/* Contact pages */}
          <Route path="/en/contact" element={<Contact />} />
          <Route path="/fr/contact" element={<Contact />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;