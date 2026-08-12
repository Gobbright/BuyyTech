import nodemailer from 'nodemailer'

let _transporter = null

const getTransporter = () => {
  if (!_transporter) {
    _transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    })
  }
  return _transporter
}

export const sendMail = (opts) => getTransporter().sendMail(opts)
