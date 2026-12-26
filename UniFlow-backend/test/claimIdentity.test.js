import assert from 'node:assert/strict';
import test from 'node:test';
import db from '#db';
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
    t.mock.method(db.ExternalIdentity, 'findOne', async ({ where }) => identities.find((row) => Object.entries(where).every(([key, value]) => row[key] === value)));
    t.mock.method(db.ExternalIdentity, 'create', async (row) => identities.push(row));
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
    assert.equal((await link(first)).userId, 42);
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
  });
}
