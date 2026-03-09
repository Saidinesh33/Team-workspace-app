/**
 * Notification Worker — processes notification delivery jobs.
 */

import Bull from 'bull';
import Notification from '../models/Notification.js';
import { emitToUser } from '../services/websocketService.js';
import { config } from '../config/env.js';

export const notificationQueue = new Bull('notificationQueue', config.redisUrl);

notificationQueue.process(async (job) => {
  const { recipientId, type, title, body, meta } = job.data;

  const notification = await Notification.create({
    recipient: recipientId,
    type,
    title,
    body,
    ...meta,
  });

  emitToUser(recipientId, 'notification:new', notification);
  console.log(`🔔 Notification sent to user ${recipientId}`);
});

notificationQueue.on('failed', (job, err) => {
  console.error(`❌ Notification job failed: ${err.message}`);
});

console.log('🔔 Notification worker running...');
