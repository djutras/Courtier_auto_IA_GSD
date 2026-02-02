import { Language } from '../services/openai';

type Message = { role: "user" | "assistant"; content: string };

interface VehicleProfile {
  brand?: string;
  newUsed?: string;
  model?: string;
  trim?: string;
  powertrain?: string;
  drivetrain?: string;
  options?: string;
  color?: string;
  payment?: string;
  termBudget?: string;
  tradeIn?: string;
  tradeInDetails?: string;
  dealerships?: string;
  contact?: string;
  emailPhone?: string;
  privacy?: string;
}

function extractVehicleProfile(history: Message[]): VehicleProfile {
  const profile: VehicleProfile = {};
  
  console.log('🔍 Starting extraction with history length:', history.length);
  console.log('📝 Full history:', history);
  
  // Strategy 1: Extract from the FINAL COMPLETE PROFILE (most reliable)
  const extractFromCompleteProfile = () => {
    // Look for the final complete profile that Sam shows before asking "Est-ce exact?" 
    // OR the final completion message with 🚀
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i].role === 'assistant') {
        const content = history[i].content;
        
        // Check if this is the final completion message
        if (content.includes('🚀') || content.includes('Parfait ! Je mets la pression')) {
          // Look for the previous complete profile in the same message or previous messages
          let profileContent = content;
          
          // If the 🚀 message doesn't contain the profile, look in previous messages
          if (!profileContent.includes('Voici votre profil complet')) {
            for (let j = i - 1; j >= 0; j--) {
              if (history[j].role === 'assistant' && 
                  history[j].content.includes('Voici votre profil complet')) {
                profileContent = history[j].content;
                break;
              }
            }
          }
          
          if (profileContent.includes('Voici votre profil complet')) {
            console.log('📋 Found complete profile from final message:', profileContent);
            extractProfileFields(profileContent);
            return; // Use this profile and stop looking
          }
        }
        
        // Also check for direct complete profile messages
        if (content.includes('Voici votre profil complet')) {
          console.log('📋 Found complete profile:', content);
          extractProfileFields(content);
          return; // Use this profile and stop looking
        }
      }
    }
  };
  
  const extractProfileFields = (completeProfile: string) => {
    // Extract each field from the complete profile
    const extractProfileField = (fieldName: string) => {
      const regex = new RegExp(`-\\s*${fieldName}\\s*:\\s*([^\\n]+)`, 'i');
      const match = completeProfile.match(regex);
      if (match && match[1].trim() !== '---' && match[1].trim() !== 'N/A') {
        return match[1].trim();
      }
      return null;
    };
    
    profile.brand = extractProfileField('Marque') || extractProfileField('Brand') || profile.brand;
    profile.newUsed = extractProfileField('Neuf ou usagé') || extractProfileField('New or used') || profile.newUsed;
    profile.model = extractProfileField('Modèle') || extractProfileField('Model') || profile.model;
    profile.trim = extractProfileField('Finition/Ensemble') || extractProfileField('Trim/Package') || profile.trim;
    profile.powertrain = extractProfileField('Groupe motopropulseur') || extractProfileField('Powertrain') || profile.powertrain;
    profile.drivetrain = extractProfileField('Transmission') || extractProfileField('Drivetrain') || profile.drivetrain;
    profile.options = extractProfileField('Options indispensables') || extractProfileField('Essential options') || profile.options;
    profile.color = extractProfileField('Couleurs préférées') || extractProfileField('Preferred colors') || profile.color;
    profile.payment = extractProfileField('Plan de paiement') || extractProfileField('Payment plan') || profile.payment;
    profile.termBudget = extractProfileField('Durée/Budget mensuel') || extractProfileField('Term/Monthly budget') || profile.termBudget;
    profile.tradeIn = extractProfileField('Véhicule à échanger') || extractProfileField('Trade-in vehicle') || profile.tradeIn;
    profile.tradeInDetails = extractProfileField('Détails véhicule échange') || extractProfileField('Trade-in details') || profile.tradeInDetails;
    profile.dealerships = extractProfileField('Nombre de concessionnaires') || extractProfileField('Number of dealerships') || profile.dealerships;
    profile.contact = extractProfileField('Contact préféré') || extractProfileField('Preferred contact') || profile.contact;
    profile.emailPhone = extractProfileField('Courriel') || extractProfileField('Email') || extractProfileField('Téléphone') || extractProfileField('Phone') || profile.emailPhone;
    profile.privacy = extractProfileField('Confidentialité') || extractProfileField('Privacy') || profile.privacy;
    
    console.log('📋 Extracted from complete profile:', profile);
  };
  
  // Strategy 1: Extract from the FINAL COMPLETE PROFILE (most reliable) - REMOVED DUPLICATE
  const extractFromCompleteProfile_old = () => {
    // Look for the final complete profile that Sam shows before asking "Est-ce exact?"
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i].role === 'assistant' && 
          history[i].content.includes('Voici votre profil complet')) {
        const completeProfile = history[i].content;
        console.log('📋 Found complete profile:', completeProfile);
        
        extractProfileFields(completeProfile);
        break; // Use the first (most recent) complete profile found
      }
    }
  };
  
  // Strategy 2: Sequential extraction from user messages
  const extractFromUserSequence = () => {
    const userMessages = history.filter(msg => msg.role === 'user').map(msg => msg.content.trim());
    console.log('👤 User messages sequence:', userMessages);
    
    // Based on the conversation flow, map user responses to fields
    if (userMessages.length >= 1 && !profile.brand) {
      profile.brand = userMessages[0]; // First message is always brand
    }
    
    if (userMessages.length >= 2 && !profile.newUsed) {
      const newUsedAnswer = userMessages[1].toLowerCase();
      if (newUsedAnswer === 'n' || newUsedAnswer === 'neuf' || newUsedAnswer === 'new') {
        profile.newUsed = 'Neuf';
      } else if (newUsedAnswer === 'u' || newUsedAnswer === 'usagé' || newUsedAnswer === 'used') {
        profile.newUsed = 'Usagé';
      }
    }
    
    if (userMessages.length >= 3 && !profile.model) {
      profile.model = userMessages[2]; // Third message is model
    }
    
    if (userMessages.length >= 4 && !profile.trim) {
      profile.trim = userMessages[3]; // Fourth message is trim
    }
    
    if (userMessages.length >= 5 && !profile.powertrain) {
      profile.powertrain = userMessages[4]; // Fifth message is powertrain
    }
    
    if (userMessages.length >= 6 && !profile.drivetrain) {
      profile.drivetrain = userMessages[5]; // Sixth message is drivetrain
    }
    
    if (userMessages.length >= 7 && !profile.options) {
      profile.options = userMessages[6]; // Seventh message is options
    }
    
    if (userMessages.length >= 8 && !profile.color) {
      profile.color = userMessages[7]; // Eighth message is color
    }
    
    if (userMessages.length >= 9 && !profile.payment) {
      profile.payment = userMessages[8]; // Ninth message is payment
    }
    
    if (userMessages.length >= 10 && !profile.termBudget && profile.payment?.toLowerCase().includes('financement')) {
      profile.termBudget = userMessages[9]; // Tenth message is term/budget if financing
    }
    
    // Find trade-in answer
    let tradeInIndex = profile.payment?.toLowerCase().includes('financement') ? 10 : 9;
    if (userMessages.length > tradeInIndex && !profile.tradeIn) {
      const tradeAnswer = userMessages[tradeInIndex].toLowerCase();
      if (tradeAnswer === 'o' || tradeAnswer === 'oui' || tradeAnswer === 'yes') {
        profile.tradeIn = 'Oui';
      } else if (tradeAnswer === 'n' || tradeAnswer === 'non' || tradeAnswer === 'no') {
        profile.tradeIn = 'Non';
      }
    }
    
    // Continue with other fields...
    let currentIndex = tradeInIndex + 1;
    
    // If trade-in is yes, next message is trade-in details
    if (profile.tradeIn === 'Oui' && userMessages.length > currentIndex && !profile.tradeInDetails) {
      profile.tradeInDetails = userMessages[currentIndex];
      currentIndex++;
    }
    
    // Next is number of dealerships
    if (userMessages.length > currentIndex && !profile.dealerships) {
      profile.dealerships = userMessages[currentIndex];
      currentIndex++;
    }
    
    // Next is contact preference
    if (userMessages.length > currentIndex && !profile.contact) {
      const contactAnswer = userMessages[currentIndex];
      // Handle case where user provided email instead of contact preference
      if (contactAnswer.includes('@')) {
        profile.emailPhone = contactAnswer;
        profile.contact = 'Courriel'; // Assume email preference if they provided email
      } else {
        profile.contact = contactAnswer;
      }
      currentIndex++;
    }
    
    // Next is email/phone
    if (userMessages.length > currentIndex && !profile.emailPhone) {
      profile.emailPhone = userMessages[currentIndex];
      currentIndex++;
    }
    
    // Next is privacy
    if (userMessages.length > currentIndex && !profile.privacy) {
      profile.privacy = userMessages[currentIndex];
      currentIndex++;
    }
    
    console.log('👤 Extracted from user sequence:', profile);
  };
  
  // Strategy 3: Question-Answer pattern matching
  const extractFromQuestionAnswerPairs = () => {
    for (let i = 0; i < history.length - 1; i++) {
      const question = history[i];
      const answer = history[i + 1];
      
      if (question.role === 'assistant' && answer.role === 'user') {
        const questionText = question.content.toLowerCase();
        const answerText = answer.content.trim();
        
        // Skip if answer is just "---" or empty
        if (!answerText || answerText === '---') continue;
        
        // Brand question
        if ((questionText.includes('marque') || questionText.includes('brand')) && !profile.brand) {
          profile.brand = answerText;
        }
        
        // New/Used question
        if ((questionText.includes('neuf') || questionText.includes('usagé') || questionText.includes('new') || questionText.includes('used')) && !profile.newUsed) {
          const lowerAnswer = answerText.toLowerCase();
          if (lowerAnswer === 'n' || lowerAnswer === 'neuf' || lowerAnswer === 'new') {
            profile.newUsed = 'Neuf';
          } else if (lowerAnswer === 'u' || lowerAnswer === 'usagé' || lowerAnswer === 'used') {
            profile.newUsed = 'Usagé';
          }
        }
        
        // Model question
        if ((questionText.includes('modèle') || questionText.includes('model')) && !profile.model) {
          profile.model = answerText;
        }
        
        // Trim question
        if ((questionText.includes('finition') || questionText.includes('trim') || questionText.includes('ensemble')) && !profile.trim) {
          profile.trim = answerText;
        }
        
        // Powertrain question
        if ((questionText.includes('motopropulseur') || questionText.includes('powertrain') || questionText.includes('groupe motopropulseur')) && !profile.powertrain) {
          profile.powertrain = answerText;
        }
        
        // Drivetrain question
        if ((questionText.includes('transmission') || questionText.includes('drivetrain')) && !profile.drivetrain) {
          profile.drivetrain = answerText;
        }
        
        // Options question
        if (questionText.includes('options') && !profile.options) {
          profile.options = answerText;
        }
        
        // Color question
        if ((questionText.includes('couleur') || questionText.includes('color')) && !profile.color) {
          profile.color = answerText;
        }
        
        // Payment question
        if ((questionText.includes('paiement') || questionText.includes('payment') || questionText.includes('plan de paiement')) && !profile.payment) {
          profile.payment = answerText;
        }
        
        // Budget question
        if ((questionText.includes('budget') || questionText.includes('durée') || questionText.includes('mois')) && !profile.termBudget) {
          profile.termBudget = answerText;
        }
        
        // Trade-in question
        if ((questionText.includes('échange') || questionText.includes('trade') || questionText.includes('échanger')) && !profile.tradeIn) {
          const lowerAnswer = answerText.toLowerCase();
          if (lowerAnswer === 'o' || lowerAnswer === 'oui' || lowerAnswer === 'yes') {
            profile.tradeIn = 'Oui';
          } else if (lowerAnswer === 'n' || lowerAnswer === 'non' || lowerAnswer === 'no') {
            profile.tradeIn = 'Non';
          }
        }
        
        // Trade-in details question
        if ((questionText.includes('année') || questionText.includes('marque') || questionText.includes('kilométrage') || questionText.includes('vin')) && questionText.includes('véhicule') && !profile.tradeInDetails) {
          profile.tradeInDetails = answerText;
        }
        
        // Dealerships question
        if ((questionText.includes('concessionnaires') || questionText.includes('dealerships') || questionText.includes('contacter')) && !profile.dealerships) {
          profile.dealerships = answerText;
        }
        
        // Contact question
        if ((questionText.includes('contacté') || questionText.includes('contact')) && !profile.contact) {
          // Handle case where user provided email instead of contact preference
          if (answerText.includes('@')) {
            profile.emailPhone = answerText;
            profile.contact = 'Courriel'; // Assume email preference if they provided email
          } else {
            profile.contact = answerText;
          }
        }
        
        // Email/Phone question
        if ((questionText.includes('courriel') || questionText.includes('email') || questionText.includes('téléphone') || questionText.includes('phone')) && !profile.emailPhone) {
          profile.emailPhone = answerText;
        }
        
        // Privacy question
        if ((questionText.includes('confidentialité') || questionText.includes('privacy') || questionText.includes('partager')) && !profile.privacy) {
          profile.privacy = answerText;
        }
      }
    }
    
    console.log('❓ Extracted from Q&A pairs:', profile);
  };
  
  // Apply all extraction strategies in order of reliability
  extractFromCompleteProfile(); // Most reliable - use first
  extractFromUserSequence();
  extractFromQuestionAnswerPairs();
  
  // Clean up and validate data
  const cleanProfile = (profile: VehicleProfile): VehicleProfile => {
    const cleaned: VehicleProfile = {};
    
    Object.entries(profile).forEach(([key, value]) => {
      if (value && value.trim() !== '' && value !== '---' && value !== 'N/A') {
        let cleanedValue = value.trim();
        
        // Additional mapping for common abbreviations
        if (key === 'newUsed') {
          if (cleanedValue === 'N') cleanedValue = 'Neuf';
          else if (cleanedValue === 'U') cleanedValue = 'Usagé';
        }
        
        if (key === 'tradeIn') {
          if (cleanedValue === 'O') cleanedValue = 'Oui';
          else if (cleanedValue === 'N') cleanedValue = 'Non';
        }
        
        if (key === 'privacy') {
          if (cleanedValue === 'A') cleanedValue = 'Partager avec concessionnaires gagnants seulement';
          else if (cleanedValue === 'B') cleanedValue = 'Ne pas partager - Sam relaie tout';
        }
        
        cleaned[key as keyof VehicleProfile] = cleanedValue;
      }
    });
    
    return cleaned;
  };
  
  const finalProfile = cleanProfile(profile);
  console.log('✅ Final cleaned profile:', finalProfile);
  
  return finalProfile;
}

