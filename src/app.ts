import express, { type Request, type Response } from 'express';
import { Pool } from 'pg';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Initialize PostgreSQL Pool connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Test database connection immediately on startup
pool.connect((err, client, release) => {
  if (err) {
    return console.error('❌ Error acquiring database client:', err.stack);
  }
  console.log('✅ Connected to localized PostgreSQL instance successfully!');
  release();
});

// Root landing route handler (Fixes "Cannot GET /")
app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'ACTIVE',
    service: 'AetherFlow API Engine',
    endpoints: {
      healthCheck: '/health',
    },
  });
});

// Health check API route
app.get('/health', async (req: Request, res: Response) => {
  try {
    const dbResult = await pool.query('SELECT NOW()');
    res.status(200).json({
      status: 'UP',
      database: 'CONNECTED',
      timestamp: dbResult.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({ status: 'DOWN', error: (error as Error).message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Express server running on http://localhost:${PORT}`);
});
