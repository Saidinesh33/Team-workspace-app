import Channel from '../models/Channel.js';
import Workspace from '../models/Workspace.js';

// POST /api/workspaces/:workspaceId/channels
export const createChannel = async (req, res, next) => {
  try {
    const { name, description, type } = req.body;
    const { workspaceId } = req.params;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ message: 'Workspace not found.' });

    const channel = await Channel.create({
      name,
      description,
      type: type || 'public',
      workspace: workspaceId,
      createdBy: req.user._id,
      members: [req.user._id],
    });

    res.status(201).json({ success: true, channel });
  } catch (err) {
    next(err);
  }
};

// GET /api/workspaces/:workspaceId/channels
export const getChannels = async (req, res, next) => {
  try {
    const channels = await Channel.find({
      workspace: req.params.workspaceId,
      $or: [
        { type: 'public' },
        { members: req.user._id },
      ],
    }).select('name description type members createdAt');

    res.json({ success: true, channels });
  } catch (err) {
    next(err);
  }
};

// GET /api/channels/:channelId
export const getChannel = async (req, res, next) => {
  try {
    const channel = await Channel.findById(req.params.channelId)
      .populate('members', 'name avatar email')
      .populate('createdBy', 'name avatar');

    if (!channel) return res.status(404).json({ message: 'Channel not found.' });

    res.json({ success: true, channel });
  } catch (err) {
    next(err);
  }
};

// POST /api/channels/:channelId/join
export const joinChannel = async (req, res, next) => {
  try {
    const channel = await Channel.findById(req.params.channelId);
    if (!channel) return res.status(404).json({ message: 'Channel not found.' });

    if (channel.members.includes(req.user._id)) {
      return res.status(409).json({ message: 'Already a member.' });
    }

    channel.members.push(req.user._id);
    await channel.save();

    res.json({ success: true, message: 'Joined channel.' });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/channels/:channelId
export const deleteChannel = async (req, res, next) => {
  try {
    const channel = await Channel.findById(req.params.channelId);
    if (!channel) return res.status(404).json({ message: 'Channel not found.' });

    if (channel.name === 'general') {
      return res.status(403).json({ message: 'Cannot delete the general channel.' });
    }

    await channel.deleteOne();
    res.json({ success: true, message: 'Channel deleted.' });
  } catch (err) {
    next(err);
  }
};
