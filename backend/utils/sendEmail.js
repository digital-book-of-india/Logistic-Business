const nodemailer = require('nodemailer');



/**
 * Send email via SMTP (Nodemailer)
 * @param {Object} options - { email, subject, message, html }
 */
const sendEmail = async (options) => {
    const smtpPort = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587;
    const isSecure = process.env.SMTP_SECURE === 'true' ? true : false;
    
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp-relay.brevo.com',
        port: smtpPort,
        secure: isSecure,
        auth: {
            user: process.env.SMTP_USER || process.env.BREVO_SMTP_USER || process.env.BREVO_SENDER_EMAIL,
            pass: process.env.SMTP_PASS || process.env.BREVO_API_KEY,
        },
    });

    // IMPORTANT: Using the verified sender email confirmed from your Brevo Dashboard
    const senderEmail = process.env.SMTP_FROM_EMAIL || process.env.BREVO_SENDER_EMAIL || 'noreply@digitalbookofindia.com';
    const fromName = process.env.SMTP_FROM_NAME || process.env.BREVO_SENDER_NAME || 'Digital Book of India';
    const replyToEmail = process.env.SMTP_REPLY_TO_EMAIL || 'support@digitalbookofindia.com';

    // Build plain text version if not provided
    const plainText = options.message || (options.html ? options.html.replace(/<[^>]*>/g, '') : 'Digital Book of India');

    const mailOptions = {
        from: `"${fromName}" <${senderEmail}>`,
        to: options.email,
        replyTo: replyToEmail,
        subject: options.subject,
        text: plainText,
        html: options.html,
        headers: {
            'X-Mailer': 'Digital Book of India',
            'X-Priority': '3',
            'Importance': 'normal'
        }
    };

    if (options.attachments && options.attachments.length > 0) {
        mailOptions.attachments = options.attachments;
    }

    try {
        console.log(`Attempting to send email to ${options.email} from ${senderEmail}...`);
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent successfully:', info.messageId);
        return info;
    } catch (error) {
        console.error('SMTP Email Error Detail:', {
            message: error.message,
            code: error.code,
            command: error.command,
            response: error.response
        });
        throw new Error('Email sending failed: ' + error.message);
    }
};

module.exports = sendEmail;
