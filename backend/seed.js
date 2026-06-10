require('dotenv').config();
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

const USERS = [
  { username: 'alex', email: 'alex@example.com', bio: 'Full-stack dev | Coffee addict' },
  { username: 'jordan', email: 'jordan@example.com', bio: 'Designer & illustrator' },
  { username: 'sam', email: 'sam@example.com', bio: 'Building cool things' },
  { username: 'riley', email: 'riley@example.com', bio: 'Open source enthusiast' },
  { username: 'taylor', email: 'taylor@example.com', bio: 'Photography | Travel | Code' },
];

const POSTS = [
  { userId: 1, content: 'Just shipped a new feature! Feeling great about the team today. #WebDev' },
  { userId: 2, content: 'Hot take: less is more when it comes to UI design. #Design #Minimalism' },
  { userId: 3, content: 'Anyone else here working on side projects this weekend? #Code #SideProjects' },
  { userId: 1, content: 'CSS Grid is honestly one of the best things to happen to web development. #WebDev #CSS' },
  { userId: 4, content: 'Reading "Clean Code" for the third time. Still finding new insights. #Code' },
  { userId: 5, content: 'Golden hour photography hits different. #Photography' },
  { userId: 2, content: 'New dribbble shot just dropped! #Design #UI' },
  { userId: 3, content: 'Debugging at 2am. Send coffee. #Code #DevLife' },
  { userId: 1, content: 'Hot take: TypeScript makes JavaScript actually enjoyable. #WebDev #TypeScript' },
  { userId: 4, content: 'Just contributed to my first open source PR! #OpenSource #Code' },
  { userId: 5, content: 'Planning my next travel adventure. Any recommendations? #Travel' },
  { userId: 3, content: 'Built a CLI tool this weekend. 10/10 would recommend Rust for CLIs. #Code #Rust' },
  { userId: 2, content: 'Color theory is underrated in web development. #Design #WebDev' },
  { userId: 4, content: 'Database indexing is like magic. SELECT queries went from 2s to 5ms. #Code #Database' },
];

const COMMENTS = [
  { postId: 1, userId: 2, content: 'Congrats! What did you ship?' },
  { postId: 1, userId: 3, content: 'Love to hear it! 🔥' },
  { postId: 2, userId: 1, content: 'Totally agree. White space is your friend.' },
  { postId: 3, userId: 5, content: 'Working on a photo portfolio site!' },
  { postId: 4, userId: 4, content: 'CSS Grid + Flexbox = unbeatable combo' },
  { postId: 5, userId: 1, content: 'That book is timeless. Uncle Bob knows his stuff.' },
  { postId: 6, userId: 2, content: 'Where was this taken?' },
  { postId: 8, userId: 1, content: 'Sending virtual coffee ☕' },
  { postId: 9, userId: 3, content: 'Preach! TypeScript saved my career.' },
  { postId: 10, userId: 2, content: 'Welcome to the club! What project?' },
  { postId: 12, userId: 4, content: 'Rust is amazing. Tried it last month.' },
  { postId: 14, userId: 1, content: 'Indexes are definitely underrated.' },
];

const LIKES = [
  { postId: 1, userId: 2 }, { postId: 1, userId: 3 }, { postId: 1, userId: 4 },
  { postId: 2, userId: 1 }, { postId: 2, userId: 3 },
  { postId: 3, userId: 1 }, { postId: 3, userId: 5 },
  { postId: 4, userId: 2 }, { postId: 4, userId: 3 }, { postId: 4, userId: 5 },
  { postId: 5, userId: 1 }, { postId: 5, userId: 4 },
  { postId: 6, userId: 2 }, { postId: 6, userId: 3 },
  { postId: 7, userId: 1 }, { postId: 7, userId: 4 },
  { postId: 8, userId: 1 }, { postId: 8, userId: 5 },
  { postId: 9, userId: 2 }, { postId: 9, userId: 4 },
  { postId: 10, userId: 1 }, { postId: 10, userId: 3 }, { postId: 10, userId: 5 },
  { postId: 12, userId: 1 }, { postId: 12, userId: 2 },
  { postId: 14, userId: 3 }, { postId: 14, userId: 5 },
];

const FOLLOWS = [
  { follower: 1, followed: 2 }, { follower: 1, followed: 3 },
  { follower: 2, followed: 1 }, { follower: 2, followed: 4 },
  { follower: 3, followed: 1 }, { follower: 3, followed: 5 },
  { follower: 4, followed: 2 }, { follower: 4, followed: 3 },
  { follower: 5, followed: 1 }, { follower: 5, followed: 4 },
];

async function seed() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    multipleStatements: true,
  });

  try {
    console.log('Seeding database...');

    // Clear existing data
    await pool.execute('SET FOREIGN_KEY_CHECKS = 0');
    await pool.execute('TRUNCATE TABLE follows');
    await pool.execute('TRUNCATE TABLE likes');
    await pool.execute('TRUNCATE TABLE comments');
    await pool.execute('TRUNCATE TABLE posts');
    await pool.execute('TRUNCATE TABLE users');
    await pool.execute('SET FOREIGN_KEY_CHECKS = 1');

    // Create users
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('password123', salt);

    for (const u of USERS) {
      await pool.execute(
        'INSERT INTO users (username, email, password_hash, bio) VALUES (?, ?, ?, ?)',
        [u.username, u.email, passwordHash, u.bio]
      );
      console.log(`  Created user: ${u.username} (password: "password123")`);
    }

    // Create posts
    for (const p of POSTS) {
      await pool.execute(
        'INSERT INTO posts (user_id, content) VALUES (?, ?)',
        [p.userId, p.content]
      );
    }
    console.log(`  Created ${POSTS.length} posts`);

    // Create comments
    for (const c of COMMENTS) {
      await pool.execute(
        'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)',
        [c.postId, c.userId, c.content]
      );
    }
    console.log(`  Created ${COMMENTS.length} comments`);

    // Create likes
    for (const l of LIKES) {
      await pool.execute(
        'INSERT IGNORE INTO likes (post_id, user_id) VALUES (?, ?)',
        [l.postId, l.userId]
      );
    }
    console.log(`  Created ${LIKES.length} likes`);

    // Create follows
    for (const f of FOLLOWS) {
      await pool.execute(
        'INSERT IGNORE INTO follows (follower_id, followed_id) VALUES (?, ?)',
        [f.follower, f.followed]
      );
    }
    console.log(`  Created ${FOLLOWS.length} follows`);

    console.log('\nSeed complete! All users have password: password123');
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await pool.end();
  }
}

seed();
