import type { VercelRequest, VercelResponse } from '@vercel/node';

const SUPABASE_URL = 'https://opqaknrlwwildghllnfo.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';

async function saveEmailToDatabase(emailData: {
  from_email: string;
  from_name?: string;
  to_email: string;
  subject: string;
  body_html: string;
  status: string;
  sent_at?: string;
}) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/emails`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation',
      },
      body: JSON.stringify(emailData),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Failed to save email to database:', error);
      return null;
    }

    const result = await response.json();
    console.log('Email saved to database:', result[0]?.id);
    return result[0];
  } catch (error) {
    console.error('Error saving email to database:', error);
    return null;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Handle CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.SENDGRID_API_KEY;
  const fromEmail = process.env.SENDGRID_FROM_EMAIL || 'info@opportunitesparcourriel.com';
  const toEmail = process.env.SENDGRID_TO_EMAIL || 'djutras@opportunitesparcourriel.com';

  if (!apiKey) {
    console.error('SENDGRID_API_KEY not configured');
    return res.status(500).json({ error: 'Email service not configured' });
  }

  try {
    const { subject, html, to } = req.body;

    const body = {
      personalizations: [
        {
          to: [{ email: to || toEmail }],
        },
      ],
      from: { email: fromEmail, name: 'Sam Courtier Auto IA' },
      subject: subject,
      content: [
        {
          type: 'text/html',
          value: html,
        },
      ],
    };

    console.log('Sending email via SendGrid to:', to || toEmail);

    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    console.log('SendGrid response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('SendGrid error:', errorText);

      // Save failed email to database
      await saveEmailToDatabase({
        from_email: fromEmail,
        from_name: 'Sam Courtier Auto IA',
        to_email: to || toEmail,
        subject,
        body_html: html,
        status: 'failed',
      });

      return res.status(response.status).json({ error: errorText });
    }

    // Save successful email to database
    const savedEmail = await saveEmailToDatabase({
      from_email: fromEmail,
      from_name: 'Sam Courtier Auto IA',
      to_email: to || toEmail,
      subject,
      body_html: html,
      status: 'sent',
      sent_at: new Date().toISOString(),
    });

    return res.status(200).json({
      success: true,
      message: 'Email sent successfully',
      emailId: savedEmail?.id
    });
  } catch (error) {
    console.error('Error sending email:', error);
    return res.status(500).json({ error: 'Failed to send email' });
  }
}
