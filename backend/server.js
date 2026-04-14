import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import topicsRoutes from './routes/topics.js';
import questionsRoutes from './routes/questions.js';
import attemptsRoutes from './routes/attempts.js';

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/topics', topicsRoutes);
app.use('/api/questions', questionsRoutes);
app.use('/api/attempts', attemptsRoutes);

app.get('/api/health', (_, res) => res.json({ status: 'QuizBloom API running 🌸' }));

app.listen(PORT, () => console.log(`🌸 QuizBloom backend running on http://localhost:${PORT}`));
