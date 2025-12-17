# Email Configuration Guide

To enable email notifications for file sharing, you need to configure SMTP settings.

## Quick Setup Options

### Option 1: Gmail (Easiest for Development)

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password:**
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Enter "File Sharing App"
   - Copy the generated 16-character password

3. **Add to `.env` file:**
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-16-char-app-password
   ```

### Option 2: SendGrid (Recommended for Production)

1. **Sign up:** https://sendgrid.com (Free tier: 100 emails/day)
2. **Create API Key:**
   - Go to Settings → API Keys
   - Create API Key with "Mail Send" permissions
   - Copy the API key

3. **Add to `.env` file:**
   ```env
   SMTP_HOST=smtp.sendgrid.net
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=apikey
   SMTP_PASS=your-sendgrid-api-key
   ```

### Option 3: Mailtrap (For Testing)

1. **Sign up:** https://mailtrap.io (Free tier available)
2. **Get SMTP credentials** from your inbox settings
3. **Add to `.env` file:**
   ```env
   SMTP_HOST=sandbox.smtp.mailtrap.io
   SMTP_PORT=2525
   SMTP_SECURE=false
   SMTP_USER=your-mailtrap-username
   SMTP_PASS=your-mailtrap-password
   ```

## Environment Variables

Add these to your `backend/.env` file:

```env
# Email Configuration (Optional - for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## Notes

- **Email is optional:** If SMTP is not configured, the app will still work but won't send email notifications
- **For production:** Use a professional email service like SendGrid, Mailgun, or AWS SES
- **Security:** Never commit your `.env` file with real credentials
- **Testing:** Use Mailtrap to test emails without sending real emails

## Restart Server

After adding email configuration, restart your backend server:

```bash
npm run dev
```

You should see email notifications when:
- Files are shared with users
- Share links are generated (if you add that feature)


