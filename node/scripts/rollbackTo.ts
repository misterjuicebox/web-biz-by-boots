import { Kysely, Migrator, FileMigrationProvider, SqliteDialect } from 'kysely';
import Database from 'better-sqlite3';
import * as path from 'path';
import { promises as fs } from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function rollbackToMigration(migrationName: string) {
  const dbPath = process.env.SQLITE_PATH || path.join(__dirname, '../data/db.sqlite');
  const dbDir = path.dirname(dbPath);

  // Ensure database directory exists
  await fs.mkdir(dbDir, { recursive: true });

  const db = new Kysely<any>({
    dialect: new SqliteDialect({
      database: new Database(dbPath),
    }),
  });

  try {
    const migrator = new Migrator({
      db,
      provider: new FileMigrationProvider({
        fs,
        path,
        migrationFolder: path.join(__dirname, '../migrations'),
      }),
    });

    // Get all migrations
    const migrations = await db
      .selectFrom('kysely_migration')
      .select(['name'])
      .orderBy('timestamp', 'desc')
      .execute();

    // migrateTo does not run the 'down' methdod of the migration specified, so we must choose the migration before this one
    const migrationIndex = migrations.findIndex((m) => m.name === migrationName);
    const migrationToRollback = migrationIndex !== -1 ? migrations[migrationIndex + 1] : undefined;

    if (!migrationToRollback) {
      console.error(`Migration "${migrationName}" not found in the database.`);
      console.log('\nAvailable migrations:');
      migrations.forEach((m) => console.log(`- ${m.name}`));
      return;
    }

    console.log(`Rolling back migration: ${migrationName}...`);

    // Rollback to the migration before the target
    const { results, error } = await migrator.migrateTo(migrationToRollback.name);

    results?.forEach((it) => {
      if (it.status === 'Success') {
        console.log(
          `${it.direction === 'Down' ? 'Rolled back' : 'Applied'} migration: ${it.migrationName}`,
        );
      } else if (it.status === 'Error') {
        console.error(`Failed to execute migration: ${it.migrationName}`);
        if (it.error) console.error(it.error);
      }
    });

    if (error) {
      console.error('Error during rollback:');
      console.error(error);
      process.exit(1);
    }

    console.log('Rollback completed successfully');
  } finally {
    await db.destroy();
  }
}

// Handle command line arguments
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const migrationName = process.argv[2];

  if (!migrationName) {
    console.error('Usage: tsx scripts/rollback.ts <migration-name>');
    console.error('Example: tsx scripts/rollback.ts 003_stream_schema');
    process.exit(1);
  }
  rollbackToMigration(migrationName).catch(console.error);
}
