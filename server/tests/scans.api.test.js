import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/config/db.js';
import { Scan } from '../src/models/Scan.js';
import { fakeGithub, reply } from './fakeGithub.js';

const app = createApp();
const REPO_URL = 'https://github.com/demo/app';
const MISSING_ID = '507f1f77bcf86cd799439011';
let mongo;

const scan = (repoUrl = REPO_URL) => request(app).post('/api/scans').send({ repoUrl });

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await connectDatabase(mongo.getUri());
}, 300_000);
beforeEach(() => {
  // Braces matter: Vitest would run a returned function as cleanup.
  fakeGithub();
});
afterEach(async () => {
  vi.unstubAllGlobals();
  await Scan.deleteMany();
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

describe('POST /api/scans', () => {
  it('scores the repo and saves the report', async () => {
    const response = await scan();
    expect(response.status).toBe(201);
    // README 10 + install 8 + safety 20 + test command 8 + package.json 5 + description 5
    expect(response.body).toMatchObject({ repoFullName: 'demo/app', score: 56 });
    expect(response.body.results).toHaveLength(15);

    const saved = await Scan.findById(response.body._id);
    expect(saved.score).toBe(56);
    expect(saved.results[0].id).toBe('readme-exists');
  });

  it('still works when the repo has no README', async () => {
    fakeGithub({ '/readme': () => reply(404, {}) });
    const response = await scan();
    expect(response.status).toBe(201);
    expect(response.body.score).toBe(38);
  });

  it('rejects a bad link without calling GitHub', async () => {
    const fetchMock = fakeGithub();
    expect((await scan('https://example.com/a/b')).status).toBe(400);
    expect((await request(app).post('/api/scans')).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects broken JSON', async () => {
    const response = await request(app)
      .post('/api/scans')
      .set('Content-Type', 'application/json')
      .send('{oops');
    expect(response.status).toBe(400);
  });

  it.each([
    ['missing repo', { '': () => reply(404, {}) }, 404],
    ['private repo', { '': () => reply(200, { private: true }) }, 404],
    ['empty repo', { '/git/trees/main': () => reply(409, {}) }, 422],
    ['request limit', { '': () => reply(403, {}, { 'x-ratelimit-remaining': '0' }) }, 429],
    ['bad token', { '': () => reply(401, {}) }, 502],
    ['GitHub error', { '/readme': () => reply(500, {}) }, 502],
    ['no connection', { '': () => { throw new TypeError('fetch failed'); } }, 502],
    ['timeout', { '': () => { throw new DOMException('slow', 'TimeoutError'); } }, 504],
  ])('handles %s and saves nothing', async (name, overrides, status) => {
    fakeGithub(overrides);
    const response = await scan();
    expect(response.status).toBe(status);
    expect(response.body.message).toEqual(expect.any(String));
    expect(await Scan.countDocuments()).toBe(0);
  });
});

describe('GET /api/scans', () => {
  it('lists newest first, in pages of 10, without check results', async () => {
    const base = { repoUrl: REPO_URL, score: 50, results: [] };
    await Scan.insertMany(
      Array.from({ length: 12 }, (_, i) => ({
        ...base,
        repoFullName: `demo/app${i}`,
        createdAt: new Date(2026, 0, i + 1),
      })),
    );
    const first = await request(app).get('/api/scans');
    expect(first.body).toMatchObject({ total: 12, page: 1, totalPages: 2 });
    expect(first.body.scans[0].repoFullName).toBe('demo/app11');
    expect(first.body.scans[0]).not.toHaveProperty('results');

    const second = await request(app).get('/api/scans?page=2');
    expect(second.body.scans).toHaveLength(2);
  });

  it('searches by name and treats symbols as plain text', async () => {
    await scan();
    expect((await request(app).get('/api/scans?search=DEMO')).body.total).toBe(1);
    expect((await request(app).get('/api/scans?search=.*')).body.total).toBe(0);
  });
});

describe('one report', () => {
  it('can be read and deleted', async () => {
    const { body } = await scan();
    const url = `/api/scans/${body._id}`;
    expect((await request(app).get(url)).body.score).toBe(56);
    expect((await request(app).delete(url)).status).toBe(204);
    expect((await request(app).get(url)).status).toBe(404);
    expect((await request(app).delete(url)).status).toBe(404);
  });

  it('rejects an invalid ID', async () => {
    expect((await request(app).get('/api/scans/123')).status).toBe(400);
  });
});

describe('GET /api/scans/:id/trend', () => {
  const save = (repoFullName, score, day) =>
    Scan.create({
      repoFullName, score, repoUrl: REPO_URL, results: [], createdAt: new Date(2026, 0, day),
    });

  it('returns the scores of the same repo, oldest first', async () => {
    const newest = await save('demo/app', 80, 3);
    await save('demo/app', 40, 1);
    await save('demo/other', 99, 2);
    const { status, body } = await request(app).get(`/api/scans/${newest.id}/trend`);
    expect(status).toBe(200);
    expect(body.map((item) => item.score)).toEqual([40, 80]);
    expect(body[0]).not.toHaveProperty('results');
  });

  it('keeps only the newest 20 scans', async () => {
    for (let day = 1; day <= 22; day += 1) await save('demo/app', day, day);
    const { id } = await Scan.findOne();
    const { body } = await request(app).get(`/api/scans/${id}/trend`);
    expect(body).toHaveLength(20);
    expect(body[0].score).toBe(3);
    expect(body[19].score).toBe(22);
  });

  it('rejects unknown and invalid IDs', async () => {
    expect((await request(app).get(`/api/scans/${MISSING_ID}/trend`)).status).toBe(404);
    expect((await request(app).get('/api/scans/123/trend')).status).toBe(400);
  });
});

describe('GET /api/scans/compare', () => {
  const compare = (first, second) =>
    request(app).get('/api/scans/compare').query({ first, second });

  it('shows what was fixed, whichever scan is picked first', async () => {
    const before = await scan();
    fakeGithub({ '/commits': () => reply(200, [{}, {}, {}, {}, {}]) });
    const after = await scan();

    const { status, body } = await compare(after.body._id, before.body._id);
    expect(status).toBe(200);
    expect(body.before._id).toBe(before.body._id);
    expect(body.scoreChange).toBe(5);
    expect(body.fixed.map((r) => r.id)).toEqual(['commit-history']);
    expect(body.broken).toEqual([]);
  });

  it('rejects missing, equal, unknown and mismatched scans', async () => {
    const { body } = await scan();
    const other = await Scan.create({
      repoFullName: 'demo/other', repoUrl: REPO_URL, score: 0, results: [],
    });
    expect((await compare(body._id)).status).toBe(400);
    expect((await compare(body._id, body._id)).status).toBe(400);
    expect((await compare(body._id, MISSING_ID)).status).toBe(404);
    expect((await compare(body._id, other.id)).status).toBe(400);
  });
});
