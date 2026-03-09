import crypto from 'crypto';
import Message from '../models/Message.js';
import Channel from '../models/Channel.js';
import { emitToChannel } from './websocketService.js';

/**
 * Verify GitHub webhook signature
 */
export const verifyGithubWebhook = (req, secret) => {
  const sig = req.headers['x-hub-signature-256'];
  if (!sig) return false;
  const hmac = crypto.createHmac('sha256', secret);
  const digest = `sha256=${hmac.update(JSON.stringify(req.body)).digest('hex')}`;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(digest));
};

/**
 * Handle incoming GitHub webhook and post message to a channel
 */
export const handleGithubWebhook = async (payload, workspaceId, channelId) => {
  const event = payload.action || 'event';
  const repo = payload.repository?.full_name || 'unknown';
  const sender = payload.sender?.login || 'GitHub';

  let content = `📦 **GitHub** [${repo}] — ${sender} triggered \`${event}\``;

  if (payload.commits) {
    const commits = payload.commits.slice(0, 3);
    content += `\n${commits.map((c) => `• \`${c.id.slice(0, 7)}\` ${c.message}`).join('\n')}`;
  }

  if (payload.pull_request) {
    const pr = payload.pull_request;
    content += `\nPR #${pr.number}: ${pr.title} (${pr.state})`;
  }

  const channel = await Channel.findById(channelId);
  if (!channel) throw new Error('Channel not found');

  const message = await Message.create({
    content,
    sender: channel.createdBy,
    channel: channelId,
    workspace: workspaceId,
    type: 'webhook',
  });

  const populated = await message.populate('sender', 'name avatar');
  emitToChannel(channelId, 'message:new', populated);

  return message;
};
