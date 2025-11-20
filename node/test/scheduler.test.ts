import { test } from 'node:test';
import assert from 'node:assert/strict';
import Fastify from 'fastify';
import envPlugin from '../src/plugins/env.plugin.js';
import dbPlugin from '../src/plugins/db.plugin.js';
import userServicePlugin from '../src/plugins/user.plugin.js';
import schedulerPlugin from '../src/plugins/scheduler.plugin.js';
import { migrate } from '../scripts/migrate.js';

async function buildTestApp() {
  const app = Fastify();

  try {
    // Register only the plugins needed for user service tests
    await app.register(envPlugin);
    await app.register(dbPlugin);

    // run migrations on the in memory db insatnce created by the plugin
    await migrate(app.db);

    await app.register(schedulerPlugin);

    await app.register(userServicePlugin);

    return app;
  } catch (error) {
    console.error('Failed to build test app:', error);
    throw error;
  }
}

test('should archive stream', {}, async (t) => {
  console.log('buildTestApp');
  const app = await buildTestApp();
  const db = app.db;

  // Cleanup after test
  t.after(async () => {
    await db.destroy();
    await app.close();
  });
  const userData = {
    name: 'testuser',
    password: 'testpass123',
    type: 2, // regular user
  };

  const user = await app.userService.createUser(userData);

  const streamSource = await db
    .insertInto('streamSource')
    .values({
      name: 'test stream source',
      description: 'this is a test stream source',
      url: 'https://kpvu.streamguys1.com/live-mp3',
      status: 1,
      userId: user.id,
    })
    .returning(['id', 'name', 'url'])
    .executeTakeFirst();

  const now = new Date();
  // Schedule for the next minute to ensure cron job fires
  const start = new Date(now.getTime() + 60_000); // 1 minute from now
  start.setSeconds(0, 0); // Set to exact minute boundary

  function formatTime(date: Date) {
    return date.toTimeString().slice(0, 5); // "HH:MM"
  }

  const scheduledStream = await db
    .insertInto('scheduledStream')
    .values({
      userId: user.id,
      streamSourceId: streamSource!.id,
      name: 'Test Scheduled Stream',
      description: 'Test stream starting 1 min from now',
      status: 1,
      startTime: formatTime(start),
      duration: 5, // 5 seconds duration
      days: 0, // ignored because exactDate is set
      exactDate: start.toISOString().split('T')[0], // YYYY-MM-DD
    })
    .returning(['id', 'userId', 'name', 'startTime', 'duration', 'exactDate'])
    .executeTakeFirst();

  const stream = {
    ...scheduledStream!,
    days: 0,
    streamSourceId: streamSource!.id,
    streamSourceName: streamSource!.name,
    streamSourceUrl: streamSource!.url,
  };

  // Wait for recording to complete
  const recordingPromise = new Promise((resolve, reject) => {
    app.scheduler.once('recordingComplete', (result) => {
      if (result.success) {
        console.log(result);
        resolve(result);
      } else {
        console.log(result.error);
        reject(result.error);
      }
    });
  });

  app.scheduler.addCron(stream);

  // Wait for the recording to complete
  const result = await recordingPromise;

  const archived = await db
    .selectFrom('archivedStream')
    .select(['scheduledStreamId', 'userId'])
    .where('scheduledStreamId', '=', scheduledStream!.id)
    .executeTakeFirst();
  assert.equal(archived!.scheduledStreamId, scheduledStream!.id);

  console.log('Recording completed:', result);
});
