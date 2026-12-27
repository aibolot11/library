// Музыка. Ссылка на официальный аудиорелиз «ДИНАСТИЯ» (VILLIAN, madk1d) на YouTube; её можно заменить любой другой.
const DYNASTY = 'https://www.youtube.com/watch?v=p-LBiCtzXu0';

const Music = (() => {
  let ac = null, out, wet, timer = null, bar = 0, next = 0, on = false, noise;
  const BEAT = 60 / 63, hz = m => 440 * 2 ** ((m - 69) / 12);
  // Собственная мелодия библиотеки: 16 тактов на 4/4. [бас, аккорд], мелодия: [доля, нота, длина]
  const CH = [[40, [55, 59, 64]], [36, [55, 60, 64]], [43, [55, 59, 62]], [38, [54, 57, 62]], [40, [55, 59, 64]], [45, [57, 60, 64]], [36, [55, 60, 64]], [47, [54, 59, 63]],
    [36, [55, 60, 64]], [38, [57, 62, 66]], [40, [59, 64, 67]], [43, [59, 62, 67]], [45, [57, 60, 64]], [40, [55, 59, 64]], [36, [55, 60, 64]], [47, [54, 57, 63]]];
  const ME = [[[0, 71, 1.5], [1.5, 76, .5], [2, 78, 2]], [[0, 79, 1], [1, 76, 2.5]], [[.5, 74, .5], [1, 71, 1], [2, 74, 2]], [[0, 69, 3]], [[0, 71, 1.5], [1.5, 76, .5], [2, 79, 2]], [[0, 81, 1], [1, 79, .5], [1.5, 76, 2]], [[0, 72, 1], [1, 76, 1], [2, 74, 2]], [[0, 75, 3.5]],
    [[0, 79, 2], [2, 76, 1], [3, 79, 1]], [[0, 81, 2], [2, 78, 2]], [[0, 83, 1.5], [1.5, 81, .5], [2, 79, 2]], [[0, 78, 1], [1, 74, 2.5]], [[0, 76, 1.5], [1.5, 72, .5], [2, 69, 2]], [[0, 71, 1], [1, 74, .5], [1.5, 79, 2]], [[0, 76, 2], [2, 74, 1], [3, 72, 1]], [[0, 71, 3.5]]];
  function key(m, t, v, len) { // фортепианная нота: обертоны гаснут каждый со своей скоростью
    const f = hz(m), g = ac.createGain(), lp = ac.createBiquadFilter(), pan = ac.createStereoPanner(); pan.pan.value = (m - 64) / 60; lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(7000, f * 7 + 900), t); lp.frequency.exponentialRampToValueAtTime(f * 2 + 250, t + 1.6);
    const D = Math.max(1.1, 4.6 - (m - 36) * .055), end = t + Math.min(D, len + 1.3);
    [1, .46, .2, .1, .05].forEach((a, i) => { const o = ac.createOscillator(), q = ac.createGain(); o.frequency.value = f * (i + 1) * Math.sqrt(1 + .0004 * (i + 1) ** 2); o.detune.value = (Math.random() - .5) * 4; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(a, t + .006); q.gain.exponentialRampToValueAtTime(.0005, t + D / (1 + i * .55)); o.connect(q).connect(lp); o.start(t); o.stop(end + .1); });
    const n = ac.createBufferSource(), ng = ac.createGain(); n.buffer = noise; ng.gain.setValueAtTime(v * .12, t); ng.gain.exponentialRampToValueAtTime(.0004, t + .035); n.connect(ng).connect(lp); n.start(t); n.stop(t + .05);
    g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, Math.max(t, end - .5)); g.gain.linearRampToValueAtTime(0, end); lp.connect(g).connect(pan); pan.connect(out); pan.connect(wet);
  }
  function strings(ms, t, len, v) { for (const m of ms) for (const d of [-7, 6]) { const o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = d; lp.type = 'lowpass'; lp.frequency.value = 850; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 1.5); g.gain.setValueAtTime(v, t + len - .4); g.gain.linearRampToValueAtTime(0, t + len + 1.4); o.connect(lp).connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + len + 1.5); } }
  function play(t) { const i = bar % 16, pass = Math.floor(bar / 16) % 3, [b, c] = CH[i], hum = () => (Math.random() - .5) * .018, bt = BEAT;
    key(b, t + .01, .2, 4 * bt); if (pass) key(b + 12, t + 2 * bt, .1, 2 * bt);
    [0, 1, 2, 1, 2, 1, 2, 1].forEach((k, j) => key(c[k], t + j * bt / 2 + .012 + Math.abs(hum()), .07 + (j % 4 ? 0 : .025), bt));
    if (bar > 1) for (const [d, m, l] of ME[i]) { key(m, t + d * bt + .012 + Math.abs(hum()), .19, l * bt); if (pass === 2) key(m - 12, t + d * bt + .02, .08, l * bt); }
    if (pass || i > 7) strings(c, t, 4 * bt, .0075 + pass * .003); }
  function tick() { while (next < ac.currentTime + 1.2) { play(next); next += 4 * BEAT; bar++; } }
  function init() {
    if (ac) return; ac = new (window.AudioContext || window.webkitAudioContext)(); const S = ac.sampleRate;
    const comp = ac.createDynamicsCompressor(); out = ac.createGain(); wet = ac.createGain(); wet.gain.value = .55; Music.master = ac.createGain(); Music.master.gain.value = 0;
    const ir = ac.createBuffer(2, S * 3.2, S); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { l += ((Math.random() * 2 - 1) - l) * (.55 - .4 * i / d.length); d[i] = l * (1 - i / d.length) ** 2.6; } }
    const rev = ac.createConvolver(); rev.buffer = ir; wet.connect(rev).connect(Music.master); out.connect(Music.master); Music.master.connect(comp).connect(ac.destination);
    noise = ac.createBuffer(1, S * .06, S); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const fade = (v, s) => { const g = Music.master.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + s); };
  let rest = 0;
  return {
    get on() { return on; }, get ctx() { return ac; }, volume: .8,
    async start() { if (on) return; on = true; init(); clearTimeout(rest); await ac.resume(); if (!on) return; fade(this.volume, 2); if (timer) return; next = Math.max(next, ac.currentTime + .15); tick(); timer = setInterval(tick, 300); },
    stop() { if (!on) return; on = false; if (!ac) return; fade(0, .8); rest = setTimeout(() => { clearInterval(timer); timer = null; ac.suspend(); }, 900); },
    setVolume(v) { this.volume = v; if (on && ac) fade(v, .1); },
    chime(n) { if (!on || !ac) return; const s = [76, 79, 83, 86, 88]; key(s[n % 5], ac.currentTime + .01, .16, 1); },
  };
})();

