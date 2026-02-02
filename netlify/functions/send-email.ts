import { Handler } from '@netlify/functions';

const SUPABASE_URL = 'https://opqaknrlwwildghllnfo.supabase.co';

async function saveEmailToDatabase(emailData: {
  from_email: string;
  from_name?: string;
  to_email: string;
  subject: string;
  body_html: string;
  status: string;
  sent_at?: string;
}) {
  const supabaseKey = process.env.SUPABASE_ANON_KEY;
  if (!supabaseKey) {
    console.error('SUPABASE_ANON_KEY not configured');
    return null;
  }

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/emails`, {
      method: 'POST',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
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

export const handler: Handler = async (event) => {
  // Handle CORS
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  const apiKey = process.env.SENDGRID_API_KEY;
  const fromEmail = process.env.SENDGRID_FROM_EMAIL || 'info@opportunitesparcourriel.com';
  const toEmail = process.env.SENDGRID_TO_EMAIL || 'djutras@opportunitesparcourriel.com';

  if (!apiKey) {
    console.error('SENDGRID_API_KEY not configured');
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Email service not configured' }),
    };
  }

  try {
    const { subject, html, to } = JSON.parse(event.body || '{}');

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

      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({ error: errorText }),
      };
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

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        message: 'Email sent successfully',
        emailId: savedEmail?.id,
      }),
    };
  } catch (error) {
    console.error('Error sending email:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Failed to send email' }),
    };
  }
};
