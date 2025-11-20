import fp from 'fastify-plugin';
import { Kysely } from 'kysely';
import { DB } from '../types/database.js';
import { FastifyPluginAsync } from 'fastify';
import {Cron} from '../lib/cron.js';

declare module 'fastify' {
  interface FastifyInstance {
    scheduler: Cron;
  }
}

const schedulerPlugin: FastifyPluginAsync = async (fastify) => {
  const db: Kysely<DB> = fastify.db;
  const scheduler = await Cron.create(db);

  fastify.decorate('scheduler', scheduler);

  fastify.addHook('onClose', async () => {
    fastify.scheduler.stopAllCrons();
  });

}

export default fp(schedulerPlugin, { name: 'scheduler-plugin', dependencies: ['db-plugin']});
