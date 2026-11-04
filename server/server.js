require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = express();
fs.mkdirSync(path.join(__dirname, 'uploads'), { recursive: true });
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/items', require('./routes/items'));
app.use((err, req, res, next) => res.status(400).json({ message: err.message }));

const PORT = process.env.PORT || 5000;

async function connectDatabase() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lostlink';

  try {
    await mongoose.connect(uri);
    console.log(`Connected to MongoDB: ${uri}`);
  } catch (err) {
    if (process.env.MONGO_URI) {
      throw err;
    }

    console.warn('Local MongoDB not found. Starting in-memory database for development...');
    const memoryMongo = await MongoMemoryServer.create();
    await mongoose.connect(memoryMongo.getUri('lostlink'));
    console.log(`Connected to in-memory MongoDB: ${memoryMongo.getUri('lostlink')}`);
  }
}

connectDatabase()
  .then(() => app.listen(PORT, () => console.log(`Lost Link API on :${PORT}`)))
  .catch((e) => { console.error('Database connection failed:', e.message); process.exit(1); });
