import cron, { ScheduledTask } from 'node-cron';
import { DB } from '../types/database.js';
import { Kysely } from 'kysely';
import { EventEmitter } from 'events';
import {recordStream} from './ffmpeg.js';


// Helper: decode bitmask days (0 = Sunday, 6 = Saturday)
function decodeDays(mask: number): number[] {
  return Array.from({ length: 7 }, (_, i) => i).filter((i) => mask & (1 << i));
}

// from '2025-08-21T17:14:16.716Z' to '2025-08-21T17-14-16-716Z'
export function timeStamp(): string {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

export class Cron extends EventEmitter {

  private db: Kysely<DB>;
  private tasks: Map<string, ScheduledTask>;

  constructor(db: Kysely<DB>) {
    super();
    this.db = db;
    this.tasks = new Map();
  }

  // static constructor
  static async create(db: Kysely<DB>) {
    const instance = new Cron(db);
    const scheduled = await instance.getAllScheduled();
    for (const stream of scheduled) {
      instance.addCron(stream);
    }
    return instance;
  }

  stopAllCrons() {
    for (const [jobName, task] of this.tasks) {
      task.stop();
      task.destroy();
      this.tasks.delete(jobName);
    }
  }

  async getAllScheduled() {
    const streams = await this.db
    .selectFrom('scheduledStream as ss')
    .innerJoin('streamSource as src', 'src.id', 'ss.streamSourceId')
    .select([
      'ss.id',
      'ss.userId',
      'ss.name',
      'ss.startTime',
      'ss.duration',
      'ss.exactDate',
      'ss.days',
      'src.id as streamSourceId',
      'src.name as streamSourceName',
      'src.url as streamSourceUrl',
    ])
    .execute();

    return streams;
  }

  addCron(stream: {
    id: number;
    userId: number;
    name: string;
    startTime: string;
    duration: number;
    exactDate: string | null;
    days: number;
    streamSourceId: number,
    streamSourceName: string;
    streamSourceUrl: string;
  }) {
    const { id, userId, name, startTime, duration, exactDate, days, streamSourceId, streamSourceName, streamSourceUrl } =
      stream;

    let cronTimes: string[] = [];
    let baseFileName = `${streamSourceName}-${name}-${id}`;

    if (exactDate) {
      // One-time schedule
      const runDate = new Date(`${exactDate}T${startTime}`);
      
      cronTimes = [`${runDate.getMinutes()} ${runDate.getHours()} ${runDate.getDate()} ${runDate.getMonth() + 1} *`];
      baseFileName += '-exact'; // unique for one-time
    } else {
      const [hour, minute] = startTime.split(':').map(Number);
      // Recurring schedule by days bitmask
      const daysOfWeek = decodeDays(days);
      cronTimes = daysOfWeek.map((day) => `${minute} ${hour} * * ${day}`);
      baseFileName += '-recurring'; // unique for one-time
    }

    // Schedule all cron times using the same callback
    for (const cronTime of cronTimes) {
      let jobName = baseFileName;
      if (baseFileName.includes('-recurring')) {
        jobName += `-day${cronTime.split(' ')[4]}`;
      }

      const task = cron.schedule(cronTime, async () => {

        try {
          const outputFile = await recordStream({
            name: baseFileName,
            duration,
            url: streamSourceUrl,
          });

          console.log(`Stream recorded: ${outputFile}`);

          // Insert into DB here if needed
          await this.db.insertInto('archivedStream').values({
            userId,
            scheduledStreamId: id,
            streamSourceId: streamSourceId,
            name: baseFileName,
            filePath: outputFile,
            dateRecorded: new Date().toISOString().split('T')[0],
            startTime,
            duration,
            status: 1,
          }).execute();

          // Emit success event for testing
          this.emit('recordingComplete', {
            streamId: id,
            outputFile,
            success: true
          });

        } catch (err) {
          console.error('Recording failed', err);
          
          // Emit failure event for testing
          this.emit('recordingComplete', {
            streamId: id,
            error: err,
            success: false
          });
        }

        if (exactDate) {
          this.stopCron(jobName);
        }
      });

      this.tasks.set(jobName, task);
    }
  }

  stopCron(jobName: string) {
    const task = this.tasks.get(jobName);
    if (task) {
      task.stop();
      this.tasks.delete(jobName);
      task.destroy();
    }
  }


}
