const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const DB_FILE = path.join(__dirname, 'data.db');
const JWT_SECRET = process.env.JWT_SECRET || 'vibestream-public-jwt-secret-9988';
const EDITOR_API_URL = process.env.VITE_EDITOR_API_URL || 'http://localhost:4001';
const PUBLIC_SYSTEM_API_KEY = process.env.PUBLIC_SYSTEM_API_KEY || 'public-system-key';

// Initialize DB if missing
if (!fs.existsSync(DB_FILE)) {
  console.log('Database missing, initializing...');
  require('./init-db');
}

const db = new sqlite3.Database(DB_FILE);
const app = express();
app.use(cors());
app.use(express.json());

// Auth Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.status(401).json({ error: 'Access token required' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = user;
    next();
  });
}

// Optional Auth Middleware (for logging history on stream if logged in)
function optionalAuthenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    return next();
  }
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (!err) {
      req.user = user;
    }
    next();
  });
}

// Auth Routes
app.post('/api/auth/register', (req, res) => {
  const { email, password, fullName } = req.body;
  if (!email || !password || !fullName) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (password.length < 12) {
    return res.status(400).json({ error: 'Password must be at least 12 characters long' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const stmt = db.prepare('INSERT INTO users (email, password, full_name, role) VALUES (?, ?, ?, ?)');
  
  stmt.run(email, hashedPassword, fullName, 'user', function(err) {
    if (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(409).json({ error: 'Email address already registered' });
      }
      return res.status(500).json({ error: err.message });
    }
    
    const token = jwt.sign({ id: this.lastID, email, fullName, role: 'user' }, JWT_SECRET, { expiresIn: '24h' });
    res.status(201).json({ token, user: { id: this.lastID, email, fullName, role: 'user' } });
  });
  stmt.finalize();
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    // support both plain-text seeds and bcrypt-hashed passwords
    const isValid = user.password.startsWith('$2') 
      ? bcrypt.compareSync(password, user.password)
      : password === user.password;

    if (!isValid) return res.status(401).json({ error: 'Invalid email or password' });

    const token = jwt.sign({ id: user.id, email: user.email, fullName: user.full_name, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, email: user.email, fullName: user.full_name, role: user.role } });
  });
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  db.get('SELECT id, email, full_name, role FROM users WHERE id = ?', [req.user.id], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  });
});

