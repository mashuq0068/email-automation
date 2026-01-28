import express from 'express';
import {
  getStatusList,
  createStatusRecord
} from './status.controller.js';

const router = express.Router();

router.get('/', getStatusList);
router.post('/', createStatusRecord);

export default router;
