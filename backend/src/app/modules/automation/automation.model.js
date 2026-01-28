import mongoose from 'mongoose';

const AutomationSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  flowData: { type: Object, required: true },
  recipientEmails: [String],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { strict: false });

export default mongoose.model('Automation', AutomationSchema);
