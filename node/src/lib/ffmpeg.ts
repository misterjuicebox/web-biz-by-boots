import { spawn, ChildProcess } from 'child_process';
import path from 'path';
import fs from 'fs';
import {timeStamp} from './cron.js';

// Track active ffmpeg processes for cleanup
// const activeProcesses = new Set<ChildProcess>();

// // Cleanup handler for process termination
// function cleanup() {
//   console.log('Cleaning up active ffmpeg processes...');
//   for (const process of activeProcesses) {
//     if (!process.killed) {
//       process.kill('SIGTERM');
//     }
//   }
//   activeProcesses.clear();
// }
//
// // Register cleanup handlers
// process.on('SIGINT', () => {
//   cleanup();
//   process.exit(0);
// });
//
// process.on('SIGTERM', () => {
//   cleanup();
//   process.exit(0);
// });

// process.on('exit', cleanup);

function secondsToHHMMSS(seconds: number): string {
  const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
  const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${h}:${m}:${s}`;
}


export interface RecordStreamParams {
  name: string;
  duration: number;
  url: string;
}

/**
 * Record a stream with ffmpeg.
 * Resolves to the final output file path when done.
 */
export async function recordStream({
  name,
  duration,
  url,
}: RecordStreamParams): Promise<string> {
  const outputDir = path.resolve('./output');
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  const formatted = timeStamp();
  const outputFile = path.join(outputDir, `${name}-${formatted}.mp3`).replaceAll(' ', '_');

  // prettier ignore
  const args = [
    '-y',
    '-i', url,
    '-t', secondsToHHMMSS(duration),
    '-vn',
    '-ar', '44100',
    '-ac', '2',
    '-acodec', 'libmp3lame',
    '-ab', '128k',
    '-f', 'mp3',
    outputFile,
  ];

  console.log('*'.repeat(5), 'ffmpeg ' + args.map(a => `"${a}"`).join(' '));
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn('ffmpeg', args);
    
    // Track this process for cleanup
    // activeProcesses.add(ffmpeg);

    ffmpeg.stdout.on('data', (data) => console.log(`[ffmpeg stdout]: ${data}`));
    ffmpeg.stderr.on('data', (data) => console.error(`[ffmpeg stderr]: ${data}`));

    ffmpeg.on('close', (code) => {
      // Remove from active processes when done
      // activeProcesses.delete(ffmpeg);
      
      if (code === 0) {
        console.log(`Recording complete: ${outputFile}`);
        resolve(outputFile);
      } else {
        reject(new Error(`ffmpeg exited with code ${code}`));
      }
    });

    ffmpeg.on('error', (error) => {
      // Remove from active processes on error
      // activeProcesses.delete(ffmpeg);
      reject(error);
    });
  });
}
