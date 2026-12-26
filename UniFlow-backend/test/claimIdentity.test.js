import assert from 'node:assert/strict';
import test from 'node:test';
import db, { Op } from '#db';
import jwt from 'jsonwebtoken';
import config from '#config/config.js';
import { rExternalIdentities } from '#repos';
import { signOut } from '../src/controllers/portal/srv/channels.js';
import claimIdentity from '../src/controllers/integration/claimIdentity.js';
import authenticateIdentity from '../src/controllers/integration/authenticateIdentity.js';

for (const [first, second] of [['telegram', 'max'], ['max', 'telegram']]) {
  test(`one university profile for ${first} then ${second}`, async (t) => {
    const claim = {
      externalPersonId: 'student',
      email: 'student@example.org',
      status: 'active',
      hasActiveMembership: true,
      expiresAt: new Date(Date.now() + 60000),
      verifier: 'a'.repeat(64),
      failedAttempts: 0,
      update(values) { Object.assign(this, values); },
      increment() { this.failedAttempts += 1; },
    };
    const identities = [{
      userId: 42,
      provider: 'demo',
      universitySourceId: 'vyatsu',
      universityPersonExternalId: 'student',
    }];
    t.mock.method(db.sequelize, 'transaction', (callback) => callback({
      LOCK: {
        UPDATE: 'UPDATE',
      },
    }));
    t.mock.method(db.UniversityIdentityClaim, 'findOne', async () => claim);
    t.mock.method(db.ExternalIdentity, 'findAll', async () => [...identities]);
    const match = (where) => identities.find((row) => Object.entries(where).every(([key, value]) => (typeof value === 'object' && value[Op.ne] === null ? row[key] !== null : row[key] === value)));
    t.mock.method(db.ExternalIdentity, 'findOne', async ({ where }) => match(where));
    t.mock.method(db.ExternalIdentity, 'update', async (values, { where }) => {
      const row = match(where);
      if (!row) return [0];
      Object.assign(row, values);
      return [1];
    });
    let nextId = 10;
    t.mock.method(db.ExternalIdentity, 'create', async (row) => {
      nextId += 1;
      const saved = {
        ...row,
        id: nextId,
        destroy() { identities.splice(identities.indexOf(this), 1); },
      };
      identities.push(saved);
      return saved;
    });
    t.mock.method(db.UniversityEnrollment, 'findAll', async () => []);

    const launch = (provider) => ({
      provider,
      applicationId: provider,
      externalUserId: '123',
    });
    const link = (provider, overrides) => claimIdentity({
      payload: {
        ...launch(provider),
        email: claim.email,
        sourceId: 'vyatsu',
        verifier: claim.verifier,
        ...overrides,
      },
    });
    const session = await link(first);
    assert.equal(session.userId, 42);
    assert.ok(claim.usedAt);
    await assert.rejects(link(first, {
      externalUserId: '456',
    }), /Код недействителен/);
    await assert.rejects(link('vk'), /Код недействителен/);
    await assert.rejects(link(second, {
      verifier: 'b'.repeat(64),
    }), /Код недействителен/);
    assert.equal(claim.failedAttempts, 1);
    const expiry = claim.expiresAt;
    claim.expiresAt = new Date(0);
    await assert.rejects(link(second), /Код недействителен/);
    claim.expiresAt = expiry;
    assert.equal((await link(second)).userId, 42);
    for (const provider of [first, second]) {
      assert.equal((await authenticateIdentity({
        payload: launch(provider),
      })).userId, 42);
      await assert.rejects(link(provider), /Код недействителен/);
    }
    assert.equal(identities.length, 3);
    const original = jwt.verify(session.token, config.jwtSecret);
    const authenticate = (provider) => authenticateIdentity({
      payload: launch(provider),
    });
    const refreshed = jwt.verify((await authenticate(first)).token, config.jwtSecret);
    assert.equal(refreshed.identityId, original.identityId);
    assert.ok(await rExternalIdentities.isLinked(original));
    await assert.rejects(signOut({
      ...original,
      userId: 99,
    }));
    await signOut(original);
    assert.equal(await rExternalIdentities.isLinked(refreshed), false);
    await assert.rejects(authenticate(first), /не привязан/);
    const remaining = await authenticate(second);
    assert.equal(remaining.userId, 42);
    await signOut(jwt.verify(remaining.token, config.jwtSecret));
    await assert.rejects(authenticate(second), /не привязан/);
    identities.shift(); // Remove the demo mapping so only detached rows remain.
    assert.equal((await link(first)).userId, 42);
    assert.equal(await rExternalIdentities.isLinked(original), false);
    assert.equal((await authenticate(first)).userId, 42);
    assert.equal(identities.length, 2);
  });
}
