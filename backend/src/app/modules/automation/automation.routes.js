import express from 'express';
import {
  getAllController,
  getByIdController,
  createController,
  updateController,
  deleteController,
  testController
} from './automation.controller.js';

const router = express.Router();

router.get('/', getAllController);
router.get('/:id', getByIdController);
router.post('/', createController);
router.put('/:id', updateController);
router.delete('/:id', deleteController);
router.post('/:id/test', testController);

export default router;