// Sync Webhook (Pulls published podcasts from Editor server)
async function performSync() {
  console.log(`[Sync] Initiating podcast catalog sync with Editor Server at ${EDITOR_API_URL}...`);
  try {
    const response = await fetch(`${EDITOR_API_URL}/api/public/podcasts`, {
      headers: { 'X-API-Key': PUBLIC_SYSTEM_API_KEY }
    });
    if (!response.ok) {
      throw new Error(`Editor API responded with status ${response.status}`);
    }
    const podcasts = await response.json();
    console.log(`[Sync] Retrieved ${podcasts.length} published podcasts from Editor.`);

    // 1. Process podcasts
    for (const p of podcasts) {
      await new Promise((resolve, reject) => {
        db.run(
          `INSERT INTO podcasts (editor_id, title, description, category, artwork, featured)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(editor_id) DO UPDATE SET
             title = excluded.title,
             description = excluded.description,
             category = excluded.category,
             artwork = excluded.artwork,
             featured = excluded.featured`,
          [p._id, p.title, p.description, p.category, p.imageUrl || p.artwork, p.featured ? 1 : 0],
          function(err) {
            if (err) reject(err);
            else resolve(this.lastID);
          }
        );
      });

      // Get local podcast ID
      const localPod = await new Promise((resolve, reject) => {
        db.get('SELECT id FROM podcasts WHERE editor_id = ?', [p._id], (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      });

      if (localPod) {
        // Fetch episodes for this podcast
        const epResponse = await fetch(`${EDITOR_API_URL}/api/public/podcasts/${p._id}/episodes`, {
          headers: { 'X-API-Key': PUBLIC_SYSTEM_API_KEY }
        });
        if (epResponse.ok) {
          const episodes = await epResponse.json();
          for (const e of episodes) {
            await new Promise((resolve, reject) => {
              db.run(
                `INSERT INTO episodes (editor_id, podcast_id, editor_podcast_id, title, description, audio_url, duration, published_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                 ON CONFLICT(editor_id) DO UPDATE SET
                   title = excluded.title,
                   description = excluded.description,
                   audio_url = excluded.audio_url,
                   duration = excluded.duration,
                   published_at = excluded.published_at`,
                [e._id, localPod.id, p._id, e.title, e.description, e.audioUrl || e.audio_url, e.duration, e.publishedAt || e.published_at],
                (err) => {
                  if (err) reject(err);
                  else resolve();
                }
              );
            });
          }
        }
      }
    }
    console.log('[Sync] Sync completed successfully.');
    return { success: true, count: podcasts.length };
  } catch (error) {
    console.error('[Sync] Sync failed:', error.message);
    return { success: false, error: error.message };
  }
}

app.post('/api/sync', async (req, res) => {
  const result = await performSync();
  if (result.success) {
    res.json({ message: 'Sync complete', count: result.count });
  } else {
    res.status(502).json({ error: 'Failed to sync with editor backend', details: result.error });
  }
});

// Catalog Routes
app.get('/api/podcasts', (req, res) => {
  const { featured, q, category } = req.query;
  let query = 'SELECT id, editor_id, title, description, category, artwork, featured FROM podcasts';
  const params = [];

  const conditions = [];
  if (featured === 'true') {
    conditions.push('featured = 1');
  }
  if (category) {
    conditions.push('category = ?');
    params.push(category);
  }
  if (q) {
    conditions.push('(title LIKE ? OR description LIKE ? OR category LIKE ?)');
    const searchTerm = `%${q}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  
  query += ' ORDER BY id DESC';

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/api/categories', (req, res) => {
  db.all('SELECT DISTINCT category FROM podcasts WHERE category IS NOT NULL AND category != ""', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.map(r => r.category));
  });
});

app.get('/api/podcasts/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT id, editor_id, title, description, category, artwork, featured FROM podcasts WHERE id = ?', [id], (err, podcast) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!podcast) return res.status(404).json({ error: 'Podcast not found' });
    
    db.all('SELECT id, editor_id, title, description, audio_url, duration, published_at FROM episodes WHERE podcast_id = ? ORDER BY published_at DESC', [id], (e, episodes) => {
      if (e) return res.status(500).json({ error: e.message });
      podcast.episodes = episodes;
      res.json(podcast);
    });
  });
});

app.get('/api/episodes/:id/stream', optionalAuthenticateToken, (req, res) => {
  const id = req.params.id;
  db.get('SELECT id, audio_url, podcast_id FROM episodes WHERE id = ?', [id], (err, episode) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!episode) return res.status(404).json({ error: 'Episode not found' });

    // Log to history if user is authenticated
    if (req.user) {
      const now = new Date().toISOString();
      db.run('INSERT INTO history (user_id, episode_id, listened_at) VALUES (?, ?, ?)', [req.user.id, episode.id, now], (historyErr) => {
        if (historyErr) console.error('Failed to log listening history:', historyErr.message);
      });
    }

    res.json({ audio_url: episode.audio_url });
  });
});

// Follow / Bookmark Show (Protected)
app.post('/api/podcasts/:id/follow', authenticateToken, (req, res) => {
  const podcastId = req.params.id;
  db.get('SELECT id FROM bookmarks WHERE user_id = ? AND podcast_id = ?', [req.user.id, podcastId], (err, bookmark) => {
    if (err) return res.status(500).json({ error: err.message });

    if (bookmark) {
      // Unfollow
      db.run('DELETE FROM bookmarks WHERE user_id = ? AND podcast_id = ?', [req.user.id, podcastId], (delErr) => {
        if (delErr) return res.status(500).json({ error: delErr.message });
        res.json({ followed: false });
      });
    } else {
      // Follow
      const now = new Date().toISOString();
      db.run('INSERT INTO bookmarks (user_id, podcast_id, created_at) VALUES (?, ?, ?)', [req.user.id, podcastId, now], (insErr) => {
        if (insErr) return res.status(500).json({ error: insErr.message });
        res.json({ followed: true });
      });
    }
  });
});

app.get('/api/podcasts/:id/follow-status', authenticateToken, (req, res) => {
  const podcastId = req.params.id;
  db.get('SELECT id FROM bookmarks WHERE user_id = ? AND podcast_id = ?', [req.user.id, podcastId], (err, bookmark) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ followed: !!bookmark });
  });
});

// Rate / Review Show (Protected)
app.post('/api/podcasts/:id/rate', authenticateToken, (req, res) => {
  const podcastId = req.params.id;
  const { rating, reviewText } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
  }

  const now = new Date().toISOString();
  db.run(
    `INSERT INTO ratings (user_id, podcast_id, rating, review_text, created_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(user_id, podcast_id) DO UPDATE SET
       rating = excluded.rating,
       review_text = excluded.review_text,
       created_at = excluded.created_at`,
    [req.user.id, podcastId, rating, reviewText || '', now],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, rating, reviewText });
    }
  );
});

app.get('/api/podcasts/:id/rating', authenticateToken, (req, res) => {
  const podcastId = req.params.id;
  db.get('SELECT rating, review_text FROM ratings WHERE user_id = ? AND podcast_id = ?', [req.user.id, podcastId], (err, userRating) => {
    if (err) return res.status(500).json({ error: err.message });
    
    db.get('SELECT AVG(rating) as avg, COUNT(rating) as count FROM ratings WHERE podcast_id = ?', [podcastId], (avgErr, stats) => {
      if (avgErr) return res.status(500).json({ error: avgErr.message });
      
      res.json({
        userRating: userRating || null,
        averageRating: stats.avg ? parseFloat(stats.avg.toFixed(1)) : 0,
        totalRatings: stats.count
      });
    });
  });
});

// User Profile Stats & Playlists
app.get('/api/profile', authenticateToken, (req, res) => {
  const userId = req.user.id;

  // Gather stats: listening count, bookmark count, reviews count
  const promises = [
    new Promise((resolve, reject) => {
      db.get('SELECT COUNT(*) as c FROM history WHERE user_id = ?', [userId], (err, r) => err ? reject(err) : resolve(r.c));
    }),
    new Promise((resolve, reject) => {
      db.get('SELECT COUNT(*) as c FROM bookmarks WHERE user_id = ?', [userId], (err, r) => err ? reject(err) : resolve(r.c));
    }),
    new Promise((resolve, reject) => {
      db.get('SELECT COUNT(*) as c FROM ratings WHERE user_id = ?', [userId], (err, r) => err ? reject(err) : resolve(r.c));
    }),
    // History records (join to episodes and podcasts)
    new Promise((resolve, reject) => {
      db.all(
        `SELECT h.listened_at, e.title as episode_title, e.id as episode_id, p.title as podcast_title, p.artwork, p.id as podcast_id
         FROM history h
         JOIN episodes e ON h.episode_id = e.id
         JOIN podcasts p ON e.podcast_id = p.id
         WHERE h.user_id = ?
         ORDER BY h.listened_at DESC
         LIMIT 20`,
        [userId],
        (err, rows) => err ? reject(err) : resolve(rows)
      );
    }),
    // Bookmarked podcasts
    new Promise((resolve, reject) => {
      db.all(
        `SELECT p.id, p.title, p.category, p.artwork, p.description
         FROM bookmarks b
         JOIN podcasts p ON b.podcast_id = p.id
         WHERE b.user_id = ?
         ORDER BY b.created_at DESC`,
        [userId],
        (err, rows) => err ? reject(err) : resolve(rows)
      );
    }),
    // Ratings lists
    new Promise((resolve, reject) => {
      db.all(
        `SELECT r.rating, r.review_text, r.created_at, p.title as podcast_title, p.artwork, p.id as podcast_id
         FROM ratings r
         JOIN podcasts p ON r.podcast_id = p.id
         WHERE r.user_id = ?
         ORDER BY r.created_at DESC`,
        [userId],
        (err, rows) => err ? reject(err) : resolve(rows)
      );
    })
  ];

  Promise.all(promises)
    .then(([historyCount, bookmarksCount, reviewsCount, history, bookmarks, reviews]) => {
      res.json({
        stats: {
          hoursListened: Math.round(historyCount * 0.5 * 10) / 10, // assume average of 30 mins (0.5h) per listen
          reviews: reviewsCount,
          following: bookmarksCount
        },
        history,
        bookmarks,
        reviews
      });
    })
    .catch((err) => {
      res.status(500).json({ error: err.message });
    });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Public API listening on http://localhost:${PORT}`);
  // Run initial sync on startup asynchronously
  performSync();
});
