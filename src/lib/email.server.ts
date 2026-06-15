import nodemailer from "nodemailer";

// SMTP transporter using environment variables
// Note: secure: true is used for port 465, while secure: false (with STARTTLS) is used for port 587.
const isSecure = process.env.SMTP_PORT === "465" || process.env.SMTP_SECURE === "true";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 465),
  secure: isSecure,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

export async function sendEmail({ to, subject, html, replyTo }: SendEmailOptions) {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  
  if (!from || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn("[Email Server] SMTP credentials are not fully configured. Skipping mail send.");
    return { success: false, reason: "SMTP credentials not configured" };
  }

  try {
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      html,
      replyTo,
    });
    console.log("[Email Server] Email sent successfully:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("[Email Server] Error sending email:", error);
    throw error;
  }
}
export default sendEmail;
