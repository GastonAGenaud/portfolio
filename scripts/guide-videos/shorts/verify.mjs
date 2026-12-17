// Run after rendering to validate the public assets and refresh playback times.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const json = (file) =>
  JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const stories = { 1: json('story.json'), ...json('episodes.json') };
const boards = json('boards.json');
const durations = {};
const hashes = new Set();
const readTime = (s) =>
  s.split(':').reduce((value, n) => value * 60 + Number(n), 0);

function verify(day, lang) {
  const base = join(
    'public/publications/qa-ai/shorts',
    'd' + String(day).padStart(2, '0') + '-' + lang
  );
  const text = stories[day][lang];
  if (day !== 1) assert.equal(boards[day].length, text.length, base);
  const poster = readFileSync(base + '.jpg');
  assert.equal(poster.readUInt16BE(0), 0xffd8, base);
  const movie = readFileSync(base + '.mp4');
  const hash = createHash('sha256').update(movie).digest('hex');
  assert(!hashes.has(hash), base + ' duplicate video');
  hashes.add(hash);
  assert(
    movie.indexOf('moov') > 0 && movie.indexOf('moov') < movie.indexOf('mdat'),
    base + ' fast start'
  );
  const media = JSON.parse(
    execFileSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-show_entries',
        'stream=codec_name,duration,avg_frame_rate,width,height:format=duration',
        '-of',
        'json',
        base + '.mp4',
      ],
      { encoding: 'utf8' }
    )
  );
  const video = media.streams.find((t) => t.codec_name === 'h264');
  const audio = media.streams.find((t) => t.codec_name === 'aac');
  assert(video && audio && video.width === 1280 && video.height === 720, base);
  assert.equal(video.avg_frame_rate, '24/1', base);
  const seconds = Number(media.format.duration);
  assert(
    seconds >= 15 &&
      seconds < 60 &&
      Math.abs(video.duration - audio.duration) < 0.3,
    base
  );
  const [head, ...cues] = readFileSync(base + '.vtt', 'utf8')
    .trim()
    .split(/\n\n/);
  assert.equal(head, 'WEBVTT', base);
  let last = 0;
  const captionText = cues
    .map((cue) => {
      const [times, ...lines] = cue.split('\n');
      const [start, stop] = times.split(' --> ').map(readTime);
      assert(
        start >= last && stop > start && stop <= seconds,
        base + ' invalid cue'
      );
      last = stop;
      return lines.join(' ');
    })
    .join(' ');
  assert(seconds - last < 2, base + ' incomplete captions');
  assert.equal(captionText, text.join(' '), base + ' transcript mismatch');
  return Math.round(seconds);
}

for (let day = 1; day <= 31; day++) {
  durations[day] = { es: verify(day, 'es'), en: verify(day, 'en') };
}
const path = 'src/lib/content/publications/qa-ai-series/short-durations.json';
const formatted = JSON.stringify(durations, null, 2) + '\n';
if (process.argv.includes('--write')) writeFileSync(path, formatted);
else assert.deepEqual(JSON.parse(readFileSync(path, 'utf8')), durations);
console.log(
  hashes.size +
    ' distinct shorts with matching scripts, video, audio and captions.'
);
