const { Resend } = require('resend');
const resend = new Resend(process.env.RESEND_API_KEY);

const alertEmails = ['amosotoo60@gmail.com'];

const sendLoginAlert = async ({ full_name, email, role, ip }) => {
  const now = new Date();
  const time = now.toLocaleString('en-GB', {
    timeZone: 'Africa/Accra',
    dateStyle: 'full',
    timeStyle: 'short'
  });

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
    </head>
    <body style="margin:0;padding:0;background:#0F1117;font-family:'Inter',sans-serif;">
      <div style="max-width:520px;margin:0 auto;padding:40px 20px;">

        <!-- Header -->
        <div style="text-align:center;margin-bottom:32px;">
          <div style="display:inline-block;background:linear-gradient(135deg,#C9A84C,#E8C96A);border-radius:12px;padding:12px 20px;margin-bottom:16px;">
            <span style="font-size:24px;">🏦</span>
          </div>
          <h1 style="color:#ffffff;font-size:20px;font-weight:700;margin:0 0 4px;">ConnectLending</h1>
          <p style="color:#6B7A99;font-size:12px;margin:0;letter-spacing:2px;text-transform:uppercase;">Security Alert</p>
        </div>

        <!-- Card -->
        <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:28px;margin-bottom:20px;">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px;padding-bottom:20px;border-bottom:1px solid rgba(255,255,255,0.06);">
            <div style="width:44px;height:44px;border-radius:50%;background:rgba(201,168,76,0.15);border:1px solid rgba(201,168,76,0.3);display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;color:#C9A84C;flex-shrink:0;">
              ${full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div style="color:#ffffff;font-size:15px;font-weight:600;">${full_name}</div>
              <div style="color:#6B7A99;font-size:12px;">${email}</div>
            </div>
          </div>

          <p style="color:rgba(255,255,255,0.7);font-size:14px;margin:0 0 20px;line-height:1.6;">
            A new sign-in was detected on your ConnectLending account.
          </p>

          <table style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.05);">
                <span style="color:#6B7A99;font-size:12px;text-transform:uppercase;letter-spacing:1px;">User</span>
              </td>
              <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.05);text-align:right;">
                <span style="color:#ffffff;font-size:13px;font-weight:500;">${full_name}</span>
              </td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.05);">
                <span style="color:#6B7A99;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Role</span>
              </td>
              <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.05);text-align:right;">
                <span style="background:rgba(201,168,76,0.12);color:#C9A84C;border:1px solid rgba(201,168,76,0.3);border-radius:20px;padding:2px 10px;font-size:11px;font-weight:600;">${role}</span>
              </td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.05);">
                <span style="color:#6B7A99;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Time</span>
              </td>
              <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.05);text-align:right;">
                <span style="color:#ffffff;font-size:13px;font-weight:500;">${time}</span>
              </td>
            </tr>
            <tr>
              <td style="padding:10px 0;">
                <span style="color:#6B7A99;font-size:12px;text-transform:uppercase;letter-spacing:1px;">IP Address</span>
              </td>
              <td style="padding:10px 0;text-align:right;">
                <span style="color:#ffffff;font-size:13px;font-weight:500;">${ip || 'Unknown'}</span>
              </td>
            </tr>
          </table>
        </div>

        <!-- Warning -->
        <div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:12px;padding:16px;margin-bottom:24px;">
          <p style="color:#EF4444;font-size:13px;margin:0;line-height:1.6;">
            <strong>Not you?</strong> If you did not sign in, contact your partner immediately and change your password.
          </p>
        </div>

        <!-- Footer -->
        <p style="color:#3D4A6B;font-size:11px;text-align:center;margin:0;line-height:1.6;">
          This is an automated security alert from ConnectLending Ghana.<br/>
          Do not reply to this email.
        </p>

      </div>
    </body>
    </html>
  `;

  try {
    const response = await resend.emails.send({
      from: 'ConnectLending <onboarding@resend.dev>',
      to: alertEmails,
      subject: `🔐 Login Alert — ${full_name} signed in to ConnectLending`,
      html
    });
    console.log('Email response:', JSON.stringify(response));
  } catch (err) {
    console.error('Failed to send login alert:', err);
  }
};

module.exports = { sendLoginAlert };