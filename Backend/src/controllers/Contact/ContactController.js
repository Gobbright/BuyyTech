import { sendMail } from '../../config/mailer.js'

// POST /api/contact
export const sendContactMail = async (req, res, next) => {
  try {
    const { name, phone, message } = req.body

    if (!name || !phone || !message) {
      res.status(400)
      throw new Error('All fields are required')
    }

    await sendMail({
      from: `"VR BuyyTech Contact" <${process.env.MAIL_USER}>`,
      to: process.env.MAIL_TO,
      subject: `[VR BuyyTech] New Message from ${name}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;background:#07122d;color:#fff;border-radius:16px;padding:32px;">
          <h2 style="color:#93c5fd;margin:0 0 4px">New Contact Message</h2>
          <p style="color:#94a3b8;margin:0 0 24px;font-size:12px;">VR BuyyTech Website</p>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="padding:8px 0;color:#94a3b8;font-size:13px;width:80px;">Name</td><td style="padding:8px 0;font-size:13px;">${name}</td></tr>
            <tr><td style="padding:8px 0;color:#94a3b8;font-size:13px;">Phone</td><td style="padding:8px 0;font-size:13px;">${phone}</td></tr>
          </table>
          <div style="margin-top:20px;background:#0f2056;border:1px solid rgba(99,160,255,0.3);border-radius:12px;padding:16px;">
            <p style="margin:0 0 8px;font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.1em;">Message</p>
            <p style="margin:0;font-size:13px;line-height:1.7;color:#e2e8f0;">${message.replace(/\n/g, '<br>')}</p>
          </div>
        </div>
      `,
    })

    res.json({ message: 'Message sent successfully' })
  } catch (error) {
    next(error)
  }
}
