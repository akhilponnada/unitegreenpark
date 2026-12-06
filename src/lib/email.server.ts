// Email via Cloudflare Email Sending (the Worker's `EMAIL` send_email binding).
// Replaces the Hostinger SMTP transport, which Cloudflare Workers cannot reach.

type EmailBinding = {
  send(message: { from: string | { email: string; name?: string }; to: string; replyTo?: string; subject: string; html: string }): Promise<unknown>;
};

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

export async function sendEmail({ to, subject, html, replyTo }: SendEmailOptions) {
  // Resolved at runtime inside the Worker only; the bundler must not try to resolve it.
  const mod = "cloudflare:workers";
  const { env } = (await import(/* @vite-ignore */ mod)) as { env: { EMAIL?: EmailBinding } };
  const binding = env.EMAIL;
  // SMTP_FROM may be "Name <address>"; the binding takes { name, email }.
  const raw = process.env.SMTP_FROM || "noreply@unitegreenpark.com";
  const m = raw.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
  const from = m ? { name: m[1].trim() || undefined, email: m[2].trim() } : { email: raw.trim() };
  if (!binding) {
    console.warn("[Email Server] EMAIL binding is not configured. Skipping mail send.");
    return { success: false, reason: "EMAIL binding not configured" };
  }
  try {
    await binding.send({ from, to, subject, html, replyTo });
    return { success: true };
  } catch (error) {
    console.error("[Email Server] Error sending email:", error);
    throw error;
  }
}
export default sendEmail;
