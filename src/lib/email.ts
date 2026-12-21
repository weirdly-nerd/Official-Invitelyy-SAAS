import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";

export async function sendWelcomeEmail(to: string, name: string) {
  try {
    await resend.emails.send({
      from: `Invitelyy <${FROM}>`,
      to,
      subject: "Welcome to Invitelyy 💌",
      html: `<div style="font-family:sans-serif;max-width:480px;margin:auto">
        <h2 style="color:#e11d74">Welcome, ${name}!</h2>
        <p>Your Invitelyy account is ready. Create your first digital wedding invitation and share it with the people you love.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/invitations/new" style="display:inline-block;background:#e11d74;color:#fff;padding:12px 24px;border-radius:12px;text-decoration:none;margin-top:12px">Create your invitation</a>
      </div>`,
    });
  } catch (err) {
    console.error("Welcome email failed:", err);
  }
}

export async function sendRsvpNotification(to: string, ownerName: string, guestName: string, attending: string, slug: string) {
  try {
    await resend.emails.send({
      from: `Invitelyy <${FROM}>`,
      to,
      subject: `New RSVP from ${guestName}`,
      html: `<div style="font-family:sans-serif;max-width:480px;margin:auto">
        <h2 style="color:#e11d74">New RSVP received</h2>
        <p>Hi ${ownerName}, <strong>${guestName}</strong> responded <strong>${attending}</strong> to your invitation.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="color:#e11d74">View all responses →</a>
        <p style="color:#999;font-size:12px;margin-top:16px">Invitation: ${slug}</p>
      </div>`,
    });
  } catch (err) {
    console.error("RSVP email failed:", err);
  }
}
