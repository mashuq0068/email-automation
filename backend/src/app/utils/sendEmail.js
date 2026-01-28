import { Resend } from "resend";
import dotenv from 'dotenv';
dotenv.config();
// Initialize Resend
const resend = new Resend(process.env.RESEND_API_KEY);

// Function to send email
const sendEmail = async (message, recipientEmail) => {
  try {
    const result = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: recipientEmail,
      subject: 'Automation Flow - Action Step',
      html: `<p>${message}</p>`
    });
    return { success: true, result };
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, error: error.message };
  }
};
export default sendEmail;