import { getStore } from '@netlify/blobs';

const STORE_NAME = 'snake-leaderboard';
const BLOB_KEY = 'top20';
const MAX_ENTRIES = 20;
const MAX_SCORE = 400; // 20x20 grid theoretical upper bound
const MAX_AVATAR_ID = 29;
const MAX_RETRIES = 5;
const NAME_REGEX = /^[A-Za-z0-9]{5}$/;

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

export default async (req) => {
  const store = getStore(STORE_NAME);

  if (req.method === 'GET') {
    try {
      const record = await store.getWithMetadata(BLOB_KEY, { type: 'json' });
      const entries = sortAndTrim(sanitizeEntries(record?.data));
      return jsonResponse({ entries: toPublicEntries(entries) });
    } catch (err) {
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
    if (!sessionId || sessionId.length > 64) {
      return jsonResponse({ error: 'Invalid session.' }, 400);
    }

    const nameLower = name.toLowerCase();

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      const record = await store.getWithMetadata(BLOB_KEY, { type: 'json' });
      const entries = sortAndTrim(sanitizeEntries(record?.data));
      const existingIndex = entries.findIndex(
        (item) => item.name.toLowerCase() === nameLower && item.avatarId === avatarId
      );

      if (existingIndex !== -1) {
        const existing = entries[existingIndex];
        if (existing.sessionId && existing.sessionId !== sessionId) {
          return jsonResponse(
            {
              error: 'That name and avatar combo is already taken on the leaderboard.',
              entries: toPublicEntries(entries),
            },
            409
          );
        }
        if (score <= existing.score) {
          return jsonResponse({
            updated: false,
            entries: toPublicEntries(entries),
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
            entries: toPublicEntries(entries),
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
      const writeOptions = record?.etag
        ? { onlyIfMatch: record.etag }
        : { onlyIfNew: true };

      const result = await store.setJSON(BLOB_KEY, nextEntries, writeOptions);
      if (result.modified) {
        return jsonResponse({
          updated: true,
          entries: toPublicEntries(nextEntries),
        });
      }
    }

    return jsonResponse({ error: 'Busy leaderboard, please retry.' }, 409);
  }

  return jsonResponse({ error: 'Method not allowed.' }, 405);
};
