import express from 'express';

export const app = express();

app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 200,
    message: 'Welcome to My API. The service is up and running.',
    timestamp: new Date().toISOString(),
  });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});