import express from 'express';
import cors from 'cors';
import studentRoutes from './routes/studentRoutes';

const app = express();

// Enable CORS for frontend requests
app.use(cors({
  origin: '*', // In production, replace with specific frontend domain
  credentials: true
}));

// Parse JSON bodies
app.use(express.json());

// API Routes
app.use('/api', studentRoutes);

// Base route for health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date() });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

export default app;
