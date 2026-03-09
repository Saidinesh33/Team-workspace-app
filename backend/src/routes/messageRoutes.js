import express from 'express';
import {
  sendMessage,
  getMessages,
  editMessage,
  deleteMessage,
  reactToMessage,
} from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../services/fileUploadService.js';

const router = express.Router();

router.use(protect);

// Channel message routes
router.get('/channels/:channelId/messages', getMessages);
router.post('/channels/:channelId/messages', upload.single('file'), sendMessage);

// Message-level routes
router.patch('/messages/:messageId', editMessage);
router.delete('/messages/:messageId', deleteMessage);
router.post('/messages/:messageId/react', reactToMessage);

export default router;
