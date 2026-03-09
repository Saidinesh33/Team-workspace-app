import express from 'express';
import {
  createChannel,
  getChannels,
  getChannel,
  joinChannel,
  deleteChannel,
} from '../controllers/channelController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router({ mergeParams: true });

router.use(protect);

router.post('/', createChannel);
router.get('/', getChannels);
router.get('/:channelId', getChannel);
router.post('/:channelId/join', joinChannel);
router.delete('/:channelId', deleteChannel);

export default router;