export function generateDealerEmailSubject(history: Message[], language: Language): string {
  const profile = extractVehicleProfile(history);
  
  const vehicleDescription = `${profile.brand || 'Vehicle'} ${profile.model || ''}`.trim();
  const year = new Date().getFullYear();
  
  if (language === 'en') {
    return `Urgent Vehicle Quote Request - ${vehicleDescription} ${year} - Client Ready to Purchase`;
  } else {
    return `Demande urgente de soumission véhicule - ${vehicleDescription} ${year} - Client prêt à acheter`;
  }
}

export function generateDealerEmailBody(history: Message[], language: Language): string {
  const profile = extractVehicleProfile(history);
  const year = new Date().getFullYear();
  
  if (language === 'en') {
    return generateEnglishEmailBody(profile, year);
  } else {
    return generateFrenchEmailBody(profile, year);
  }
}

function generateEnglishEmailBody(profile: VehicleProfile, year: number): string {
  const vehicleDescription = `${year} ${profile.brand || 'Vehicle'} ${profile.model || ''}`.trim();
  
  // Helper function to get display value or fallback
  const getDisplayValue = (value: string | undefined, fallback: string = 'Not specified') => {
    if (!value || value.trim() === '' || value === '---') return fallback;
    return value.trim();
  };
  
  // Map values with proper translations
  const displayValues = {
    condition: profile.newUsed === 'Neuf' ? 'New' : 
               profile.newUsed === 'Usagé' ? 'Used' : 
               profile.newUsed === 'New' ? 'New' :
               profile.newUsed === 'Used' ? 'Used' : 'New',
    powertrain: profile.powertrain === 'Hybride' ? 'Hybrid' :
                profile.powertrain === 'Électrique' ? 'Electric' :
                profile.powertrain === 'Essence' ? 'Gas' :
                getDisplayValue(profile.powertrain),
    drivetrain: profile.drivetrain === 'Traction avant' ? 'Front-wheel drive' :
               profile.drivetrain === 'Traction intégrale' ? 'All-wheel drive' :
               profile.drivetrain === 'Propulsion' ? 'Rear-wheel drive' :
               profile.drivetrain === 'Automatique' ? 'Automatic transmission' :
               getDisplayValue(profile.drivetrain),
    options: getDisplayValue(profile.options),
    color: getDisplayValue(profile.color),
    payment: profile.payment === 'Financement' ? 'Financing' : 
            profile.payment === 'Location' ? 'Lease' : 
            profile.payment === 'Comptant' ? 'Cash' :
            getDisplayValue(profile.payment),
    tradeIn: profile.tradeIn === 'Oui' ? 'Yes' : 
            profile.tradeIn === 'Non' ? 'No' :
            getDisplayValue(profile.tradeIn),
    contact: profile.contact === 'Courriel' ? 'Email' :
            profile.contact === 'SMS' ? 'SMS' :
            profile.contact === 'Les deux' ? 'Both email and SMS' :
            getDisplayValue(profile.contact)
  };
  
  return `<!DOCTYPE html>
<html>
<head>
    <meta charset='UTF-8'>
    <title>Vehicle Quote Request</title>
</head>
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
                <tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold; width: 40%;'>Vehicle:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${vehicleDescription}${profile.trim ? ` ${profile.trim}` : ''}</td>
                </tr>
                <tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Condition:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.condition}</td>
                </tr>
                ${profile.powertrain ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Powertrain:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.powertrain}</td>
                </tr>` : ''}
                ${profile.drivetrain ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Drivetrain:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.drivetrain}</td>
                </tr>` : ''}
                ${profile.options ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Essential Options:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.options}</td>
                </tr>` : ''}
                ${profile.color ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Preferred Color:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.color}</td>
                </tr>` : ''}
                ${profile.payment ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Payment Method:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.payment}${profile.termBudget ? ` - ${profile.termBudget}` : ''}</td>
                </tr>` : ''}
                ${profile.tradeIn ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Trade-in Vehicle:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.tradeIn}${profile.tradeInDetails ? ` - ${profile.tradeInDetails}` : ''}</td>
                </tr>` : ''}
                ${profile.dealerships ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Dealerships to Contact:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${profile.dealerships}</td>
                </tr>` : ''}
                ${profile.contact ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Preferred Contact:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.contact}</td>
                </tr>` : ''}
                ${profile.emailPhone ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Contact Information:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${profile.emailPhone}</td>
                </tr>` : ''}
                ${profile.privacy ? `<tr>
                    <td style='padding: 8px 0; font-weight: bold;'>Privacy Level:</td>
                    <td style='padding: 8px 0;'>${profile.privacy === 'A' ? 'Share info with winning dealers only' : profile.privacy === 'B' ? 'Do not share - Sam relays everything' : profile.privacy}</td>
                </tr>` : ''}
            </table>
        </div>
        
        <div style='background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin: 20px 0;'>
            <h3 style='color: #856404; margin-top: 0;'>⚡ URGENT REQUEST</h3>
            <p style='margin: 0; color: #856404;'>This client is comparing offers from multiple dealerships and will make a decision within <strong>48 hours</strong>. Please provide your most competitive pricing to secure this sale.</p>
        </div>
        
        <h3 style='color: #28a745;'>💰 WHAT WE NEED FROM YOU:</h3>
        <ul style='background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #28a745;'>
            <li><strong>Best all-in price</strong> (including taxes, fees, delivery)</li>
            <li><strong>Trade-in evaluation</strong> for their current vehicle</li>
            <li><strong>Financing terms</strong> available</li>
            <li><strong>Immediate availability</strong> confirmation</li>
            <li><strong>Any current promotions</strong> or incentives</li>
        </ul>
        
        <div style='background: #e7f3ff; border: 1px solid #b3d9ff; padding: 15px; border-radius: 8px; margin: 20px 0;'>
            <h3 style='color: #0066cc; margin-top: 0;'>📞 NEXT STEPS</h3>
            <p style='margin: 0; color: #0066cc;'>Please reply with your best offer within <strong>24 hours</strong>. I will present all competitive offers to my client and facilitate the final decision.</p>
        </div>
        
        <p>Thank you for your prompt attention to this request.</p>
        
        <p><strong>Best regards,</strong><br>
        <strong>Sam, AI Auto Broker</strong><br>
        📧 Automated Vehicle Procurement System<br>
        🤖 Powered by AI Technology</p>
    </div>
    
    <div style='background: #6c757d; color: white; padding: 15px; border-radius: 0 0 10px 10px; text-align: center; font-size: 12px;'>
        <p style='margin: 0;'>This is an automated message generated by Sam AI Auto Broker system</p>
    </div>
