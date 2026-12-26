const nodemailer = require('nodemailer');

const sendViaBrevo = async ({ to, subject, html }) => {
    const senderEmail = process.env.EMAIL_FROM || process.env.EMAIL_USER;
    if (!senderEmail) {
        throw new Error('EMAIL_FROM or EMAIL_USER must be set for Brevo sender');
    }

    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'accept': 'application/json',
            'content-type': 'application/json',
            'api-key': process.env.BREVO_API_KEY
        },
        body: JSON.stringify({
            sender: { name: 'HireFlow Job Portal', email: senderEmail },
            to: [{ email: to }],
            subject,
            htmlContent: html
        })
    });

    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Brevo API error (${res.status}): ${errText}`);
    }

    return res.json();
};

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendEmail = async ({ to, subject, html }) => {
    if (process.env.BREVO_API_KEY) {
        return sendViaBrevo({ to, subject, html });
    }

    return transporter.sendMail({
        from: `"HireFlow Job Portal" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html
    });
};

module.exports = sendEmail;
