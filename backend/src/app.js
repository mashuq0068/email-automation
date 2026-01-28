import express from 'express';
import cors from './app/config/cors.js';
import statusRoute from './app/modules/status/status.routes.js';
import automationRoutes from './app/modules/automation/automation.routes.js';
import dotenv from 'dotenv';
dotenv.config();


const app = express();
// system middlewares
app.use(cors);
app.use(express.json());

// application routes
app.use('/api/status', statusRoute );
app.use('/api/automations', automationRoutes);
// health check route
app.use('/api/health', (req, res) => {
  res.json({ status: 'OK' });
});

export default app;
