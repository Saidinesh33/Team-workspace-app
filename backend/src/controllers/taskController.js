import Task from '../models/Task.js';
import Notification from '../models/Notification.js';
import { emitToChannel } from '../services/websocketService.js';

// POST /api/channels/:channelId/tasks
export const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, assignee, dueDate, tags } = req.body;
    const { channelId } = req.params;

    const task = await Task.create({
      title,
      description,
      priority,
      assignee,
      dueDate,
      tags,
      createdBy: req.user._id,
      channel: channelId,
      workspace: req.body.workspaceId,
    });

    const populated = await task.populate([
      { path: 'assignee', select: 'name avatar' },
      { path: 'createdBy', select: 'name avatar' },
    ]);

    emitToChannel(channelId, 'task:new', populated);

    // Notify assignee
    if (assignee && assignee !== req.user._id.toString()) {
      await Notification.create({
        recipient: assignee,
        type: 'task_assigned',
        title: `${req.user.name} assigned you a task`,
        body: title,
        relatedTask: task._id,
        relatedChannel: channelId,
        relatedWorkspace: req.body.workspaceId,
      });
    }

    res.status(201).json({ success: true, task: populated });
  } catch (err) {
    next(err);
  }
};

// GET /api/channels/:channelId/tasks
export const getTasks = async (req, res, next) => {
  try {
    const { status, assignee } = req.query;
    const filter = { channel: req.params.channelId };
    if (status) filter.status = status;
    if (assignee) filter.assignee = assignee;

    const tasks = await Task.find(filter)
      .populate('assignee', 'name avatar')
      .populate('createdBy', 'name avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, tasks });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/tasks/:taskId
export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.taskId, req.body, {
      new: true,
      runValidators: true,
    }).populate([
      { path: 'assignee', select: 'name avatar' },
      { path: 'createdBy', select: 'name avatar' },
    ]);

    if (!task) return res.status(404).json({ message: 'Task not found.' });

    emitToChannel(task.channel.toString(), 'task:updated', task);

    res.json({ success: true, task });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tasks/:taskId
export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found.' });

    emitToChannel(task.channel.toString(), 'task:deleted', { taskId: task._id });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
