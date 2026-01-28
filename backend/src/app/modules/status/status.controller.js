import * as statusService from './status.service.js';

export const getStatusList = async (req, res) => {
  try {
    const data = await statusService.getAllStatus();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const createStatusRecord = async (req, res) => {
  try {
    const record = await statusService.createStatus(req.body.client_name);
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
