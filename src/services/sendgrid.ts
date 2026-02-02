export interface SendGridEmailPayload {
  to?: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(payload: SendGridEmailPayload): Promise<void> {
  // Call the Netlify serverless function directly
  const apiUrl = '/.netlify/functions/send-email';

  try {
    console.log('Sending email via API to:', payload.to || 'default recipient');

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    console.log('API response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      console.error('API error response:', errorData);
      throw new Error(`Email API error: ${response.status} - ${errorData.error || 'Failed to send'}`);
    }

    const result = await response.json();
    console.log('Email sent successfully:', result);
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

export interface VehicleFormEmailData {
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
  requestRef: string;
}

export function generateVehicleFormEmail(data: VehicleFormEmailData): { subject: string; html: string } {
  const subject = `Nouvelle demande véhicule: ${data.brand} ${data.model} - ${data.name}`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #3b82f6, #6366f1, #8b5cf6); color: white; padding: 20px; border-radius: 10px 10px 0 0; text-align: center; }
    .content { background: #f8fafc; padding: 20px; border: 1px solid #e2e8f0; }
    .field { margin-bottom: 15px; padding: 10px; background: white; border-radius: 5px; border-left: 4px solid #6366f1; }
    .label { font-weight: bold; color: #4f46e5; font-size: 12px; text-transform: uppercase; }
    .value { font-size: 16px; margin-top: 5px; }
    .footer { background: #1e293b; color: #94a3b8; padding: 15px; text-align: center; border-radius: 0 0 10px 10px; font-size: 12px; }
    .ref { background: #fef3c7; padding: 10px; border-radius: 5px; text-align: center; margin-bottom: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="margin: 0;">🚗 Nouvelle Demande Véhicule</h1>
      <p style="margin: 10px 0 0 0; opacity: 0.9;">Sam Courtier Auto IA</p>
    </div>
    <div class="content">
      <div class="ref">
        <strong>Référence:</strong> ${data.requestRef}<br>
        <small>${new Date().toLocaleString('fr-CA')}</small>
      </div>

      <h2 style="color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">🚙 Véhicule Recherché</h2>

      <div class="field">
        <div class="label">Marque</div>
        <div class="value">${data.brand}</div>
      </div>

      <div class="field">
        <div class="label">Modèle</div>
        <div class="value">${data.model}</div>
      </div>

      <div class="field">
        <div class="label">Finition</div>
        <div class="value">${data.trim || 'Non spécifié'}</div>
      </div>

      <div class="field">
        <div class="label">État</div>
        <div class="value">${data.condition}</div>
      </div>

      <h2 style="color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-top: 30px;">👤 Client</h2>

      <div class="field">
        <div class="label">Nom</div>
        <div class="value">${data.name}</div>
      </div>

      <div class="field">
        <div class="label">Courriel / Téléphone</div>
        <div class="value">${data.emailPhone}</div>
      </div>

      <div class="field">
        <div class="label">Ville</div>
        <div class="value">${data.city}</div>
      </div>

      <div class="field">
        <div class="label">Contact préféré</div>
        <div class="value">${data.contact}</div>
      </div>

      <h2 style="color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-top: 30px;">⚙️ Préférences</h2>

      <div class="field">
        <div class="label">Nombre de concessionnaires</div>
        <div class="value">${data.dealerships}</div>
      </div>

      <div class="field">
        <div class="label">Confidentialité</div>
        <div class="value">${data.privacy}</div>
      </div>
    </div>
    <div class="footer">
      Sam Courtier Auto IA - Assistant d'achat automobile<br>
      © ${new Date().getFullYear()} autobyemail.com
    </div>
  </div>
</body>
</html>
  `.trim();

  return { subject, html };
}
