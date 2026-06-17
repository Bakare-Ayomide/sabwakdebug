import amqp from 'amqplib';

export const QUEUE_NAME = 'email_broadcast_queue';

let connection: any = null;
let channel: any = null;

export async function getRabbitMQChannel() {
  if (channel && connection) {
    return channel;
  }

  const rabbitUrl = process.env.RABBITMQ_URL;
  if (!rabbitUrl) {
    throw new Error('RABBITMQ_URL is not defined in environment variables.');
  }

  try {
    connection = await amqp.connect(rabbitUrl);
    channel = await connection.createChannel();
    await channel.assertQueue(QUEUE_NAME, {
      durable: true,
    });

    // Handle connection closures
    connection.on('close', () => {
      console.warn('RabbitMQ connection closed. Attempting to reconnect...');
      connection = null;
      channel = null;
    });

    return channel;
  } catch (error) {
    console.error('Failed to connect to RabbitMQ:', error);
    throw error;
  }
}

export async function publishBroadcastEmail(task: {
  to: string;
  subject: string;
  html: string;
  broadcastId: string;
}) {
  const ch = await getRabbitMQChannel();
  return ch.sendToQueue(QUEUE_NAME, Buffer.from(JSON.stringify(task)), {
    persistent: true,
  });
}
