import Status from './status.model.js';
import { v4 as uuid } from 'uuid';

export const getAllStatus = async () => {
  return Status.find({}, { _id: 0 }).limit(1000);
};

export const createStatus = async (client_name) => {
  if (!client_name) {
    throw new Error('client_name is required');
  }

  return Status.create({
    id: uuid(),
    client_name,
    timestamp: new Date()
  });
};
