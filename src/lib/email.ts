import nodemailer from "nodemailer";

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

export const smtpTransporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  secure: Number(process.env.EMAIL_PORT) === 465,
});

export const sendEmail = async (data: EmailPayload) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || "noreply@sabiwakanatural.com",
    to: data.to,
    subject: data.subject,
    html: data.html,
  };

  try {
    const info = await smtpTransporter.sendMail(mailOptions);
    return { success: true, info };
  } catch (error: any) {
    console.error("Email send error:", error);
    return { success: false, error: error.message };
  }
};