</body>
</html>`;
}

function generateFrenchEmailBody(profile: VehicleProfile, year: number): string {
  const vehicleDescription = `${year} ${profile.brand || 'Véhicule'} ${profile.model || ''}`.trim();
  
  // Helper function to get display value or fallback
  const getDisplayValue = (value: string | undefined, fallback: string = 'Non spécifié') => {
    if (!value || value.trim() === '' || value === '---') return fallback;
    return value.trim();
  };
  
  // Map values with proper translations
  const displayValues = {
    condition: profile.newUsed === 'New' ? 'Neuf' : 
               profile.newUsed === 'Used' ? 'Usagé' : 
               getDisplayValue(profile.newUsed, 'Neuf'),
    powertrain: profile.powertrain === 'Hybrid' ? 'Hybride' : 
                profile.powertrain === 'Electric' ? 'Électrique' : 
                profile.powertrain === 'Gas' ? 'Essence' :
                getDisplayValue(profile.powertrain),
    drivetrain: profile.drivetrain === 'Front-wheel drive' ? 'Traction avant' :
               profile.drivetrain === 'All-wheel drive' ? 'Traction intégrale' :
               profile.drivetrain === 'Rear-wheel drive' ? 'Propulsion' :
               profile.drivetrain === 'Automatic transmission' ? 'Transmission automatique' :
               getDisplayValue(profile.drivetrain),
    options: getDisplayValue(profile.options),
    color: getDisplayValue(profile.color),
    payment: profile.payment === 'Financing' ? 'Financement' : 
            profile.payment === 'Lease' ? 'Location' : 
            profile.payment === 'Cash' ? 'Comptant' :
            getDisplayValue(profile.payment),
    tradeIn: profile.tradeIn === 'Yes' ? 'Oui' : 
            profile.tradeIn === 'No' ? 'Non' :
            getDisplayValue(profile.tradeIn),
    contact: profile.contact === 'Email' ? 'Courriel' :
            profile.contact === 'SMS' ? 'SMS' :
            profile.contact === 'Both email and SMS' ? 'Courriel et SMS' :
            getDisplayValue(profile.contact)
  };
  
  return `<!DOCTYPE html>
