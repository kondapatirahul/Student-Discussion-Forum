const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const healthRoutes = require('./routes/health.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const authRoutes = require('./routes/auth.routes');
const postRoutes = require('./routes/post.routes');

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://127.0.0.1:5500')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origin is not allowed by CORS'));
  }
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/api', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Student Discussion Forum API',
    version: '1.0.0'
  });
});

app.use('/api/health', healthRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);

// Community modules are independently installed and mounted by name.
const fs = require('fs');
const path = require('path');
const communityDirectory = path.join(__dirname, 'community');
for (const name of ['bookmarks', 'drafts', 'following', 'reports', 'study-groups', 'polls', 'events', 'resources', 'planner', 'peer-help', 'flashcards', 'focus-log', 'course-notes', 'assignment-tracker', 'reading-list', 'project-journal', 'exam-calendar', 'skill-roadmap', 'internship-log', 'feedback-journal', 'discussion-collections', 'topic-watch', 'course-glossary', 'study-checklists', 'question-bank', 'unanswered', 'active-threads', 'popular-threads', 'my-conversations', 'my-published', 'accepted-answers', 'thread-alerts', 'reply-search', 'student-directory', 'related-threads', 'thread-notes', 'reply-bookmarks', 'reading-queue', 'thread-reminders', 'thread-reflections', 'category-insights', 'participation-calendar', 'reply-latency', 'group-participation', 'moderation-overview']) {
  const filename = path.join(communityDirectory, `${name}.routes.js`);
  if (fs.existsSync(filename)) app.use(`/api/community/${name}`, require(filename));
}


app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

app.use((error, _req, res, _next) => {
  const status = error.status || 500;
  res.status(status).json({
    success: false,
    message: status === 500 ? 'Internal server error' : error.message
  });
});

module.exports = app;
