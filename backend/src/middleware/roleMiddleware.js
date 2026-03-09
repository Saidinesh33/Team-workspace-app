import Workspace from '../models/Workspace.js';

/**
 * Check if user has the required role in a workspace.
 * Requires req.params.workspaceId to be set.
 */
export const requireWorkspaceRole = (...roles) => {
  return async (req, res, next) => {
    const workspaceId = req.params.workspaceId || req.body.workspaceId;
    if (!workspaceId) {
      return res.status(400).json({ message: 'Workspace ID required.' });
    }

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found.' });
    }

    const member = workspace.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    );

    // Owner always has admin rights
    const isOwner = workspace.owner.toString() === req.user._id.toString();

    if (isOwner || (member && roles.includes(member.role))) {
      req.workspace = workspace;
      return next();
    }

    return res.status(403).json({ message: 'Insufficient permissions.' });
  };
};
