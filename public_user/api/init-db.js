const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./data.db');

db.serialize(() => {
  // Podcasts Table (with editor_id mapping to MongoDB _id)
  db.run(`
    CREATE TABLE IF NOT EXISTS podcasts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      editor_id TEXT UNIQUE,
      title TEXT,
      description TEXT,
      category TEXT,
      artwork TEXT,
      featured INTEGER DEFAULT 0
    )
  `);

  // Episodes Table (with editor_id and editor_podcast_id mapping)
  db.run(`
    CREATE TABLE IF NOT EXISTS episodes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      editor_id TEXT UNIQUE,
      podcast_id INTEGER,
      editor_podcast_id TEXT,
      title TEXT,
      description TEXT,
      audio_url TEXT,
      duration INTEGER,
      published_at TEXT,
      FOREIGN KEY(podcast_id) REFERENCES podcasts(id)
    )
  `);

  // Users Table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      password TEXT,
      full_name TEXT,
      role TEXT DEFAULT 'user'
    )
  `);

  // History Table
  db.run(`
    CREATE TABLE IF NOT EXISTS history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      episode_id INTEGER,
      listened_at TEXT,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(episode_id) REFERENCES episodes(id)
    )
  `);

  // Bookmarks Table (Follows / Saved Shows)
  db.run(`
    CREATE TABLE IF NOT EXISTS bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      podcast_id INTEGER,
      created_at TEXT,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(podcast_id) REFERENCES podcasts(id),
      UNIQUE(user_id, podcast_id)
    )
  `);

  // Ratings/Reviews Table
  db.run(`
    CREATE TABLE IF NOT EXISTS ratings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      podcast_id INTEGER,
      rating INTEGER,
      review_text TEXT,
      created_at TEXT,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(podcast_id) REFERENCES podcasts(id),
      UNIQUE(user_id, podcast_id)
    )
  `);

  // Seed sample default admin/user
  db.get('SELECT COUNT(*) as c FROM users', (err, row) => {
    if (err) return console.error(err);
    if (row.c === 0) {
      // password: "password123" (simple clear text for seed, we will hash passwords in signup/login)
      const stmt = db.prepare('INSERT INTO users (email, password, full_name, role) VALUES (?,?,?,?)');
      stmt.run('user@vibestream.com', 'password123', 'Alex Mercer', 'user');
      stmt.run('admin@vibestream.com', 'admin123', 'System Administrator', 'admin');
      stmt.finalize();
      console.log('Seeded default users.');
    }
  });

  // Seed default podcasts if empty (as mock data before sync is run)
  db.get('SELECT COUNT(*) as c FROM podcasts', (err, row) => {
    if (err) return console.error(err);
    if (row.c === 0) {
      const samplePodcasts = [
        ['mock_1', 'The Synthesizer Chronicle', 'Explorations in sound design and synthesis.', 'Technology', 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=400&h=400&fit=crop', 1],
        ['mock_2', 'Analog vs Digital', 'Discussions about analog and digital audio.', 'Technology', 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?q=80&w=400&h=400&fit=crop', 0],
        ['mock_3', 'Silicon Whispers', 'Business and tech conversations.', 'Business', 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=400&h=400&fit=crop', 0]
      ];

      const stmt = db.prepare('INSERT INTO podcasts (editor_id,title,description,category,artwork,featured) VALUES (?,?,?,?,?,?)');
      for (const p of samplePodcasts) stmt.run(p);
      stmt.finalize(() => {
        db.get('SELECT id FROM podcasts WHERE title = ?', ['The Synthesizer Chronicle'], (e, r) => {
          if (e) return console.error(e);
          const pid = r.id;
          const ep = db.prepare('INSERT INTO episodes (editor_id,podcast_id,editor_podcast_id,title,description,audio_url,duration,published_at) VALUES (?,?,?,?,?,?,?,?)');
          ep.run('mock_ep_1', pid, 'mock_1', 'Ep 42: Analog vs Digital', 'A deep look at analog and digital systems.', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', 3600, '2024-10-01');
          ep.finalize(() => {
            console.log('Seeded default podcasts & episodes.');
            db.close();
          });
        });
      });
    } else {
      db.close();
    }
  });
});
