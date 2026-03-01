import nodemailer from 'nodemailer';

// Create a transporter using Ethereal (fake SMTP for testing)
// In production, you would use SendGrid, SES, or Postmark
const createTransporter = async () => {
  // Check if we have production creds
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  // Fallback to Ethereal for Dev
  const testAccount = await nodemailer.createTestAccount();
  
  const transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });

  return transporter;
};

export const sendEmail = async (to: string, subject: string, html: string) => {
  try {
    const transporter = await createTransporter();
    
    const info = await transporter.sendMail({
      from: '"SaaS AI Platform" <system@saas-ai.com>',
      to,
      subject,
      html,
    });

    console.log('Message sent: %s', info.messageId);
    // Preview only available when using Ethereal account
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    return null;
  }
};
