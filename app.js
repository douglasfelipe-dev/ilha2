/* WinOrbit 6.0.1 — site oficial · Douglas Felipe Dev.
   Tudo interativo é demonstração fiel ao app; dados de desempenho são simulados e rotulados.
   Performance: um rAF de scroll, IntersectionObservers, animações só em transform/opacity,
   canvas pausado fora da tela, prefers-reduced-motion respeitado. */
(function () {
  'use strict';
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- toast ---------- */
  var toastEl = $('#toast'), toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3400);
  }

  /* ---------- som opcional (WebAudio, desligado por padrão) ---------- */
  var soundOn = false, actx = null;
  $('#soundBtn').addEventListener('click', function () {
    soundOn = !soundOn;
    this.setAttribute('aria-pressed', String(soundOn));
    this.textContent = soundOn ? '🔊 Som ligado' : '🔇 Som';
    if (soundOn) {
      try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; }
      blip(880);
      toast('Sons de interface ligados — cliques fazem blip.');
    } else toast('Sons desligados.');
  });
  function blip(freq) {
    if (!soundOn || !actx) return;
    try {
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = 'square'; o.frequency.value = freq || 660;
      g.gain.setValueAtTime(0.06, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.09);
      o.connect(g); g.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + 0.1);
    } catch (e) { /* sem áudio, sem problema */ }
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-blip]')) blip(720);
  });

  /* ---------- progresso da página + voltar ao topo ---------- */
  var prog = $('#progress'), toTop = $('#toTop'), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      prog.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
      toTop.classList.toggle('show', h.scrollTop > 700);
      buildStage();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); });

  /* ---------- reveals ---------- */
  var revealIO = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); } });
  }, { threshold: 0.15 });
  $$('.reveal').forEach(function (el) { revealIO.observe(el); });

  /* ---------- hero: parallax + estrelas ---------- */
  var heroPill = $('#heroPill');
  if (!RM) {
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (y < 900) heroPill.style.transform = 'translateY(' + (y * 0.12) + 'px)';
    }, { passive: true });
  }
  (function stars() {
    var c = $('#stars'); if (!c || RM) return;
    var ctx = c.getContext('2d'), dots = [], run = false, raf = null;
    function size() { c.width = c.clientWidth; c.height = c.clientHeight; }
    function make() {
      dots = [];
      for (var i = 0; i < 70; i++) dots.push({ x: Math.random() * c.width, y: Math.random() * c.height, s: Math.random() * 2 + 1, v: Math.random() * 0.25 + 0.05, p: Math.random() * 6.28 });
    }
    function frame(t) {
      if (!run) return;
      ctx.clearRect(0, 0, c.width, c.height);
      dots.forEach(function (d) {
        d.y -= d.v; if (d.y < -4) { d.y = c.height + 4; d.x = Math.random() * c.width; }
        var a = 0.35 + 0.3 * Math.sin(t / 900 + d.p);
        ctx.globalAlpha = a; ctx.fillStyle = d.s > 1.8 ? '#ffc23d' : '#eafcff';
        ctx.fillRect(d.x, d.y, d.s, d.s);
      });
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting && !run) { run = true; size(); make(); raf = requestAnimationFrame(frame); }
        else if (!en.isIntersecting && run) { run = false; cancelAnimationFrame(raf); }
      });
    }).observe(c);
    window.addEventListener('resize', size);
  })();

  /* ---------- ILHA INTERATIVA ---------- */
  var pill = $('#demoPill'), panel = $('#demoPanel'), panelInner = $('#demoPanelInner');
  var dTitle = $('#demoTitle'), dSub = $('#demoSub'), dCover = $('#demoCover'), dEq = $('#demoEq');
  var btnPlay = $('#btnPlay'), demoStatus = $('#demoStatus');
  var tracks = [
    { t: 'Never Gonna Give You Up', a: 'Rick Astley', e: '🎵', g: 'linear-gradient(135deg,#f5a623,#ff5fa2 55%,#7b4fd4)' },
    { t: 'Sua faixa local favorita', a: 'Arquivo local', e: '🎧', g: 'linear-gradient(135deg,#2aa6a6,#52d6a0)' },
    { t: 'Playlist do YouTube', a: 'WinOrbit Music', e: '🎶', g: 'linear-gradient(135deg,#ff5fa2,#b383e8)' }
  ];
  var trackIx = 0, playing = true, progPct = 12, progTimer = null, islandVisible = false;
  var mode = 'music'; // music | notif | download | clima

  function trackBar() {
    return '<div class="trackbar" aria-hidden="true"><i id="trkFill" style="width:' + progPct + '%"></i></div>';
  }
  function renderPanel() {
    if (mode === 'music') {
      panelInner.innerHTML = '<b>🎵 Tocando agora</b><br><span style="color:#554a75">' + tracks[trackIx].a + ' — ' + tracks[trackIx].t + '. No app real: capa, letra sincronizada, anterior/próxima, repetir e aleatório — e a próxima faixa começa sozinha.</span>' + trackBar();
    } else if (mode === 'notif') {
      panelInner.innerHTML = '<b>🔔 WhatsApp — Muse</b><br><span style="color:#554a75">Boa, amigo! Que bom que era isso.</span><br><button class="chipbtn" id="openAppBtn" style="margin-top:10px;background:var(--teal);color:#fff;border:3px solid var(--ink);border-radius:10px;padding:8px 12px;font:inherit;font-weight:800;cursor:pointer;box-shadow:3px 3px 0 rgba(0,0,0,.45)">Abrir o app (demonstração)</button>';
      var b = $('#openAppBtn');
      if (b) b.addEventListener('click', function () { toast('Demonstração: no app real, este clique abre o aplicativo de origem — direto na conversa quando o aviso traz o link.'); blip(920); });
    } else if (mode === 'download') {
      panelInner.innerHTML = '<b>⬇ Download concluído</b><br><span style="color:#554a75">relatorio-mensal.pdf — clique para abrir, arraste para outro app ou mostre na pasta. Programas e scripts nunca são executados por um clique na ilha.</span>';
    } else {
      panelInner.innerHTML = '<b>🌦 Clima — São Paulo</b><br><span style="color:#554a75">24° · céu limpo · sensação de 26°. A cidade escolhida fica salva e volta sozinha ao abrir o app.</span>';
    }
  }
  function setMode(m) {
    mode = m;
    renderPanel();
    panel.classList.add('show');
    pill.classList.add('open');
    pill.setAttribute('aria-expanded', 'true');
    if (m === 'notif') pill.classList.add('cardmode'); else pill.classList.remove('cardmode');
  }
  function applyTrack() {
    var tr = tracks[trackIx];
    dTitle.textContent = tr.t;
    dSub.textContent = tr.a + (playing ? ' · tocando na ilha' : ' · pausada');
    dCover.textContent = tr.e;
    dCover.style.background = tr.g;
    renderPanel();
  }
  function tickProgress() {
    if (!playing) return;
    progPct += 1.4;
    if (progPct >= 100) { progPct = 0; trackIx = (trackIx + 1) % tracks.length; applyTrack(); setMode('music'); demoStatus.textContent = 'A faixa acabou — a próxima começou sozinha, como no app. 🎵'; return; }
    var f = $('#trkFill'); if (f) f.style.width = progPct + '%';
  }
  new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      islandVisible = en.isIntersecting;
      if (islandVisible && !progTimer) progTimer = setInterval(tickProgress, 220);
      if (!islandVisible && progTimer) { clearInterval(progTimer); progTimer = null; }
    });
  }).observe(pill);

  function togglePlay() {
    playing = !playing;
    btnPlay.innerHTML = playing ? '❚❚ Pausar' : '▶ Tocar';
    btnPlay.setAttribute('aria-pressed', String(playing));
    dEq.style.visibility = playing ? 'visible' : 'hidden';
    applyTrack();
  }
  btnPlay.addEventListener('click', function () {
    togglePlay();
    demoStatus.textContent = playing ? 'Tocando — quando terminar, a próxima começa sozinha.' : 'Pausado — no app, pausar mantém a posição; Parar encerra de vez.';
    setMode('music');
  });
  $('#btnNext').addEventListener('click', function () {
    trackIx = (trackIx + 1) % tracks.length; progPct = 0;
    if (!playing) { playing = true; btnPlay.innerHTML = '❚❚ Pausar'; btnPlay.setAttribute('aria-pressed', 'true'); dEq.style.visibility = 'visible'; }
    applyTrack(); setMode('music');
    demoStatus.textContent = 'Próxima faixa — no app, a fila respeita repetir tudo/uma e a ordem aleatória.';
  });
  $('#btnNotif').addEventListener('click', function () {
    dTitle.textContent = 'WhatsApp';
    dSub.textContent = 'Muse — Boa, amigo! Que bom que era isso.';
    dCover.textContent = '🔔';
    dCover.style.background = 'linear-gradient(135deg,#5ec8ff,#7b4fd4)';
    setMode('notif');
    demoStatus.textContent = 'Simulação: chegou uma notificação com música tocando — o cartão aparece mesmo assim. Clique nele para "abrir o app".';
  });
  $('#btnDownload').addEventListener('click', function () {
    var bar = $('#dlBar'), fill = $('#dlFill'); if (!bar || !fill) return;
    bar.classList.add('show'); fill.style.width = '0%';
    demoStatus.textContent = 'Baixando relatorio-mensal.pdf…';
    var p = 0;
    var iv = setInterval(function () {
      p += 9; fill.style.width = Math.min(100, p) + '%';
      if (p >= 100) {
        clearInterval(iv);
        playing = playing; // mantém a música
        dTitle.textContent = 'relatorio-mensal.pdf';
        dSub.textContent = 'Baixado · clique para abrir';
        dCover.textContent = '⬇';
        dCover.style.background = 'linear-gradient(135deg,#52d6a0,#2aa6a6)';
        setMode('download');
        demoStatus.textContent = 'Download concluído — no app real o cartão aparece mesmo com música tocando, e se a ilha estiver aberta ele espera na fila e aparece ao recolher.';
        setTimeout(function () { bar.classList.remove('show'); }, 900);
      }
    }, 110);
  });
  $('#btnClima').addEventListener('click', function () {
    dTitle.textContent = '24° · São Paulo';
    dSub.textContent = 'Céu limpo · sensação de 26°';
    dCover.textContent = '🌦';
    dCover.style.background = 'linear-gradient(135deg,#5ec8ff,#2aa6a6)';
    setMode('clima');
    demoStatus.textContent = 'Clima persistente: a cidade escolhida fica salva neste PC.';
  });
  function togglePill() {
    var open = panel.classList.toggle('show');
    pill.classList.toggle('open', open);
    pill.classList.toggle('cardmode', open && mode === 'notif');
    pill.setAttribute('aria-expanded', String(open));
  }
  pill.addEventListener('click', function (e) { if (e.target.closest('button')) return; togglePill(); blip(520); });
  pill.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePill(); } });
  applyTrack(); renderPanel();

  /* ---------- app se montando (sticky) ---------- */
  var buildSec = $('#montando'), buildWin = $('#buildWindow'), buildCap = $('#buildCaption'), buildFill = $('#buildFill');
  var buildBits = $$('[data-build]');
  var buildTexts = [
    'Continue rolando — a ilha está se montando…',
    '1 · A cápsula: sua música, sempre visível no topo.',
    '2 · O cartão: notificações e downloads descem como cartões clicáveis.',
    '3 · Os painéis: mídia, controle, sistema, clima e avisos — tudo a um clique.',
    'Pronto: é assim que o WinOrbit se apresenta no seu Windows.'
  ];
  function buildStage() {
    if (!buildSec) return;
    var r = buildSec.getBoundingClientRect();
    var total = buildSec.offsetHeight - window.innerHeight;
    var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
    buildWin.style.opacity = String(0.25 + 0.75 * p);
    buildWin.style.transform = 'scale(' + (0.94 + 0.06 * p) + ')';
    buildFill.style.width = (p * 100) + '%';
    buildBits.forEach(function (el) {
      var at = parseFloat(el.getAttribute('data-build'));
      el.classList.toggle('build-on', p >= at * 0.28);
    });
    buildCap.textContent = buildTexts[Math.min(buildTexts.length - 1, Math.floor(p * buildTexts.length))];
  }

  /* ---------- monitor CPU/RAM (simulado, rotulado) ---------- */
  var chart = $('#chart'), cctx = chart.getContext('2d');
  var scen = {
    normal: { cpu: 26, ram: 46, temp: 52 },
    alta: { cpu: 80, ram: 72, temp: 76 },
    extrema: { cpu: 96, ram: 88, temp: 90 }
  };
  var cur = { cpu: 22, ram: 44, temp: 50 };
  var histCpu = [], histRam = [], chartOn = false, chartTimer = null;
  function drawChart() {
    var w = chart.width = chart.clientWidth * 2, h = chart.height = 460;
    cctx.clearRect(0, 0, w, h);
    cctx.strokeStyle = 'rgba(255,255,255,.08)'; cctx.lineWidth = 1;
    for (var gy = 0; gy <= 4; gy++) { var y = (h / 4) * gy; cctx.beginPath(); cctx.moveTo(0, y); cctx.lineTo(w, y); cctx.stroke(); }
    function line(data, color) {
      if (data.length < 2) return;
      cctx.beginPath();
      data.forEach(function (v, i) {
        var x = (i / 39) * w, yy = h - (v / 100) * (h - 24) - 8;
        if (i === 0) cctx.moveTo(x, yy); else cctx.lineTo(x, yy);
      });
      cctx.strokeStyle = color; cctx.lineWidth = 4; cctx.stroke();
    }
    line(histRam, '#5ec8ff');
    line(histCpu, '#ff5fa2');
    cctx.font = '11px monospace'; cctx.fillStyle = '#ff5fa2'; cctx.fillText('CPU', 12, 22);
    cctx.fillStyle = '#5ec8ff'; cctx.fillText('RAM', 56, 22);
  }
  function chartTick() {
    var t = scenState;
    ['cpu', 'ram', 'temp'].forEach(function (k) {
      var target = t[k], wob = (Math.random() - 0.5) * (k === 'temp' ? 2.4 : 9);
      cur[k] += (target - cur[k]) * 0.24 + wob * 0.24;
      cur[k] = Math.max(2, Math.min(99, cur[k]));
    });
    histCpu.push(cur.cpu); histRam.push(cur.ram);
    if (histCpu.length > 40) histCpu.shift();
    if (histRam.length > 40) histRam.shift();
    $('#cpuVal').textContent = Math.round(cur.cpu) + '%';
    $('#ramVal').textContent = Math.round(cur.ram) + '%';
    $('#tempVal').textContent = Math.round(cur.temp) + '°C';
    $('#cpuBar').style.width = cur.cpu + '%';
    $('#ramBar').style.width = cur.ram + '%';
    $('#tempBar').style.width = cur.temp + '%';
    drawChart();
  }
  var scenState = scen.normal;
  $$('.scen').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.scen').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      scenState = scen[b.getAttribute('data-scen')];
      $('#loadRange').value = Math.round(scenState.cpu);
      $('#loadVal').textContent = Math.round(scenState.cpu) + '%';
      blip(500);
    });
  });
  $('#loadRange').addEventListener('input', function () {
    var v = parseInt(this.value, 10);
    $('#loadVal').textContent = v + '%';
    scenState = { cpu: v, ram: Math.min(97, 26 + v * 0.72), temp: Math.min(97, 34 + v * 0.62) };
    $$('.scen').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
  });
  new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (en.isIntersecting && !chartOn) { chartOn = true; drawChart(); chartTimer = setInterval(chartTick, 650); }
      else if (!en.isIntersecting && chartOn) { chartOn = false; clearInterval(chartTimer); }
    });
  }).observe(chart);

  /* ---------- cards 3D tilt ---------- */
  if (!RM && window.matchMedia('(hover:hover)').matches) {
    $$('.tilt').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'rotateY(' + (px * 10) + 'deg) rotateX(' + (-py * 8) + 'deg) translateY(-3px)';
      });
      card.addEventListener('mouseleave', function () { card.style.transform = ''; });
    });
  }

  /* ---------- modo retrô demo ---------- */
  var retroSwitch = $('#retroSwitch'), retroMock = $('#retroMock'), retroState = $('#retroState'), retroFake = $('#retroFakeBtn');
  retroSwitch.addEventListener('click', function () {
    var on = retroMock.classList.toggle('retro');
    retroSwitch.setAttribute('aria-pressed', String(on));
    retroState.textContent = on
      ? 'Modo Retrô: LIGADO — fonte pixel, ícones pixel e scanlines (demonstração).'
      : 'Modo Retrô: desligado — app no visual de vidro atual.';
    blip(on ? 980 : 440);
  });
  retroFake.addEventListener('click', function () {
    toast('Botão de demonstração — no app real, este botão executa a ação do painel atual.');
  });

  /* ---------- canteiro: personagem pixel + partículas + progresso ---------- */
  var scene = $('#scene'), char = $('#char'), bubble = $('#bubble');
  var phrases = ['Quase lá! Mais um tijolo…', 'Martelando o instalador…', 'Viu? É assim que o app nasce!', 'Sua música vai tocar daqui a pouco!', 'Cuidado: tinta fresca (16 bits)!'];
  var phraseIx = 0, reactT = null;
  function react() {
    char.classList.add('jump');
    bubble.textContent = phrases[phraseIx++ % phrases.length];
    clearTimeout(reactT);
    reactT = setTimeout(function () { char.classList.remove('jump'); }, 650);
    burst();
    blip(300);
  }
  function burst() {
    if (RM) return;
    var r = scene.getBoundingClientRect();
    var x = r.width * 0.72, y = r.height * 0.42;
    for (var i = 0; i < 7; i++) {
      var p = document.createElement('span');
      p.className = 'particle';
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.background = ['#ffc23d', '#ff5fa2', '#52d6a0', '#5ec8ff'][i % 4];
      p.style.setProperty('--dx', (Math.random() * 90 - 20) + 'px');
      p.style.setProperty('--dy', (Math.random() * -70 - 10) + 'px');
      scene.appendChild(p);
      setTimeout((function (el) { return function () { el.remove(); }; })(p), 760);
    }
  }
  scene.addEventListener('mouseenter', react);
  scene.addEventListener('click', react);
  setInterval(function () { if (scene.getBoundingClientRect().top < window.innerHeight) burst(); }, 1150);
  (function buildProgress() {
    var fill = $('#buildFill2'), label = $('#buildLabel'), bar = $('#buildBar'), p = 0;
    if (RM) { fill.style.width = '87%'; label.textContent = 'CONSTRUÇÃO: 87% — EM BREVE'; return; }
    var iv = setInterval(function () {
      p += Math.random() * 3;
      if (p >= 87) {
        p = 87; clearInterval(iv);
        label.textContent = 'CONSTRUÇÃO: 87% — o resto é polimento. EM BREVE!';
        bar.setAttribute('aria-valuenow', '87');
        return;
      }
      fill.style.width = p + '%';
      label.textContent = 'CONSTRUÇÃO: ' + Math.floor(p) + '%';
      bar.setAttribute('aria-valuenow', String(Math.floor(p)));
    }, 240);
  })();

  /* ---------- estado inicial ---------- */
  onScroll();
  buildStage();
})();