// Плеер
{
  const vid = (DYNASTY.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/) || [])[1], framed = self !== top, YT = 'https://www.youtube-nocookie.com';
  let src = 'hall', muted = false, fr = null, playing = false, wait = 0; try { muted = localStorage.getItem('music') === 'off'; } catch {}
  const file = new Audio(); file.loop = true; let url = null;
  $('mpanel').innerHTML = `<h2>Музыка</h2>
    ${framed ? '' : '<button data-m="dyn">Династия</button>'}
    <a href="${DYNASTY}" target="_blank" rel="noopener">Династия на YouTube</a>
    <button data-m="hall">Мелодия зала</button>
    <button data-m="file">Своя песня с устройства</button><input id="mfile" type="file" accept="audio/*" hidden>
    <p id="mname" role="status"></p>
    <label for="mvol">Громкость</label><input id="mvol" type="range" min="0" max="100" value="80">
    <button data-m="off">Выключить</button>`;
  const active = () => src === 'dyn' ? playing : src === 'file' ? !file.paused : Music.on, say = t => $('mname').textContent = t;
  const ui = () => { const a = active(); $('mus').textContent = a ? 'Музыка играет' : 'Музыка'; $('mus').classList.toggle('live', a); $('mpanel').querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', a && b.dataset.m === src)); };
  const save = v => { muted = v === 'off'; try { localStorage.setItem('music', v); } catch {} };
  const tell = (func, ...args) => fr?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), YT);
  function closeYT() { clearTimeout(wait); $('yt').replaceChildren(); $('yt').hidden = true; fr = null; playing = false; }
  function openYT() {
    fr = document.createElement('iframe'); fr.title = 'Династия, VILLIAN и madk1d'; fr.allow = 'autoplay; encrypted-media'; fr.referrerPolicy = 'strict-origin-when-cross-origin';
    fr.src = `${YT}/embed/${vid}?autoplay=1&playsinline=1&loop=1&playlist=${vid}&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
    fr.onload = () => fr?.contentWindow.postMessage('{"event":"listening","id":1}', YT); $('yt').hidden = false; $('yt').append(fr);
    wait = setTimeout(() => { if (!playing) fall('Если песня не началась, нажмите «играть» в окошке YouTube. Пока звучит мелодия зала.'); }, 8000);
  }
  function fall(t) { say(t); src = 'hall'; Music.start(); ui(); }
  addEventListener('message', e => { if (!fr || e.source !== fr.contentWindow || e.origin !== YT) return; let d; try { d = JSON.parse(e.data); } catch { return; }
    const st = d.event === 'onStateChange' ? d.info : d.info?.playerState;
    if (d.event === 'onError') { closeYT(); fall('YouTube не дал включить песню здесь. Откройте её по ссылке.'); return; }
    if (d.event === 'onReady') tell('setVolume', +$('mvol').value);
    if (st === 1 && !playing) { clearTimeout(wait); playing = true; src = 'dyn'; Music.stop(); file.pause(); say(''); tell('setVolume', +$('mvol').value); ui(); }
    else if (st === 2 && playing) { playing = false; ui(); } });
  function choose(m) {
    if (m === 'file') { $('mfile').click(); return; }
    Music.stop(); file.pause(); closeYT(); say(''); src = m === 'off' ? 'hall' : m; save(m === 'off' ? 'off' : 'on');
    if (m === 'hall') Music.start(); if (m === 'dyn') openYT(); ui();
  }
  $('mpanel').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) choose(b.dataset.m); });
  $('mfile').onchange = async e => { const f = e.target.files[0]; if (!f) return; Music.stop(); closeYT(); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(f); file.src = url; file.volume = $('mvol').value / 100; src = 'file';
    try { await file.play(); say(f.name); save('on'); } catch { say('Этот файл не удалось воспроизвести. Попробуйте MP3.'); src = 'hall'; } e.target.value = ''; ui(); };
  $('mvol').oninput = e => { const v = e.target.value / 100; file.volume = v; Music.setVolume(v); tell('setVolume', +e.target.value); };
  $('mus').onclick = () => { const o = $('mpanel').hidden; $('mpanel').hidden = !o; $('mus').setAttribute('aria-expanded', o); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('mpanel').hidden) { $('mpanel').hidden = true; $('mus').setAttribute('aria-expanded', false); $('mus').focus(); } });
  // Браузер разрешает звук только после первого касания
  const first = e => { removeEventListener('click', first, true); if (!muted && !e.target.closest?.('#mpanel')) choose(framed ? 'hall' : 'dyn'); };
  addEventListener('click', first, true);
  let back = null; document.addEventListener('visibilitychange', () => { if (document.hidden) { back = active() && src; if (back === 'dyn') tell('pauseVideo'); Music.stop(); file.pause(); } else if (back) { back === 'dyn' ? tell('playVideo') : back === 'file' ? file.play() : Music.start(); back = null; } });
  ui();
}
