import Automation from './automation.model.js';
import { v4 as uuid } from 'uuid';
import { traverseFlow } from '../../utils/traverseFlow.js';    


// Service to get all automations
export const getAllAutomations = () => {
  return Automation.find().sort({ updatedAt: -1 });
};

// Service to get an automation by ID
export const getAutomationById = (id) => {
  return Automation.findOne({ id });
};

// Service to create a new automation
export const createAutomation = (data) => {
  return Automation.create({
    ...data,
    id: uuid(),
    createdAt: new Date(),
    updatedAt: new Date()
  });
};

// Service to update an existing automation
export const updateAutomation = (id, data) => {
  return Automation.findOneAndUpdate(
    { id },
    { ...data, updatedAt: new Date() },
    { new: true }
  );
};

// Service to delete an automation
export const deleteAutomation = (id) => {
  return Automation.findOneAndDelete({ id });
};

// Service to test an automation run
export const testAutomationRun = async (id, testEmail) => {
  const automation = await getAutomationById(id);
  if (!automation) throw new Error('Automation not found');

  // Determine recipient emails
  let recipientEmails = [];
  if (testEmail) {
    recipientEmails = [testEmail];
  } else if (automation.recipientEmails && automation.recipientEmails.length > 0) {
    recipientEmails = automation.recipientEmails;
  } else {
    
    const error = new Error('No recipient email provided');
    error.statusCode = 400; // custom property for controller
    throw error;
  }

  const executionLog = await traverseFlow(
    automation.flowData.nodes,
    automation.flowData.edges,
    recipientEmails
  );

  return { executionLog, recipientsUsed: recipientEmails };
};

