import { getStore } from '@netlify/blobs';

const STORE_NAME = 'snake-leaderboard';
const SPEED_LEVELS = [1, 2, 3, 4];
const MAX_ENTRIES = 20;
const MAX_SCORE = 400; // 20x20 grid theoretical upper bound
const MAX_AVATAR_ID = 29;
const NAME_REGEX = /^[A-Za-z0-9]{5}$/;

function blobKeyForSpeed(speedLevel) {
  return `top20-speed-${speedLevel}`;
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

function sanitizeEntries(raw) {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter(
    (item) =>
      item &&
      typeof item.name === 'string' &&
      NAME_REGEX.test(item.name) &&
      Number.isInteger(item.avatarId) &&
      item.avatarId >= 0 &&
      item.avatarId <= MAX_AVATAR_ID &&
      Number.isInteger(item.score) &&
      item.score >= 0 &&
      item.score <= MAX_SCORE
  );
}

function toPublicEntries(entries) {
  return entries.map(({ name, avatarId, score, achievedAt }) => ({
    name,
    avatarId,
    score,
    achievedAt,
  }));
}

function sortAndTrim(entries) {
  return [...entries]
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return (a.achievedAt || '').localeCompare(b.achievedAt || '');
    })
    .slice(0, MAX_ENTRIES);
}

async function readSpeedEntries(store, speedLevel) {
  const record = await store.getWithMetadata(blobKeyForSpeed(speedLevel), {
    type: 'json',
    consistency: 'strong',
  });
  return sortAndTrim(sanitizeEntries(record?.data));
}

async function readAllLeaderboards(store) {
  const results = await Promise.all(
    SPEED_LEVELS.map(async (lvl) => [String(lvl), await readSpeedEntries(store, lvl)])
  );
  return Object.fromEntries(results);
}

function toPublicLeaderboards(leaderboards) {
  const out = {};
  for (const lvl of SPEED_LEVELS) {
    const key = String(lvl);
    out[key] = toPublicEntries(leaderboards[key] || []);
  }
  return out;
}

export default async (req) => {
  const store = getStore({ name: STORE_NAME, consistency: 'strong' });

  if (req.method === 'GET') {
    try {
      const leaderboards = await readAllLeaderboards(store);
      return jsonResponse({ leaderboards: toPublicLeaderboards(leaderboards) });
    } catch {
      return jsonResponse({ error: 'Failed to load leaderboard.' }, 500);
    }
  }

  if (req.method === 'POST') {
    let payload;
    try {
      payload = await req.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON body.' }, 400);
    }

    const name = typeof payload?.name === 'string' ? payload.name.trim() : '';
    const avatarId = payload?.avatarId;
    const score = payload?.score;
    const speedLevel = payload?.speedLevel;
    const sessionId = typeof payload?.sessionId === 'string' ? payload.sessionId.trim() : '';

    if (!NAME_REGEX.test(name)) {
      return jsonResponse({ error: 'Name must be exactly 5 alphanumeric characters.' }, 400);
    }
    if (!Number.isInteger(avatarId) || avatarId < 0 || avatarId > MAX_AVATAR_ID) {
      return jsonResponse({ error: 'Invalid avatar selection.' }, 400);
    }
    if (!Number.isInteger(score) || score < 0 || score > MAX_SCORE) {
      return jsonResponse({ error: 'Invalid score.' }, 400);
    }
    if (!Number.isInteger(speedLevel) || !SPEED_LEVELS.includes(speedLevel)) {
      return jsonResponse({ error: 'Invalid speed level.' }, 400);
    }
    if (!sessionId || sessionId.length > 64) {
      return jsonResponse({ error: 'Invalid session.' }, 400);
    }

    const nameLower = name.toLowerCase();
    const speedKey = String(speedLevel);

    try {
      const leaderboards = await readAllLeaderboards(store);
      const comboOwnedByOther = SPEED_LEVELS.some((lvl) =>
        (leaderboards[String(lvl)] || []).some(
          (item) =>
            item.name.toLowerCase() === nameLower &&
            item.avatarId === avatarId &&
            item.sessionId &&
            item.sessionId !== sessionId
        )
      );

      if (comboOwnedByOther) {
        return jsonResponse(
          {
            error: 'That name and avatar combo is already taken on the leaderboard.',
            leaderboards: toPublicLeaderboards(leaderboards),
          },
          409
        );
      }

      const entries = [...(leaderboards[speedKey] || [])];
      const existingIndex = entries.findIndex(
        (item) => item.name.toLowerCase() === nameLower && item.avatarId === avatarId
      );

      if (existingIndex !== -1) {
        const existing = entries[existingIndex];
        if (score <= existing.score) {
          return jsonResponse({
            updated: false,
            speedLevel,
            leaderboards: toPublicLeaderboards(leaderboards),
          });
        }
        entries[existingIndex] = {
          name,
          avatarId,
          score,
          sessionId,
          achievedAt: new Date().toISOString(),
        };
      } else {
        if (
          entries.length >= MAX_ENTRIES &&
          score <= entries[entries.length - 1].score
        ) {
          return jsonResponse({
            updated: false,
            speedLevel,
            leaderboards: toPublicLeaderboards(leaderboards),
          });
        }
        entries.push({
          name,
          avatarId,
          score,
          sessionId,
          achievedAt: new Date().toISOString(),
        });
      }

      const nextEntries = sortAndTrim(entries);
      await store.setJSON(blobKeyForSpeed(speedLevel), nextEntries);

      const verifiedEntries = await readSpeedEntries(store, speedLevel);
      const isPersisted = verifiedEntries.some(
        (item) =>
          item.name.toLowerCase() === nameLower &&
          item.avatarId === avatarId &&
          item.score >= score
      );

      leaderboards[speedKey] = verifiedEntries;

      if (!isPersisted) {
        return jsonResponse(
          {
            error: 'Score write could not be verified. Please retry.',
            speedLevel,
            leaderboards: toPublicLeaderboards(leaderboards),
          },
          503
        );
      }

      return jsonResponse({
        updated: true,
        speedLevel,
        leaderboards: toPublicLeaderboards(leaderboards),
      });
    } catch {
      return jsonResponse({ error: 'Could not save score.' }, 500);
    }
  }

  return jsonResponse({ error: 'Method not allowed.' }, 405);
};
