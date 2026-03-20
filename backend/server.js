const express = require('express');
const cors = require('cors');
const db = require('./db/client');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

function getCurrentMonth() {
  return new Date().getMonth() + 1;
}

function monthWrap(value) {
  if (value < 1) return 12;
  if (value > 12) return 1;
  return value;
}

function getSeasonStatus(startMonth, endMonth, currentMonth = getCurrentMonth()) {
  if (startMonth <= endMonth) {
    if (currentMonth >= startMonth && currentMonth <= endMonth) return 'in-season';
    if (currentMonth === monthWrap(startMonth - 1)) return 'coming-soon';
    if (currentMonth === monthWrap(endMonth + 1)) return 'leaving-season';
    return 'out-of-season';
  }

  if (currentMonth >= startMonth || currentMonth <= endMonth) return 'in-season';
  if (currentMonth === monthWrap(startMonth - 1)) return 'coming-soon';
  if (currentMonth === monthWrap(endMonth + 1)) return 'leaving-season';
  return 'out-of-season';
}

function serializeProduce(row, regionId) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    type: row.category,
    shortDescription: row.short_description,
    image: row.image_url || '',
    imageNote: row.image_note,
    pickingTips: row.picking_tips || [],
    storageTips: row.storage_tip,
    buyFrom: row.buy_from || [],
    seasonStart: row.season_start,
    seasonEnd: row.season_end,
    seasonStatus: getSeasonStatus(row.season_start, row.season_end),
    sourceConfidence: row.source_confidence,
    sourceLabels: row.source_labels || [],
    regionId,
  };
}

async function regionExists(regionId) {
  const result = await db.query('SELECT 1 FROM regions WHERE id = $1 LIMIT 1', [regionId]);
  return result.rowCount > 0;
}

app.get('/api/regions', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT
        r.id,
        r.name,
        COALESCE(
          ARRAY_AGG(rs.state_code ORDER BY rs.state_code)
            FILTER (WHERE rs.state_code IS NOT NULL),
          ARRAY[]::CHAR(2)[]
        ) AS states
      FROM regions r
      LEFT JOIN region_states rs ON rs.region_id = r.id
      GROUP BY r.id, r.name
      ORDER BY r.name;
    `);

    return res.json(result.rows);
  } catch (error) {
    console.error('Failed to load regions:', error);
    return res.status(500).json({ message: 'Unable to load regions.' });
  }
});

app.get('/api/produce', async (req, res) => {
  const regionId = req.query.region || 'northeast';
  const category = req.query.category || 'all';
  const season = req.query.season || 'all';
  const search = `${req.query.search || ''}`.trim();

  try {
    if (!(await regionExists(regionId))) {
      return res.status(400).json({ message: 'Unknown region.' });
    }

    const values = [regionId];
    const whereConditions = ['ps.region_id = $1'];

    if (category !== 'all') {
      values.push(category);
      whereConditions.push(`p.category = $${values.length}`);
    }

    if (search.length > 0) {
      values.push(`%${search}%`);
      whereConditions.push(
        `(p.name ILIKE $${values.length} OR p.short_description ILIKE $${values.length})`,
      );
    }

    const result = await db.query(
      `
        SELECT
          p.id,
          p.slug,
          p.name,
          p.category,
          p.short_description,
          p.image_url,
          p.image_note,
          p.storage_tip,
          ps.start_month AS season_start,
          ps.end_month AS season_end,
          ps.source_confidence,
          COALESCE(
            (
              SELECT ARRAY_AGG(t.tip_text ORDER BY t.display_order, t.id)
              FROM produce_picking_tips t
              WHERE t.produce_id = p.id
            ),
            ARRAY[]::TEXT[]
          ) AS picking_tips,
          COALESCE(
            (
              SELECT ARRAY_AGG(s.source_label ORDER BY s.display_order, s.id)
              FROM produce_buy_sources s
              WHERE s.produce_id = p.id
            ),
            ARRAY[]::TEXT[]
          ) AS buy_from,
          COALESCE(
            (
              SELECT ARRAY_AGG(DISTINCT ds.source_name)
              FROM produce_source_links psl
              INNER JOIN data_sources ds ON ds.id = psl.data_source_id
              WHERE psl.produce_id = p.id
            ),
            ARRAY[]::TEXT[]
          ) AS source_labels
        FROM produce p
        INNER JOIN produce_seasons ps
          ON ps.produce_id = p.id
        WHERE ${whereConditions.join(' AND ')}
        ORDER BY p.name;
      `,
      values,
    );

    const data = result.rows.map((row) => serializeProduce(row, regionId));
    const filteredData =
      season === 'all' ? data : data.filter((item) => item.seasonStatus === season);

    return res.json({
      meta: {
        regionId,
        category,
        season,
        search,
        total: filteredData.length,
      },
      data: filteredData,
    });
  } catch (error) {
    console.error('Failed to load produce:', error);
    return res.status(500).json({ message: 'Unable to load produce.' });
  }
});

app.get('/api/produce/:slug', async (req, res) => {
  const regionId = req.query.region || 'northeast';

  try {
    if (!(await regionExists(regionId))) {
      return res.status(400).json({ message: 'Unknown region.' });
    }

    const result = await db.query(
      `
        SELECT
          p.id,
          p.slug,
          p.name,
          p.category,
          p.short_description,
          p.image_url,
          p.image_note,
          p.storage_tip,
          ps.start_month AS season_start,
          ps.end_month AS season_end,
          ps.source_confidence,
          COALESCE(
            (
              SELECT ARRAY_AGG(t.tip_text ORDER BY t.display_order, t.id)
              FROM produce_picking_tips t
              WHERE t.produce_id = p.id
            ),
            ARRAY[]::TEXT[]
          ) AS picking_tips,
          COALESCE(
            (
              SELECT ARRAY_AGG(s.source_label ORDER BY s.display_order, s.id)
              FROM produce_buy_sources s
              WHERE s.produce_id = p.id
            ),
            ARRAY[]::TEXT[]
          ) AS buy_from,
          COALESCE(
            (
              SELECT ARRAY_AGG(DISTINCT ds.source_name)
              FROM produce_source_links psl
              INNER JOIN data_sources ds ON ds.id = psl.data_source_id
              WHERE psl.produce_id = p.id
            ),
            ARRAY[]::TEXT[]
          ) AS source_labels
        FROM produce p
        INNER JOIN produce_seasons ps
          ON ps.produce_id = p.id
        WHERE p.slug = $1
          AND ps.region_id = $2
        LIMIT 1;
      `,
      [req.params.slug, regionId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Produce item not found.' });
    }

    return res.json(serializeProduce(result.rows[0], regionId));
  } catch (error) {
    console.error('Failed to load produce detail:', error);
    return res.status(500).json({ message: 'Unable to load produce item.' });
  }
});

app.listen(PORT, () => {
  console.log(`FreshPick backend running on http://localhost:${PORT}`);
});
