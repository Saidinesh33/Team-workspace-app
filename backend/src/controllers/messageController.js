import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import { emitToChannel } from '../services/websocketService.js';
import { getFileUrl } from '../services/fileUploadService.js';
import { idempotencyMiddleware } from '../utils/idempotency.js';

// POST /api/channels/:channelId/messages
export const sendMessage = async (req, res, next) => {
  try {
    const { content, workspaceId } = req.body;
    const { channelId } = req.params;

    // Parse mentions from content (@username)
    const mentionPattern = /@\[([^\]]+)\]\(([^)]+)\)/g;
    const mentionIds = [];
    let match;
    while ((match = mentionPattern.exec(content)) !== null) {
      mentionIds.push(match[2]);
    }

    const messageData = {
      content,
      sender: req.user._id,
      channel: channelId,
      workspace: workspaceId,
      mentions: mentionIds,
    };

    // File upload handling
    if (req.file) {
      messageData.type = 'file';
      messageData.fileUrl = getFileUrl(req.file.filename);
      messageData.fileName = req.file.originalname;
      messageData.fileType = req.file.mimetype;
    }

    // Idempotency key from header
    const idempotencyKey = req.headers['idempotency-key'];
    if (idempotencyKey) {
      const existing = await Message.findOne({ idempotencyKey });
      if (existing) {
        return res.json({ success: true, message: existing, idempotent: true });
      }
      messageData.idempotencyKey = idempotencyKey;
    }

    const message = await Message.create(messageData);
    const populated = await message.populate('sender', 'name avatar');

    // Emit to channel via WebSocket
    emitToChannel(channelId, 'message:new', populated);

    // Create mention notifications
    if (mentionIds.length) {
      const notifications = mentionIds.map((userId) => ({
        recipient: userId,
        type: 'mention',
        title: `${req.user.name} mentioned you`,
        body: content.slice(0, 100),
        relatedWorkspace: workspaceId,
        relatedChannel: channelId,
        relatedMessage: message._id,
      }));
      await Notification.insertMany(notifications);

      mentionIds.forEach((userId) => {
        const { emitToUser } = require('../services/websocketService.js');
        emitToUser(userId, 'notification:new', notifications.find((n) => n.recipient.toString() === userId));
      });
    }

    res.status(201).json({ success: true, message: populated });
  } catch (err) {
    next(err);
  }
};

// GET /api/channels/:channelId/messages
export const getMessages = async (req, res, next) => {
  try {
    const { channelId } = req.params;
    const { page = 1, limit = 50, before } = req.query;

    const query = { channel: channelId, deleted: false };
    if (before) query.createdAt = { $lt: new Date(before) };

    const messages = await Message.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .populate('sender', 'name avatar')
      .lean();

    res.json({ success: true, messages: messages.reverse() });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/messages/:messageId
export const editMessage = async (req, res, next) => {
  try {
    const { content } = req.body;
    const message = await Message.findById(req.params.messageId);

    if (!message) return res.status(404).json({ message: 'Message not found.' });
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this message.' });
    }

    message.content = content;
    message.edited = true;
    message.editedAt = new Date();
    await message.save();

    const populated = await message.populate('sender', 'name avatar');
    emitToChannel(message.channel.toString(), 'message:edited', populated);

    res.json({ success: true, message: populated });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/messages/:messageId
export const deleteMessage = async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.messageId);
    if (!message) return res.status(404).json({ message: 'Message not found.' });

    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    message.deleted = true;
    message.content = '[Message deleted]';
    await message.save();

    emitToChannel(message.channel.toString(), 'message:deleted', { messageId: message._id });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

// POST /api/messages/:messageId/react
export const reactToMessage = async (req, res, next) => {
  try {
    const { emoji } = req.body;
    const message = await Message.findById(req.params.messageId);
    if (!message) return res.status(404).json({ message: 'Message not found.' });

    const reaction = message.reactions.find((r) => r.emoji === emoji);
    if (reaction) {
      const idx = reaction.users.indexOf(req.user._id);
      if (idx > -1) {
        reaction.users.splice(idx, 1);
        if (!reaction.users.length) {
          message.reactions = message.reactions.filter((r) => r.emoji !== emoji);
        }
      } else {
        reaction.users.push(req.user._id);
      }
    } else {
      message.reactions.push({ emoji, users: [req.user._id] });
    }

    await message.save();
    emitToChannel(message.channel.toString(), 'message:reaction', { messageId: message._id, reactions: message.reactions });

    res.json({ success: true, reactions: message.reactions });
  } catch (err) {
    next(err);
  }
};
