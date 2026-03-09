/**
 * Email Worker — processes background email jobs.
 * Uses Bull queue backed by Redis.
 * Run separately: node src/workers/emailWorker.js
 * If Redis is unavailable, emails are sent inline (fallback).
 */

import Bull from 'bull';
import { sendNotificationEmail } from '../services/emailService.js';
import { config } from '../config/env.js';

export const emailQueue = new Bull('emailQueue', config.redisUrl);

emailQueue.process(async (job) => {
  const { to, subject, body } = job.data;
  await sendNotificationEmail(to, subject, body);
  console.log(`📧 Email sent to ${to}`);
});

emailQueue.on('failed', (job, err) => {
  console.error(`❌ Email job failed: ${err.message}`);
});

console.log('📬 Email worker running...');
