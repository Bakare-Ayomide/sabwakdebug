import amqp from 'amqplib';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env if running standalone
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const QUEUE_NAME = 'email_broadcast_queue';

const smtpTransporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  secure: Number(process.env.EMAIL_PORT) === 465,
});

async function startWorker() {
  const rabbitUrl = process.env.RABBITMQ_URL;
  if (!rabbitUrl) {
    console.error('RABBITMQ_URL is not defined in environment variables.');
    process.exit(1);
  }

  let connection: any;
  try {
    connection = await amqp.connect(rabbitUrl);
  } catch (err) {
    console.error('Failed to connect to RabbitMQ:', err);
    process.exit(1);
  }

  const channel = await connection.createChannel();
  await channel.assertQueue(QUEUE_NAME, { durable: true });

  // Only prefetch 5 emails at a time to not overwhelm the SMTP server
  channel.prefetch(5);

  console.log(`[*] Email worker started. Waiting for messages in ${QUEUE_NAME}. To exit press CTRL+C`);

  channel.consume(QUEUE_NAME, async (msg: amqp.ConsumeMessage | null) => {
    if (msg !== null) {
      try {
        const task = JSON.parse(msg.content.toString());
        console.log(`[x] Processing email for: ${task.to}`);

        const mailOptions = {
          from: process.env.EMAIL_FROM || "noreply@sabiwakanatural.com",
          to: task.to,
          subject: task.subject,
          html: task.html,
        };

        await smtpTransporter.sendMail(mailOptions);

        console.log(`[v] Sent successfully to ${task.to}`);
        // Acknowledge the message so it is removed from the queue
        channel.ack(msg);

      } catch (error) {
        console.error(`[!] Failed to process email:`, error);
        // Nack the message so it's requeued (or dead-lettered depending on setup)
        // Here we nack and requeue it. In a robust setup, you might want a retry limit.
        setTimeout(() => {
          channel.nack(msg, false, true);
        }, 5000); // Wait 5 seconds before requeuing
      }
    }
  });
}

startWorker();
