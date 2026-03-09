import mongoose from 'mongoose';
import Workspace from '../models/Workspace.js';
import Channel from '../models/Channel.js';
import User from '../models/User.js';

// POST /api/workspaces
export const createWorkspace = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { name, description } = req.body;

    const [workspace] = await Workspace.create(
      [
        {
          name,
          description,
          owner: req.user._id,
          members: [{ user: req.user._id, role: 'admin' }],
        },
      ],
      { session }
    );

    // Create default general channel
    await Channel.create(
      [
        {
          name: 'general',
          description: 'General discussion',
          workspace: workspace._id,
          createdBy: req.user._id,
          members: [req.user._id],
        },
      ],
      { session }
    );

    await User.findByIdAndUpdate(
      req.user._id,
      { $addToSet: { workspaces: workspace._id } },
      { session }
    );

    await session.commitTransaction();
    res.status(201).json({ success: true, workspace });
  } catch (err) {
    await session.abortTransaction();
    next(err);
  } finally {
    session.endSession();
  }
};

// GET /api/workspaces
export const getMyWorkspaces = async (req, res, next) => {
  try {
    const workspaces = await Workspace.find({
      'members.user': req.user._id,
    }).populate('owner', 'name avatar');
    res.json({ success: true, workspaces });
  } catch (err) {
    next(err);
  }
};

// GET /api/workspaces/:workspaceId
export const getWorkspace = async (req, res, next) => {
  try {
    const workspace = await Workspace.findById(req.params.workspaceId)
      .populate('owner', 'name avatar email')
      .populate('members.user', 'name avatar email');

    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found.' });
    }

    res.json({ success: true, workspace });
  } catch (err) {
    next(err);
  }
};

// POST /api/workspaces/join
export const joinWorkspace = async (req, res, next) => {
  try {
    const { inviteCode } = req.body;
    const workspace = await Workspace.findOne({ inviteCode });

    if (!workspace) {
      return res.status(404).json({ message: 'Invalid invite code.' });
    }

    const alreadyMember = workspace.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (alreadyMember) {
      return res.status(409).json({ message: 'You are already a member of this workspace.' });
    }

    workspace.members.push({ user: req.user._id, role: 'member' });
    await workspace.save();

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { workspaces: workspace._id },
    });

    res.json({ success: true, workspace });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/workspaces/:workspaceId/members/:userId
export const removeMember = async (req, res, next) => {
  try {
    const workspace = await Workspace.findById(req.params.workspaceId);
    if (!workspace) return res.status(404).json({ message: 'Workspace not found.' });

    workspace.members = workspace.members.filter(
      (m) => m.user.toString() !== req.params.userId
    );
    await workspace.save();

    res.json({ success: true, message: 'Member removed.' });
  } catch (err) {
    next(err);
  }
};

// GET /api/workspaces/:workspaceId/activity
export const getActivityFeed = async (req, res, next) => {
  try {
    const { workspaceId } = req.params;

    const pipeline = [
      { $match: { workspace: new mongoose.Types.ObjectId(workspaceId) } },
      {
        $lookup: {
          from: 'users',
          localField: 'sender',
          foreignField: '_id',
          as: 'senderInfo',
        },
      },
      { $unwind: '$senderInfo' },
      {
        $lookup: {
          from: 'channels',
          localField: 'channel',
          foreignField: '_id',
          as: 'channelInfo',
        },
      },
      { $unwind: '$channelInfo' },
      { $sort: { createdAt: -1 } },
      { $limit: 50 },
      {
        $project: {
          content: 1,
          type: 1,
          createdAt: 1,
          'senderInfo.name': 1,
          'senderInfo.avatar': 1,
          'channelInfo.name': 1,
        },
      },
    ];

    const Message = mongoose.model('Message');
    const activity = await Message.aggregate(pipeline);

    res.json({ success: true, activity });
  } catch (err) {
    next(err);
  }
};