<html>
<head>
    <meta charset='UTF-8'>
    <title>Demande de soumission véhicule</title>
</head>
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
                <tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold; width: 40%;'>Véhicule:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${vehicleDescription}${profile.trim ? ` ${profile.trim}` : ''}</td>
                </tr>
                <tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>État:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.condition}</td>
                </tr>
                ${profile.powertrain ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Motopropulseur:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.powertrain}</td>
                </tr>` : ''}
                ${profile.drivetrain ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Transmission:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.drivetrain}</td>
                </tr>` : ''}
                ${profile.options ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Options essentielles:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.options}</td>
                </tr>` : ''}
                ${profile.color ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Couleur préférée:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.color}</td>
                </tr>` : ''}
                ${profile.payment ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Mode de paiement:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.payment}${profile.termBudget ? ` - ${profile.termBudget}` : ''}</td>
                </tr>` : ''}
                ${profile.tradeIn ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Véhicule d'échange:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.tradeIn}${profile.tradeInDetails ? ` - ${profile.tradeInDetails}` : ''}</td>
                </tr>` : ''}
                ${profile.dealerships ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Concessionnaires à contacter:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${profile.dealerships}</td>
                </tr>` : ''}
                ${profile.contact ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Contact préféré:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${displayValues.contact}</td>
                </tr>` : ''}
                ${profile.emailPhone ? `<tr>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;'>Coordonnées:</td>
                    <td style='padding: 8px 0; border-bottom: 1px solid #eee;'>${profile.emailPhone}</td>
                </tr>` : ''}
                ${profile.privacy ? `<tr>
                    <td style='padding: 8px 0; font-weight: bold;'>Niveau de confidentialité:</td>
                    <td style='padding: 8px 0;'>${profile.privacy === 'A' ? 'Partager infos avec concessionnaires gagnants seulement' : profile.privacy === 'B' ? 'Ne pas partager - Sam relaie tout' : profile.privacy}</td>
                </tr>` : ''}
            </table>
        </div>
        
        <div style='background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin: 20px 0;'>
            <h3 style='color: #856404; margin-top: 0;'>⚡ DEMANDE URGENTE</h3>
            <p style='margin: 0; color: #856404;'>Ce client compare les offres de plusieurs concessionnaires et prendra une décision dans les <strong>48 heures</strong>. Veuillez fournir votre prix le plus compétitif pour sécuriser cette vente.</p>
        </div>
        
        <h3 style='color: #28a745;'>💰 CE DONT NOUS AVONS BESOIN:</h3>
        <ul style='background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #28a745;'>
            <li><strong>Meilleur prix tout inclus</strong> (taxes, frais, livraison inclus)</li>
            <li><strong>Évaluation de reprise</strong> pour leur véhicule actuel</li>
            <li><strong>Conditions de financement</strong> disponibles</li>
            <li><strong>Confirmation de disponibilité</strong> immédiate</li>
            <li><strong>Promotions ou incitatifs</strong> actuels</li>
        </ul>
        
        <div style='background: #e7f3ff; border: 1px solid #b3d9ff; padding: 15px; border-radius: 8px; margin: 20px 0;'>
            <h3 style='color: #0066cc; margin-top: 0;'>📞 PROCHAINES ÉTAPES</h3>
            <p style='margin: 0; color: #0066cc;'>Veuillez répondre avec votre meilleure offre dans les <strong>24 heures</strong>. Je présenterai toutes les offres compétitives à mon client et faciliterai la décision finale.</p>
        </div>
        
        <p>Merci pour votre attention rapide à cette demande.</p>
        
        <p><strong>Meilleures salutations,</strong><br>
        <strong>Sam, Courtier Auto IA</strong><br>
        📧 Système automatisé d'approvisionnement de véhicules<br>
        🤖 Propulsé par la technologie IA</p>
    </div>
    
    <div style='background: #6c757d; color: white; padding: 15px; border-radius: 0 0 10px 10px; text-align: center; font-size: 12px;'>
        <p style='margin: 0;'>Ceci est un message automatisé généré par le système Sam Courtier Auto IA</p>
    </div>
</body>
</html>`;
}