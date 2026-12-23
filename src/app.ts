import express from 'express';
// require('dotenv').config()
export const app = express();

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});