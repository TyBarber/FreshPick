const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL || 'postgresql:///freshpick';

const pool = new Pool({
  connectionString,
});

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
};
