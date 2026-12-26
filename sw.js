/* Keeps the whole app on the device, so it opens without internet. publish.sh writes the version and the list of files here.
   A new version is loaded in the background, all or nothing; the page lets it take over only when nobody is using the app (update in index.html). */
const VERSION = 'cab67dc', FILES = ['app.css','app.js','cards.js','icon-180.png','icon-192.png','icon-512.png','icon.svg','index.html','lib/fredoka-LICENSE.txt','lib/fredoka.woff2','manifest.webmanifest','voice/all-done.mp3','voice/drink.mp3','voice/eat.mp3','voice/go-outside.mp3','voice/help.mp3','voice/hug.mp3','voice/i-am-all-done.mp3','voice/i-need-help.mp3','voice/i-need-to-go-potty.mp3','voice/i-need-to-pee.mp3','voice/i-need-to-poop.mp3','voice/i-want-a-hug.mp3','voice/i-want-more.mp3','voice/i-want-to-drink.mp3','voice/i-want-to-eat.mp3','voice/i-want-to-go-outside.mp3','voice/i-want-to-jump.mp3','voice/i-want-to-play.mp3','voice/i-want-to-run-in-circles.mp3','voice/i-want-to-scream.mp3','voice/i-want-to-sit-on-the-couch.mp3','voice/i-want-to-sit-with-mom-and-dad.mp3','voice/i-want-to-sleep.mp3','voice/i-want-to-watch-tv.mp3','voice/it-hurts.mp3','voice/jump.mp3','voice/more.mp3','voice/pee.mp3','voice/play.mp3','voice/please-stop.mp3','voice/poop.mp3','voice/potty.mp3','voice/run-in-circles.mp3','voice/scream.mp3','voice/sit-on-the-couch.mp3','voice/sit-with-mom-and-dad.mp3','voice/sleep.mp3','voice/stop.mp3','voice/watch-tv.mp3','voice/what-do-you-want.mp3'];
const BOX = 'talk-app-' + VERSION, HOME = new URL('./', location).href;

addEventListener('install', e => e.waitUntil((async () => {
  const box = await caches.open(BOX), left = [...FILES];
  const load = async () => {
    for (let f; (f = left.shift());) {
      if (await box.match(HOME + f)) continue;      // from a try that was cut off
      const r = await fetch(`${HOME}${f}?v=${VERSION}`, { cache: 'reload' });
      if (!r.ok) throw new Error(f + ' ' + r.status);
      if (f === 'index.html' && !(await r.clone().text()).includes(`VERSION = '${VERSION}'`)) throw new Error('The site is just changing');
      await box.put(HOME + f, r);
    }
  };
  await Promise.all([1, 2, 3, 4, 5, 6].map(load));
})()));

addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('talk-app-') && k !== BOX) await caches.delete(k);
  await clients.claim();
})()));

addEventListener('message', e => { if (e.data === 'go') skipWaiting(); });

addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(HOME) || /\/(version\.txt|sw\.js)$/.test(u.pathname)) return;
  const f = HOME + (u.pathname.slice(new URL(HOME).pathname.length) || 'index.html');
  e.respondWith((async () => (await (await caches.open(BOX)).match(f)) || fetch(e.request))());
});
