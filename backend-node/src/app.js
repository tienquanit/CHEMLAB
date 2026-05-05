const express = require('express');
const cors = require('cors');

const compression = require('compression');
const path = require('path');
const fs = require('fs');


const authRoutes = require('./routes/authRoutes');

const aiRoutes = require('./routes/aiRoutes');
const chemlabRoutes = require('./routes/chemlabRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');

const app = express();

// Middleware
app.use(compression());
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/chemlab', chemlabRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api', aiRoutes); // Alias for flexible routing

// Health check
app.get('/', (req, res) => {
    res.json({ message: 'ChemLab 3D API is running' });
});

module.exports = app;
