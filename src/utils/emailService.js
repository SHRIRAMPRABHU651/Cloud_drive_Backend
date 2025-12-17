import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

/**
 * Email Service
 * Handles sending email notifications for file sharing
 */

// Create transporter (configure based on your email provider)
// For development, you can use Gmail, SendGrid, or other SMTP services
const createTransporter = () => {
  // Check if email is configured
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('⚠️  Email not configured. SMTP settings missing in .env');
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

/**
 * Send file sharing notification email
 * @param {string} recipientEmail - Email of the recipient
 * @param {string} senderName - Name of the person sharing
 * @param {string} fileName - Name of the shared file
 * @param {string} shareLink - Share link (if link sharing)
 * @param {boolean} isLinkShare - Whether it's a link share or direct share
 */
export const sendShareNotification = async (
  recipientEmail,
  senderName,
  fileName,
  shareLink = null,
  isLinkShare = false
) => {
  try {
    const transporter = createTransporter();
    if (!transporter) {
      console.log('📧 Email not sent (SMTP not configured):', {
        to: recipientEmail,
        subject: 'File Shared with You',
      });
      return { success: false, message: 'Email service not configured' };
    }

    const frontendUrl = config.frontendUrl;
    const subject = `${senderName} shared a file with you`;
    
    let htmlContent = '';
    if (isLinkShare && shareLink) {
      htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4F46E5;">File Shared with You</h2>
          <p>Hello,</p>
          <p><strong>${senderName}</strong> has shared a file with you:</p>
          <div style="background: #F3F4F6; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-size: 16px;"><strong>📄 ${fileName}</strong></p>
          </div>
          <p>Click the link below to access the file:</p>
          <a href="${shareLink}" 
             style="display: inline-block; background: #4F46E5; color: white; padding: 12px 24px; 
                    text-decoration: none; border-radius: 6px; margin: 20px 0;">
            Access File
          </a>
          <p style="color: #6B7280; font-size: 14px; margin-top: 30px;">
            This link will allow you to view and download the file.
          </p>
        </div>
      `;
    } else {
      htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4F46E5;">File Shared with You</h2>
          <p>Hello,</p>
          <p><strong>${senderName}</strong> has shared a file with you:</p>
          <div style="background: #F3F4F6; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-size: 16px;"><strong>📄 ${fileName}</strong></p>
          </div>
          <p>Log in to your account to access the shared file:</p>
          <a href="${frontendUrl}/shared" 
             style="display: inline-block; background: #4F46E5; color: white; padding: 12px 24px; 
                    text-decoration: none; border-radius: 6px; margin: 20px 0;">
            View Shared Files
          </a>
        </div>
      `;
    }

    const mailOptions = {
      from: `"File Sharing System" <${process.env.SMTP_USER}>`,
      to: recipientEmail,
      subject: subject,
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email send error:', error);
    return { success: false, error: error.message };
  }
};


