import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { braveIntentUrl, openExternal } from '../src/lib/external.js';
import {
  addDays, completeReview, dueReview, loadProgress, markDone, setBestTempo,
} from '../src/lib/progress.js';
import { embedUrl, splitVideos, watchUrl } from '../src/lib/video.js';

const data = JSON.parse(readFileSync(new URL('../data/lessons.json', import.meta.url), 'utf8'));

test('chaque vidéo fournie donne un lecteur youtube-nocookie, au timecode s’il existe', () => {
  for (const video of data.lessons.flatMap((lesson) => lesson.videos)) {
    const embed = new URL(embedUrl(video));
    assert.equal(embed.hostname, 'www.youtube-nocookie.com');
    const id = embed.pathname.split('/')[2];
    assert.ok(video.url.includes(id === 'videoseries' ? embed.searchParams.get('list') : id), video.url);
    assert.equal(embed.searchParams.get('start'), video.startSec ? String(video.startSec) : null);
    if (!video.startSec) assert.equal(watchUrl(video), video.url);
    else assert.match(watchUrl(video), new RegExp(`[?&](t|start)=${video.startSec}`));
  }
});

test('la vidéo principale passe en premier, les accompagnements sont à part', () => {
  const videos = ['secours', 'backing', 'principale'].map((role) => ({ role, url: role }));
  const { lesson, backing } = splitVideos(videos);
  assert.deepEqual(lesson.map((v) => v.role), ['principale', 'secours']);
  assert.deepEqual(backing.map((v) => v.role), ['backing']);
});

const fakeWindow = (userAgent, visibilityState = 'visible') => {
  const win = {
    navigator: { userAgent },
    opened: [],
    open: (...args) => win.opened.push(args),
    location: {},
    document: { visibilityState, addEventListener() {}, removeEventListener() {} },
    listeners: {},
    addEventListener: (type, fn) => { win.listeners[type] = fn; },
    removeEventListener() {},
    setTimeout: (fn) => { win.fallback = fn; return 1; },
    clearTimeout: () => { win.fallback = null; },
  };
  return win;
};

test('Android : intention Brave avec repli vers l’URL normale', () => {
  const url = 'https://exemple.test/page?a=1';
  assert.equal(
    braveIntentUrl(url),
    `intent://exemple.test/page?a=1#Intent;scheme=https;package=com.brave.browser;S.browser_fallback_url=${encodeURIComponent(url)};end`,
  );

  const failed = fakeWindow('Android');
  openExternal(url, failed);
  assert.equal(failed.location.href, braveIntentUrl(url));
  failed.fallback();
  assert.deepEqual(failed.opened, [[url, '_blank', 'noopener']]);

  const succeeded = fakeWindow('Android');
  openExternal(url, succeeded);
  succeeded.listeners.blur();
  assert.equal(succeeded.fallback, null);

  const desktop = fakeWindow('Linux x86_64');
  openExternal(url, desktop);
  assert.deepEqual(desktop.opened, [[url, '_blank', 'noopener']]);
});

test('révisions programmées à J+2, J+7 et J+30', () => {
  assert.equal(addDays('2027-01-30', 2), '2027-02-01');
  const progress = markDone({}, 'L1', '2027-01-01');
  assert.deepEqual(progress.L1.reviews.map((r) => r.due), ['2027-01-03', '2027-01-08', '2027-01-31']);
  assert.equal(markDone(progress, 'L1', '2027-02-01'), progress);
  assert.equal(dueReview(progress.L1, '2027-01-02'), null);

  // En retard sur deux échéances : une seule séance les solde, J+30 reste prévue.
  const reviewed = completeReview(progress, 'L1', '2027-01-10');
  assert.equal(dueReview(reviewed.L1, '2027-01-10'), null);
  assert.equal(dueReview(reviewed.L1, '2027-01-31').due, '2027-01-31');
});

test('meilleur tempo conservé et stockage corrompu toléré', () => {
  const progress = setBestTempo(setBestTempo({}, 'L1', '120'), 'L1', 90);
  assert.equal(progress.L1.bestTempo, 120);
  assert.equal(setBestTempo(progress, 'L1', 'abc'), progress);
  assert.deepEqual(loadProgress({ getItem: () => '{oups' }), {});
});
