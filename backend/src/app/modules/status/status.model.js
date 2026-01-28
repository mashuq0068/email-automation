import mongoose from 'mongoose';

const StatusSchema = new mongoose.Schema({
  id: String,
  client_name: String,
  timestamp: Date
});

export default mongoose.model('StatusCheck', StatusSchema);
