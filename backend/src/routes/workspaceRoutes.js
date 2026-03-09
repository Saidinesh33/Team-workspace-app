import express from 'express';
import {
  createWorkspace,
  getMyWorkspaces,
  getWorkspace,
  joinWorkspace,
  removeMember,
  getActivityFeed,
} from '../controllers/workspaceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireWorkspaceRole } from '../middleware/roleMiddleware.js';
import channelRoutes from './channelRoutes.js';

const router = express.Router();

router.use(protect);

router.post('/', createWorkspace);
router.get('/', getMyWorkspaces);
router.post('/join', joinWorkspace);
router.get('/:workspaceId', getWorkspace);
router.get('/:workspaceId/activity', getActivityFeed);
router.delete(
  '/:workspaceId/members/:userId',
  requireWorkspaceRole('admin'),
  removeMember
);

// Nested channel routes
router.use('/:workspaceId/channels', channelRoutes);

export default router;
