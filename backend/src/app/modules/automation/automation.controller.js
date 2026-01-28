import * as automationService from './automation.service.js';

// Controller to handle getting all automations
export const getAllController = async (req, res) => {
  try {
    const data = await automationService.getAllAutomations();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Controller to handle getting an automation by ID
export const getByIdController = async (req, res) => {
  try {
    const data = await automationService.getAutomationById(req.params.id);
    if (!data) return res.status(404).json({ error: 'Automation not found' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Controller to handle creating a new automation
export const createController = async (req, res) => {
  try {
    const created = await automationService.createAutomation(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Controller to handle updating an existing automation
export const updateController = async (req, res) => {
  try {
    const updated = await automationService.updateAutomation(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Automation not found' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Controller to handle deleting an automation
export const deleteController = async (req, res) => {
  try {
    await automationService.deleteAutomation(req.params.id);
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Controller to handle testing an automation run
export const testController = async (req, res) => {
  try {
    const result = await automationService.testAutomationRun(req.params.id, req.body.testEmail);
    res.status(200).json({
      success: true,
      message: 'Test run completed',
      ...result
    });
  } catch (err) {
    console.error('Test run error:', err);
    if (err.statusCode === 400) {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
};

