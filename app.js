(function() {
  'use strict';

  // ==================== CONSTANTS ====================
  var W = 600, H = 600, CX = 300, CY = 300;
  var MAX_ENEMIES = 300, MAX_WEAPONS = 4, MAX_PASSIVES = 6;
  var WPN_MAX = 3, PAS_MAX = 3;
  var INV_MS = 500, BASE_SPEED = 120, BASE_MAGNET = 50;
  var GAME_DUR = 300;
  var ZOOM = 1.15;
  var BOSS_TIMES = [90, 150, 240];
  var DIRS = { right:{dx:1,dy:0}, left:{dx:-1,dy:0}, up:{dx:0,dy:-1}, down:{dx:0,dy:1} };
  var DIFF_CFG = {
    easy:   { intervalMult: 1.4, groupMult: 0.7, hpMult: 0.8, eliteInterval: 25, bossHpMult: 0.8 },
    normal: { intervalMult: 1.0, groupMult: 1.0, hpMult: 1.0, eliteInterval: 20, bossHpMult: 1.0 },
    hard:   { intervalMult: 0.7, groupMult: 1.3, hpMult: 1.2, eliteInterval: 10, bossHpMult: 1.15 }
  };

  // ==================== WEAPON DEFINITIONS ====================
  // Each level: [damage, cooldown_ms, amount, area, pierce, projSpeed, duration_ms]
  var WPN_KEYS = ['whip','magicWand','knife','axe','cross','kingBible','fireWand','garlic','santaWater','lightningRing','runetracer'];
  var WPN = {
    whip: { name:'Whip', color:'#FFFFFF', desc:'Slash through enemies',
      s:[[26,1250,1,120,99,0,280],[44,1050,2,120,99,0,320],[68,850,3,140,99,0,380]],
      evo:'hollowHeart', evoName:'Bloody Tear' },
    magicWand: { name:'Magic Wand', color:'#6688FF', desc:'Projectile at nearest enemy',
      s:[[20,1200,2,0,1,5,0],[36,950,3,0,2,6,0],[58,700,5,0,3,8,0]],
      evo:'emptyTome', evoName:'Holy Wand' },
    knife: { name:'Knife', color:'#CCCCCC', desc:'Rapid fire in move direction',
      s:[[14,900,1,0,1,7,0],[22,750,3,0,1,9,0],[34,600,5,0,2,10,0]],
      evo:'bracer', evoName:'Thousand Edge' },
    axe: { name:'Axe', color:'#AA7744', desc:'Arcing throw, passes through',
      s:[[18,3800,1,18,99,3,0],[28,2800,3,22,99,4,0],[40,2200,4,28,99,5,0]],
      evo:'candelabrador', evoName:'Death Spiral' },
    cross: { name:'Cross', color:'#EEEEFF', desc:'Boomerang that returns',
      s:[[5,2200,1,12,99,3.5,0],[9,1900,2,18,99,4.5,0],[14,1600,3,22,99,6,0]],
      evo:'clover', evoName:'Heaven Sword' },
    kingBible: { name:'King Bible', color:'#DAA520', desc:'Books orbit around you',
      s:[[8,2200,1,28,99,0,2800],[11,2000,3,34,99,0,3800],[18,1700,5,42,99,0,4800]],
      evo:'spellbinder', evoName:'Unholy Vespers' },
    fireWand: { name:'Fire Wand', color:'#FF6600', desc:'Fireball at random enemy',
      s:[[50,2200,1,18,1,4,0],[80,1600,1,24,2,5,0],[110,1200,2,32,3,7,0]],
      evo:'spinach', evoName:'Hellfire' },
    garlic: { name:'Garlic', color:'#AAFF88', desc:'AoE aura damages nearby',
      s:[[5,500,1,40,99,0,0],[9,440,1,66,99,0,0],[15,380,1,85,99,0,0]],
      evo:'pummarola', evoName:'Soul Eater' },
    santaWater: { name:'Santa Water', color:'#4488FF', desc:'Damage puddle on ground',
      s:[[10,3200,1,35,99,0,1800],[14,2400,1,50,99,0,2600],[20,1800,2,65,99,0,3200]],
      evo:'attractorb', evoName:'La Borra' },
    lightningRing: { name:'Lightning Ring', color:'#FFFF66', desc:'Instant strike on random enemy',
      s:[[40,2800,1,0,1,0,0],[65,2000,2,0,1,0,0],[90,1400,3,0,1,0,0]],
      evo:'duplicator', evoName:'Thunder Loop' },
    runetracer: { name:'Runetracer', color:'#FF44FF', desc:'Bouncing projectile',
      s:[[10,3200,1,6,99,3,3500],[14,2400,2,10,99,4,5000],[22,1800,3,14,99,5,6500]],
      evo:'armor', evoName:'NO FUTURE' }
  };

  // ==================== PASSIVE DEFINITIONS ====================
  var PAS_KEYS = ['spinach','hollowHeart','emptyTome','bracer','wings','candelabrador','duplicator','attractorb','pummarola','spellbinder','armor','clover'];
  var PAS = {
    spinach:      { name:'Spinach',       stat:'might',       per:0.1,  desc:'+10% Damage' },
    hollowHeart:  { name:'Hollow Heart',  stat:'maxHpPct',    per:0.2,  desc:'+20% Max HP' },
    emptyTome:    { name:'Empty Tome',    stat:'cdMult',      per:-0.08,desc:'-8% Cooldown' },
    bracer:       { name:'Bracer',        stat:'projSpeed',   per:0.1,  desc:'+10% Proj Speed' },
    wings:        { name:'Wings',         stat:'moveSpeed',   per:0.1,  desc:'+10% Move Speed' },
    candelabrador:{ name:'Candelabrador', stat:'area',        per:0.1,  desc:'+10% Area' },
    duplicator:   { name:'Duplicator',    stat:'amount',      per:1,    desc:'+1 Projectile' },
    attractorb:   { name:'Attractorb',    stat:'magnet',      per:25,   desc:'+Pickup Radius' },
    pummarola:    { name:'Pummarola',     stat:'recovery',    per:0.1,  desc:'+0.1 HP/sec' },
    spellbinder:  { name:'Spellbinder',   stat:'duration',    per:0.1,  desc:'+10% Duration' },
    armor:        { name:'Armor',         stat:'armor',       per:1,    desc:'+1 Armor' },
    clover:       { name:'Clover',        stat:'growth',      per:0.08, desc:'+8% XP Gain' }
  };

  // ==================== EVOLUTION DEFINITIONS ====================
  var EVO = {
    bloodyTear:   { name:'Bloody Tear',    base:'whip',        req:'hollowHeart', s:[80,1000,2,120,99,0,350], heal:5 },
    holyWand:     { name:'Holy Wand',      base:'magicWand',   req:'emptyTome',   s:[40,400,6,0,2,8,0] },
    thousandEdge: { name:'Thousand Edge',  base:'knife',       req:'bracer',      s:[20,300,10,0,2,10,0] },
    unholyVespers:{ name:'Unholy Vespers', base:'kingBible',   req:'spellbinder', s:[40,1500,6,50,99,0,99999] },
    soulEater:    { name:'Soul Eater',     base:'garlic',      req:'pummarola',   s:[20,380,1,100,99,0,0], heal:1 },
    noFuture:     { name:'NO FUTURE',      base:'runetracer',  req:'armor',       s:[40,2000,2,18,99,5,8000] },
    deathSpiral:  { name:'Death Spiral',   base:'axe',         req:'candelabrador',s:[50,2000,4,30,99,5,0] },
    heavenSword:  { name:'Heaven Sword',   base:'cross',       req:'clover',      s:[30,1200,3,35,99,8,0] },
    hellfire:     { name:'Hellfire',       base:'fireWand',    req:'spinach',     s:[50,1200,2,35,3,6,0] },
    thunderLoop:  { name:'Thunder Loop',   base:'lightningRing',req:'duplicator', s:[40,1500,4,0,1,0,0] },
    laBorra:      { name:'La Borra',       base:'santaWater',  req:'attractorb',  s:[25,1200,2,80,99,0,5000] }
  };

  // ==================== CHARACTER DEFINITIONS ====================
  var CHARS = [
    { name:'Antonio', weapon:'whip', hpBonus:40, armorBonus:1, speedBonus:0,
      growthStat:'might', growthPer:0.1, growthInterval:8, growthMax:5, color:'#CC4444' },
    { name:'Imelda', weapon:'magicWand', hpBonus:0, armorBonus:0, speedBonus:0,
      growthStat:'growth', growthPer:0.1, growthInterval:5, growthMax:3, color:'#4488CC' },
    { name:'Pasqualina', weapon:'cross', hpBonus:0, armorBonus:0, speedBonus:0.1,
      growthStat:'projSpeed', growthPer:0.08, growthInterval:5, growthMax:3, color:'#44CC88' }
  ];

  // ==================== ENEMY DEFINITIONS ====================
  var ENM = {
    bat:      { name:'Bat',      hp:3,  speed:80,  dmg:5,  color:'#CC2222', size:5,  col:12,  xp:1, shape:'diamond' },
    zombie:   { name:'Zombie',   hp:29, speed:32,  dmg:8,  color:'#CC2222', size:7,  col:21, xp:2, shape:'square' },
    skeleton: { name:'Skeleton', hp:75, speed:48,  dmg:10, color:'#CC2222', size:8,  col:24, xp:3, shape:'triangle' },
    ghost:    { name:'Ghost',    hp:36, speed:72,  dmg:7,  color:'#CC2222', size:7,  col:21, xp:2, shape:'circle' },
    mudman:   { name:'Mudman',   hp:140,speed:28,  dmg:12, color:'#CC2222', size:11, col:33, xp:4, shape:'hexagon' },
    mantis:   { name:'Mantis',   hp:65, speed:104, dmg:9,  color:'#CC2222', size:9,  col:27, xp:3, shape:'star' }
  };

  // ==================== STATE ====================
  var game, ctx, animId;
  var audioCtx, sfxGain, musicBuffer, musicSource, musicGain;
  var musicMuted = false, sfxMuted = false;
  var musicStartOffset = 0, musicStartedAt = 0;
  var screens = {};

  function defaultGame() {
    return {
      screen: 'title-screen', running: false, paused: false, levelingUp: false, chestOpen: false,
      lastTime: 0, elapsed: 0, player: null, difficulty: 'normal',
      enemies: [], projectiles: [], gems: [], chests: [], effects: [],
      zones: [], orbits: [],
      spawnTimer: 0, bossSpawned: [false,false,false], deathSpawned: false,
      finalBossDefeated: false, eliteCount: 0,
      enemiesKilled: 0, choices: null, chestResults: null, recoveryTimer: 0,
      mapChests: [], magnetPulse: 0, eliteTimer: 15
    };
  }
  game = defaultGame();

  // ==================== HELPERS ====================
  function wpnS(id, lv) { var s = WPN[id].s[Math.min(lv,WPN_MAX)-1]; return {dmg:s[0],cd:s[1],amt:s[2],area:s[3],pierce:s[4],spd:s[5],dur:s[6]}; }
  function evoS(evoId) { var s = EVO[evoId].s; return {dmg:s[0],cd:s[1],amt:s[2],area:s[3],pierce:s[4],spd:s[5],dur:s[6]}; }
  function dist(ax,ay,bx,by) { var dx=ax-bx,dy=ay-by; return Math.sqrt(dx*dx+dy*dy); }
  function rnd(a,b) { return a+Math.random()*(b-a); }
  function irnd(a,b) { return Math.floor(rnd(a,b+1)); }
  function pick(arr) { return arr[Math.floor(Math.random()*arr.length)]; }
  function fmtTime(s) { var m=Math.floor(s/60); s=Math.floor(s%60); return m+':'+(s<10?'0':'')+s; }
  function clamp(v,lo,hi) { return v<lo?lo:v>hi?hi:v; }
  function shuffle(a) { for(var i=a.length-1;i>0;i--){var j=irnd(0,i);var t=a[i];a[i]=a[j];a[j]=t;} return a; }
  function hasPassive(id) { var p=game.player; for(var i=0;i<p.passives.length;i++) if(p.passives[i].id===id) return true; return false; }
  function getPassiveLevel(id) { var p=game.player; for(var i=0;i<p.passives.length;i++) if(p.passives[i].id===id) return p.passives[i].level; return 0; }
  function hasWeapon(id) { var p=game.player; for(var i=0;i<p.weapons.length;i++) if(p.weapons[i].id===id) return true; return false; }
  function getWeaponSlot(id) { var p=game.player; for(var i=0;i<p.weapons.length;i++) if(p.weapons[i].id===id) return p.weapons[i]; return null; }

  // ==================== AUDIO ====================
  var musicFallback = null;
  var MUSIC_VOL = 0.3;
  var levelUpAudio = null;
  function initAudio() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    sfxGain = audioCtx.createGain(); sfxGain.gain.value = sfxMuted ? 0 : 0.25; sfxGain.connect(audioCtx.destination);
    musicGain = audioCtx.createGain(); musicGain.gain.value = musicMuted ? 0 : MUSIC_VOL; musicGain.connect(audioCtx.destination);
    fetch('morgana-rides.mp3').then(function(r){return r.arrayBuffer();}).then(function(b){return audioCtx.decodeAudioData(b);}).then(function(d){musicBuffer=d;}).catch(function(){
      musicFallback = new Audio('morgana-rides.mp3');
      musicFallback.loop = true;
      musicFallback.volume = musicMuted ? 0 : MUSIC_VOL;
    });
    levelUpAudio = new Audio('level-up.mp3');
    levelUpAudio.volume = 0.5;
  }
  function loadAudioPrefs() {
    try { musicMuted = localStorage.getItem('mrbs_music')==='0'; sfxMuted = localStorage.getItem('mrbs_sfx')==='0'; } catch(e){}
    var mb=document.getElementById('title-music'), sb=document.getElementById('title-sfx');
    if(mb) mb.textContent = musicMuted ? 'Music: OFF' : 'Music: ON';
    if(sb) sb.textContent = sfxMuted ? 'Sound: OFF' : 'Sound: ON';
  }
  function toggleMusic() {
    musicMuted = !musicMuted;
    if(musicGain) musicGain.gain.value = musicMuted ? 0 : MUSIC_VOL;
    if(musicFallback) musicFallback.volume = musicMuted ? 0 : MUSIC_VOL;
    var b=document.getElementById('title-music'); if(b) b.textContent = musicMuted?'Music: OFF':'Music: ON';
    try { localStorage.setItem('mrbs_music', musicMuted?'0':'1'); } catch(e){}
  }
  function toggleSfx() {
    sfxMuted = !sfxMuted;
    if(sfxGain) sfxGain.gain.value = sfxMuted ? 0 : 0.25;
    var b=document.getElementById('title-sfx'); if(b) b.textContent = sfxMuted?'Sound: OFF':'Sound: ON';
    try { localStorage.setItem('mrbs_sfx', sfxMuted?'0':'1'); } catch(e){}
  }
  var musicRetry=null;
  function startMusic(){
    if(musicRetry){clearInterval(musicRetry);musicRetry=null;}
    if(!audioCtx){initAudio();if(audioCtx&&audioCtx.state==='suspended')audioCtx.resume();}
    if(musicFallback){stopMusic();musicFallback.currentTime=0;musicFallback.play().catch(function(){});return;}
    if(!musicBuffer){musicRetry=setInterval(function(){if(musicBuffer||musicFallback){clearInterval(musicRetry);musicRetry=null;startMusic();}},200);return;}
    stopMusic();musicSource=audioCtx.createBufferSource();musicSource.buffer=musicBuffer;musicSource.loop=true;musicSource.connect(musicGain);musicStartOffset=0;musicStartedAt=audioCtx.currentTime;musicSource.start(0);
  }
  function pauseMusic(){
    if(musicFallback){musicFallback.pause();return;}
    if(!musicSource)return;musicStartOffset+=(audioCtx.currentTime-musicStartedAt);try{musicSource.stop();}catch(e){}musicSource=null;
  }
  function resumeMusic(){
    if(musicFallback){musicFallback.play().catch(function(){});return;}
    if(!audioCtx||!musicBuffer||musicSource)return;musicSource=audioCtx.createBufferSource();musicSource.buffer=musicBuffer;musicSource.loop=true;musicSource.connect(musicGain);musicStartedAt=audioCtx.currentTime;musicSource.start(0,musicStartOffset%musicBuffer.duration);
  }
  function stopMusic(){
    if(musicFallback){musicFallback.pause();musicFallback.currentTime=0;return;}
    if(!musicSource)return;try{musicSource.stop();}catch(e){}musicSource=null;musicStartOffset=0;
  }

  function playSound(name) {
    if(!audioCtx||audioCtx.state==='suspended') return;
    var t=audioCtx.currentTime, osc, g;
    switch(name) {
      case 'kill': osc=audioCtx.createOscillator();g=audioCtx.createGain();osc.type='square';osc.frequency.setValueAtTime(300,t);osc.frequency.exponentialRampToValueAtTime(100,t+0.06);g.gain.setValueAtTime(0.1,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.08);osc.connect(g);g.connect(sfxGain);osc.start(t);osc.stop(t+0.08);break;
      case 'gem': osc=audioCtx.createOscillator();g=audioCtx.createGain();osc.type='sine';osc.frequency.setValueAtTime(800+Math.random()*400,t);g.gain.setValueAtTime(0.06,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.06);osc.connect(g);g.connect(sfxGain);osc.start(t);osc.stop(t+0.06);break;
      case 'levelup': if(levelUpAudio){levelUpAudio.volume=sfxMuted?0:0.5;levelUpAudio.currentTime=0;levelUpAudio.play().catch(function(){});}break;
      case 'hit': osc=audioCtx.createOscillator();g=audioCtx.createGain();osc.type='sawtooth';osc.frequency.value=150;g.gain.setValueAtTime(0.12,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.12);osc.connect(g);g.connect(sfxGain);osc.start(t);osc.stop(t+0.12);break;
      case 'evolve': [262,330,392,523,659].forEach(function(f,i){var o=audioCtx.createOscillator();var gg=audioCtx.createGain();o.type='sine';o.frequency.value=f;var s=t+i*0.15;gg.gain.setValueAtTime(0,s);gg.gain.linearRampToValueAtTime(0.2,s+0.06);gg.gain.exponentialRampToValueAtTime(0.001,s+0.5);o.connect(gg);gg.connect(sfxGain);o.start(s);o.stop(s+0.5);});break;
      case 'chest': osc=audioCtx.createOscillator();g=audioCtx.createGain();osc.type='sine';osc.frequency.setValueAtTime(400,t);osc.frequency.exponentialRampToValueAtTime(1200,t+0.3);g.gain.setValueAtTime(0.15,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.4);osc.connect(g);g.connect(sfxGain);osc.start(t);osc.stop(t+0.4);break;
      case 'boss': osc=audioCtx.createOscillator();g=audioCtx.createGain();osc.type='square';osc.frequency.value=80;g.gain.setValueAtTime(0.2,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.5);osc.connect(g);g.connect(sfxGain);osc.start(t);osc.stop(t+0.5);break;
      case 'nav': osc=audioCtx.createOscillator();g=audioCtx.createGain();osc.type='sine';osc.frequency.value=800;g.gain.setValueAtTime(0.06,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.04);osc.connect(g);g.connect(sfxGain);osc.start(t);osc.stop(t+0.04);break;
      case 'select': osc=audioCtx.createOscillator();g=audioCtx.createGain();osc.type='sine';osc.frequency.setValueAtTime(500,t);osc.frequency.exponentialRampToValueAtTime(900,t+0.1);g.gain.setValueAtTime(0.12,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.12);osc.connect(g);g.connect(sfxGain);osc.start(t);osc.stop(t+0.12);break;
      case 'whip': osc=audioCtx.createOscillator();g=audioCtx.createGain();osc.type='sawtooth';osc.frequency.setValueAtTime(600,t);osc.frequency.exponentialRampToValueAtTime(100,t+0.1);g.gain.setValueAtTime(0.08,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.12);osc.connect(g);g.connect(sfxGain);osc.start(t);osc.stop(t+0.12);break;
      case 'zap': osc=audioCtx.createOscillator();g=audioCtx.createGain();osc.type='square';osc.frequency.setValueAtTime(2000,t);osc.frequency.exponentialRampToValueAtTime(200,t+0.08);g.gain.setValueAtTime(0.1,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.1);osc.connect(g);g.connect(sfxGain);osc.start(t);osc.stop(t+0.1);break;
    }
  }

  // ==================== SCREENS ====================
  function collectScreens() { document.querySelectorAll('.screen').forEach(function(s){if(s.id) screens[s.id]=s;}); }
  function navigateTo(id) {
    Object.values(screens).forEach(function(s){s.classList.add('hidden');});
    if(screens[id]){screens[id].classList.remove('hidden');game.screen=id;onScreenEnter(id);}
  }
  function onScreenEnter(id) {
    if(id==='title-screen') { stopLoop(); stopMusic(); loadAudioPrefs(); var b=document.getElementById('title-start'); if(b) b.focus(); }
    else if(id==='howto-screen') { showHowtoPage(0); }
    else if(id==='difficulty-screen') { var b=document.querySelector('#difficulty-screen .diff-btn'); if(b) b.focus(); }
    else if(id==='select-screen') { var b=document.querySelector('#select-screen .char-btn'); if(b) b.focus(); }
    else if(id==='game-screen') { startLoop(); startMusic(); }
  }

  // ==================== INPUT ====================
  function setupEvents() {
    document.addEventListener('keydown', function(e) {
      switch(game.screen) {
        case 'title-screen': initAudio(); if(audioCtx&&audioCtx.state==='suspended') audioCtx.resume(); handleTitleInput(e); break;
        case 'howto-screen': handleHowtoInput(e); break;
        case 'difficulty-screen': initAudio(); if(audioCtx&&audioCtx.state==='suspended') audioCtx.resume(); handleDifficultyInput(e); break;
        case 'select-screen': initAudio(); if(audioCtx&&audioCtx.state==='suspended') audioCtx.resume(); handleSelectInput(e); break;
        case 'game-screen':
          if(e.key==='Escape') { togglePause(); break; }
          if(game.paused) { handlePauseInput(e); break; }
          if(game.chestOpen) handleChestInput(e);
          else if(game.levelingUp) handleLevelUpInput(e);
          else handleGameInput(e);
          break;
        case 'gameover-screen': if(e.key==='Enter'){playSound('select');navigateTo('title-screen');} break;
      }
      e.preventDefault();
    });
  }

  function navBtns(selector, e) {
    var btns=document.querySelectorAll(selector), focused=document.activeElement, idx=Array.from(btns).indexOf(focused);
    switch(e.key) {
      case 'ArrowUp': case 'ArrowLeft': idx=idx<=0?btns.length-1:idx-1; btns[idx].focus(); playSound('nav'); return -1;
      case 'ArrowDown': case 'ArrowRight': idx=idx>=btns.length-1?0:idx+1; btns[idx].focus(); playSound('nav'); return -1;
      case 'Enter': return idx>=0?idx:0;
    }
    return -1;
  }

  function handleTitleInput(e) {
    var btns=document.querySelectorAll('#title-screen .title-btn'), focused=document.activeElement;
    var idx=Array.from(btns).indexOf(focused);
    switch(e.key) {
      case 'ArrowUp': case 'ArrowLeft': idx=idx<=0?btns.length-1:idx-1; btns[idx].focus(); playSound('nav'); break;
      case 'ArrowDown': case 'ArrowRight': idx=idx>=btns.length-1?0:idx+1; btns[idx].focus(); playSound('nav'); break;
      case 'Enter':
        if(focused&&focused.dataset.title==='music') toggleMusic();
        else if(focused&&focused.dataset.title==='sfx') toggleSfx();
        else if(focused&&focused.dataset.title==='howto') { playSound('select'); navigateTo('howto-screen'); }
        else { playSound('select'); navigateTo('difficulty-screen'); }
        break;
    }
  }

  var howtoPage = 0;
  var HOWTO_PAGES = 5;
  function showHowtoPage(pg) {
    howtoPage = pg;
    var pages = document.querySelectorAll('#howto-screen .howto-page');
    for(var i=0;i<pages.length;i++) pages[i].classList.toggle('hidden', i!==pg);
    var nav = document.getElementById('howto-nav');
    if(nav) nav.textContent = 'Page '+(pg+1)+'/'+HOWTO_PAGES+(pg>=HOWTO_PAGES-1?' — Press Select to close':' — Press Select to continue');
  }
  function handleHowtoInput(e) {
    if(e.key==='Enter'||e.key==='ArrowRight'||e.key==='ArrowDown') {
      if(howtoPage>=HOWTO_PAGES-1) { playSound('select'); navigateTo('title-screen'); }
      else { playSound('nav'); showHowtoPage(howtoPage+1); }
    }
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp') { playSound('nav'); showHowtoPage(Math.max(0,howtoPage-1)); }
  }

  function handleDifficultyInput(e) {
    var btns=document.querySelectorAll('#difficulty-screen .diff-btn'), focused=document.activeElement;
    var idx=Array.from(btns).indexOf(focused);
    switch(e.key) {
      case 'ArrowUp': case 'ArrowLeft': idx=idx<=0?btns.length-1:idx-1; btns[idx].focus(); playSound('nav'); break;
      case 'ArrowDown': case 'ArrowRight': idx=idx>=btns.length-1?0:idx+1; btns[idx].focus(); playSound('nav'); break;
      case 'Enter':
        if(focused&&focused.dataset.diff) { game.difficulty=focused.dataset.diff; playSound('select'); navigateTo('select-screen'); }
        break;
      case 'Escape': navigateTo('title-screen'); break;
    }
  }

  function handleSelectInput(e) {
    var btns=document.querySelectorAll('#select-screen .char-btn'), focused=document.activeElement, idx=Array.from(btns).indexOf(focused);
    switch(e.key) {
      case 'ArrowUp': case 'ArrowLeft': idx=idx<=0?btns.length-1:idx-1; btns[idx].focus(); playSound('nav'); break;
      case 'ArrowDown': case 'ArrowRight': idx=idx>=btns.length-1?0:idx+1; btns[idx].focus(); playSound('nav'); break;
      case 'Enter':
        if(focused&&focused.dataset.char!==undefined) { playSound('select'); resetGame(parseInt(focused.dataset.char)); navigateTo('game-screen'); }
        break;
      case 'Escape': navigateTo('title-screen'); break;
    }
  }

  function handleGameInput(e) {
    switch(e.key) {
      case 'ArrowUp': game.player.dir='up'; break;
      case 'ArrowDown': game.player.dir='down'; break;
      case 'ArrowLeft': game.player.dir='left'; break;
      case 'ArrowRight': game.player.dir='right'; break;
    }
  }

  function handleLevelUpInput(e) {
    var btns=document.querySelectorAll('#levelup-overlay .levelup-btn'), focused=document.activeElement, idx=Array.from(btns).indexOf(focused);
    switch(e.key) {
      case 'ArrowUp': case 'ArrowLeft': idx=idx<=0?btns.length-1:idx-1; btns[idx].focus(); playSound('nav'); break;
      case 'ArrowDown': case 'ArrowRight': idx=idx>=btns.length-1?0:idx+1; btns[idx].focus(); playSound('nav'); break;
      case 'Enter':
        if(idx>=0&&game.choices&&game.choices[idx]) { applyChoice(game.choices[idx]); closeLevelUp(); playSound('select'); }
        break;
    }
  }

  function handleChestInput(e) { if(e.key==='Enter') { closeChest(); playSound('select'); } }

  function handlePauseInput(e) {
    var btns=document.querySelectorAll('#pause-overlay .pause-btn'), focused=document.activeElement, idx=Array.from(btns).indexOf(focused);
    switch(e.key) {
      case 'ArrowUp': case 'ArrowLeft': idx=idx<=0?btns.length-1:idx-1; btns[idx].focus(); break;
      case 'ArrowDown': case 'ArrowRight': idx=idx>=btns.length-1?0:idx+1; btns[idx].focus(); break;
      case 'Enter':
        if(focused&&focused.dataset.action==='resume') togglePause();
        else if(focused&&focused.dataset.action==='quit') { togglePause(); stopLoop(); stopMusic(); navigateTo('title-screen'); }
        break;
      case 'Escape': togglePause(); break;
    }
  }

  function togglePause() {
    game.paused=!game.paused;
    var ov=document.getElementById('pause-overlay');
    ov.classList.toggle('hidden',!game.paused);
    if(game.paused) { pauseMusic(); ov.querySelector('.pause-btn').focus(); }
    else { resumeMusic(); if(game.levelingUp) { var b=document.querySelector('#levelup-overlay .levelup-btn'); if(b) b.focus(); } }
  }

  // ==================== GAME RESET ====================
  function resetGame(charIdx) {
    var diff = game.difficulty || 'normal';
    game = defaultGame();
    game.difficulty = diff;
    game.screen = 'game-screen';
    game.player = createPlayer(charIdx);
    spawnMapChests();
    document.getElementById('pause-overlay').classList.add('hidden');
    document.getElementById('levelup-overlay').classList.add('hidden');
    document.getElementById('chest-overlay').classList.add('hidden');
  }

  function spawnMapChests() {
    game.mapChests = [];
    var count = 6;
    for(var i=0;i<count;i++) {
      var angle = (Math.PI*2/count)*i + rnd(-0.3,0.3);
      var d = 600 + i * 400 + rnd(0,200);
      game.mapChests.push({ x: Math.cos(angle)*d, y: Math.sin(angle)*d });
    }
  }

  function createPlayer(ci) {
    var ch = CHARS[ci];
    return {
      x:0, y:0, dir:'right',
      hp: 100+(ch.hpBonus||0), maxHp: 100+(ch.hpBonus||0), baseMaxHp: 100+(ch.hpBonus||0),
      armor: ch.armorBonus||0, moveSpeed: 1.0+(ch.speedBonus||0),
      might:1.0, area:1.0, duration:1.0, cdMult:1.0,
      projSpeed:1.0, amount:0, growth:1.0, magnet:BASE_MAGNET,
      recovery:0, luck:1.0,
      weapons:[{id:ch.weapon, level:1, cdTimer:0, evolved:false, evoId:null}],
      passives:[],
      level:1, xp:0, xpToNext:15,
      invTimer:0, charIdx:ci
    };
  }

  function recomputeStats() {
    var p=game.player, ch=CHARS[p.charIdx];
    p.might=1.0; p.moveSpeed=1.0+(ch.speedBonus||0); p.projSpeed=1.0;
    p.area=1.0; p.duration=1.0; p.cdMult=1.0; p.amount=0;
    p.magnet=BASE_MAGNET; p.recovery=0; p.armor=ch.armorBonus||0;
    p.growth=1.0; p.luck=1.0;
    var hpPct=0;
    for(var i=0;i<p.passives.length;i++) {
      var pas=p.passives[i], def=PAS[pas.id], val=def.per*pas.level;
      switch(def.stat) {
        case 'might': p.might+=val; break;
        case 'moveSpeed': p.moveSpeed+=val; break;
        case 'projSpeed': p.projSpeed+=val; break;
        case 'area': p.area+=val; break;
        case 'duration': p.duration+=val; break;
        case 'cdMult': p.cdMult+=val; break;
        case 'amount': p.amount+=Math.floor(val); break;
        case 'magnet': p.magnet+=val; break;
        case 'recovery': p.recovery+=val; break;
        case 'armor': p.armor+=Math.floor(val); break;
        case 'maxHpPct': hpPct+=val; break;
        case 'growth': p.growth+=val; break;
        case 'luck': p.luck+=val; break;
      }
    }
    // Character growth bonuses
    if(ch.growthStat) {
      var cnt = Math.min(Math.floor(p.level/ch.growthInterval), ch.growthMax);
      p[ch.growthStat] += ch.growthPer * cnt;
    }
    var oldMax=p.maxHp;
    p.maxHp = Math.floor(p.baseMaxHp * (1+hpPct));
    if(p.maxHp > oldMax) { p.hp = Math.min(p.maxHp, p.hp + (p.maxHp - oldMax)); }
  }

  // ==================== PLAYER MOVEMENT ====================
  function movePlayer(dt) {
    var p=game.player, d=DIRS[p.dir], spd=BASE_SPEED*p.moveSpeed*dt;
    p.x += d.dx * spd;
    p.y += d.dy * spd;
  }

  // ==================== WEAPON SYSTEM ====================
  function updateWeapons(dt) {
    var p = game.player;
    for(var i=0;i<p.weapons.length;i++) {
      var w = p.weapons[i];
      w.cdTimer -= dt * 1000;
      if(w.cdTimer <= 0) {
        fireWeapon(w, p);
        var stats = w.evolved ? evoS(w.evoId) : wpnS(w.id, w.level);
        w.cdTimer = stats.cd * Math.max(0.1, p.cdMult);
      }
    }
  }

  function fireWeapon(w, p) {
    var stats = w.evolved ? evoS(w.evoId) : wpnS(w.id, w.level);
    var dmg = Math.floor(stats.dmg * p.might);
    var amt = stats.amt + p.amount;
    var area = stats.area * p.area;
    var spd = stats.spd * p.projSpeed;
    var dur = stats.dur > 0 ? stats.dur * (1 + (p.duration - 1)) : 0;
    var pierce = stats.pierce;
    var baseId = w.evolved ? EVO[w.evoId].base : w.id;
    var heal = w.evolved && EVO[w.evoId].heal ? EVO[w.evoId].heal : 0;

    switch(baseId) {
      case 'whip': fireWhip(p,dmg,amt,area,heal); break;
      case 'magicWand': fireMagicWand(p,dmg,amt,pierce,spd); break;
      case 'knife': fireKnife(p,dmg,amt,pierce,spd); break;
      case 'axe': fireAxe(p,dmg,amt,area,spd); break;
      case 'cross': fireCross(p,dmg,amt,area,pierce,spd); break;
      case 'kingBible': fireKingBible(p,dmg,amt,area,dur); break;
      case 'fireWand': fireFireWand(p,dmg,amt,pierce,spd); break;
      case 'garlic': fireGarlic(p,dmg,area,heal); break;
      case 'santaWater': fireSantaWater(p,dmg,area,dur,amt); break;
      case 'lightningRing': fireLightningRing(p,dmg,amt); break;
      case 'runetracer': fireRunetracer(p,dmg,amt,area,pierce,spd,dur); break;
    }
  }

  function fireWhip(p,dmg,amt,area,heal) {
    var d = DIRS[p.dir];
    for(var a=0;a<amt;a++) {
      var offsetY = a===0 ? 0 : (a%2===0?-20:20);
      for(var i=game.enemies.length-1;i>=0;i--) {
        var e=game.enemies[i]; if(e.dead) continue;
        var dy=Math.abs(e.y-p.y-offsetY);
        var dx=Math.abs(e.x-p.x);
        if(dy < 25 && dx < area) {
          var proxBonus = 1.0 + (1.0 - dx / area) * 0.5;
          damageEnemy(e, Math.floor(dmg * proxBonus), heal);
        }
      }
    }
    game.effects.push({type:'whip',x:p.x,y:p.y,area:area,dir:p.dir,timer:200});
    playSound('whip');
  }

  function fireMagicWand(p,dmg,amt,pierce,spd) {
    var sorted = getEnemiesByDist(p);
    var maxRange = 350;
    var inRange = [];
    for(var i=0;i<sorted.length;i++) {
      if(dist(p.x,p.y,sorted[i].x,sorted[i].y) <= maxRange) inRange.push(sorted[i]);
    }
    for(var i=0;i<Math.min(amt,inRange.length);i++) {
      var e=inRange[i];
      var dx=e.x-p.x, dy=e.y-p.y, d=Math.sqrt(dx*dx+dy*dy)||1;
      game.projectiles.push({x:p.x,y:p.y,vx:(dx/d)*spd,vy:(dy/d)*spd,dmg:dmg,pierce:pierce,owner:'magicWand',color:'#6688FF',size:4,life:0,maxLife:5000,heal:0});
    }
  }

  function fireKnife(p,dmg,amt,pierce,spd) {
    var d = DIRS[p.dir];
    for(var i=0;i<amt;i++) {
      var spread = (i-(amt-1)/2) * 0.15;
      var cos=Math.cos(spread), sin=Math.sin(spread);
      var vx = (d.dx*cos - d.dy*sin) * spd;
      var vy = (d.dx*sin + d.dy*cos) * spd;
      game.projectiles.push({x:p.x,y:p.y,vx:vx,vy:vy,dmg:dmg,pierce:pierce,owner:'knife',color:'#CCCCCC',size:3,life:0,maxLife:3000,heal:0});
    }
  }

  function fireAxe(p,dmg,amt,area,spd) {
    for(var i=0;i<amt;i++) {
      var vx = rnd(-1.0,1.0) * spd * 0.3;
      var vy = -spd * rnd(0.6,0.9);
      game.projectiles.push({x:p.x,y:p.y,vx:vx,vy:vy,dmg:dmg,pierce:99,owner:'axe',color:'#AA7744',size:area,life:0,maxLife:8000,gravity:0.03,heal:0});
    }
  }

  function fireCross(p,dmg,amt,area,pierce,spd) {
    var sorted = getEnemiesByDist(p);
    for(var i=0;i<amt;i++) {
      var target = sorted[i%Math.max(1,sorted.length)];
      var vx=spd, vy=0;
      if(target) { var dx=target.x-p.x,dy=target.y-p.y,d=Math.sqrt(dx*dx+dy*dy)||1; vx=(dx/d)*spd; vy=(dy/d)*spd; }
      else { var dd=DIRS[p.dir]; vx=dd.dx*spd; vy=dd.dy*spd; }
      game.projectiles.push({x:p.x,y:p.y,vx:vx,vy:vy,dmg:dmg,pierce:99,owner:'cross',color:'#EEEEFF',size:area,life:0,maxLife:6000,returning:false,startSpd:spd,heal:0,px:p.x,py:p.y});
    }
  }

  function fireKingBible(p,dmg,amt,area,dur) {
    for(var i=0;i<amt;i++) {
      var angle = (Math.PI*2/amt)*i;
      game.orbits.push({angle:angle, radius:area+20, dmg:dmg, timer:dur, color:'#DAA520', size:8, hitCd:{}, heal:0});
    }
  }

  function fireFireWand(p,dmg,amt,pierce,spd) {
    var living = getLivingEnemies();
    var maxRange = 350;
    var inRange = [];
    for(var i=0;i<living.length;i++) {
      if(dist(p.x,p.y,living[i].x,living[i].y) <= maxRange) inRange.push(living[i]);
    }
    shuffle(inRange);
    for(var i=0;i<Math.min(amt,inRange.length);i++) {
      var e=inRange[i];
      var dx=e.x-p.x, dy=e.y-p.y, d=Math.sqrt(dx*dx+dy*dy)||1;
      game.projectiles.push({x:p.x,y:p.y,vx:(dx/d)*spd,vy:(dy/d)*spd,dmg:dmg,pierce:pierce,owner:'fireWand',color:'#FF6600',size:7,life:0,maxLife:5000,heal:0});
    }
  }

  function fireGarlic(p,dmg,area,heal) {
    for(var i=game.enemies.length-1;i>=0;i--) {
      var e=game.enemies[i]; if(e.dead) continue;
      var d=dist(p.x,p.y,e.x,e.y);
      if(d<area) {
        damageEnemy(e,dmg,heal);
        var push = 15/Math.max(d,1);
        var dx=e.x-p.x, dy=e.y-p.y, dd=Math.sqrt(dx*dx+dy*dy)||1;
        e.x += (dx/dd)*push; e.y += (dy/dd)*push;
      }
    }
    game.effects.push({type:'garlic',x:p.x,y:p.y,area:area,timer:250});
  }

  function fireSantaWater(p,dmg,area,dur,amt) {
    for(var i=0;i<amt;i++) {
      var x = p.x + rnd(-150,150);
      var y = p.y + rnd(-150,150);
      game.zones.push({x:x,y:y,radius:area,dmg:dmg,timer:dur,tickTimer:0,color:'rgba(68,136,255,0.3)',heal:0});
    }
  }

  function fireLightningRing(p,dmg,amt) {
    var living = getLivingEnemies();
    shuffle(living);
    for(var i=0;i<Math.min(amt,living.length);i++) {
      var e=living[i];
      damageEnemy(e, dmg, 0);
      game.effects.push({type:'lightning',x:e.x,y:e.y,timer:200});
      playSound('zap');
    }
  }

  function fireRunetracer(p,dmg,amt,area,pierce,spd,dur) {
    for(var i=0;i<amt;i++) {
      var angle = Math.random()*Math.PI*2;
      game.projectiles.push({x:p.x,y:p.y,vx:Math.cos(angle)*spd,vy:Math.sin(angle)*spd,dmg:dmg,pierce:pierce,owner:'runetracer',color:'#FF44FF',size:area,life:0,maxLife:dur,bounce:true,heal:0});
    }
  }

  function getEnemiesByDist(p) {
    var living = getLivingEnemies();
    living.sort(function(a,b){return dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y);});
    return living;
  }
  function getLivingEnemies() {
    var r=[]; for(var i=0;i<game.enemies.length;i++) if(!game.enemies[i].dead) r.push(game.enemies[i]); return r;
  }

  // ==================== DAMAGE & KILL ====================
  function damageEnemy(e, dmg, heal) {
    e.hp -= dmg;
    e.hitTimer = 100;
    game.effects.push({type:'dmgNum',x:e.x+rnd(-8,8),y:e.y-e.size-4,timer:600,text:String(dmg),color:'#FFFFFF'});
    if(e.hp <= 0) killEnemy(e);
    if(heal > 0 && game.player.hp < game.player.maxHp) {
      game.player.hp = Math.min(game.player.maxHp, game.player.hp + heal);
    }
  }

  function killEnemy(e) {
    e.dead = true;
    game.enemiesKilled++;
    var gemVal = e.xp || 1;
    var gemColor = gemVal >= 10 ? '#FF4444' : gemVal >= 3 ? '#44FF44' : '#4488FF';
    game.gems.push({x:e.x, y:e.y, value:gemVal, color:gemColor});
    game.effects.push({type:'death', x:e.x, y:e.y, timer:200, color:e.color});
    if(e.isBoss) {
      game.chests.push({x:e.x, y:e.y, timer:30000});
      if(e.bossIndex === 2) game.finalBossDefeated = true;
      playSound('chest');
    } else {
      playSound('kill');
    }
  }

  // ==================== ENEMY SYSTEM ====================
  function getSpawnConfig(t) {
    var allTypes=['bat'], interval=1600, groupSize=3;
    if(t>=30)  { allTypes.push('zombie'); interval=1500; groupSize=4; }
    if(t>=90)  { allTypes.push('skeleton'); interval=1350; groupSize=5; }
    if(t>=150) { allTypes.push('mudman'); interval=1200; groupSize=6; }
    if(t>=210) { allTypes.push('mantis'); interval=1050; groupSize=7; }
    if(t>=240) { groupSize=8; interval=950; }
    if(t>=270) { groupSize=10; interval=850; }
    var types = allTypes.length <= 2 ? allTypes : allTypes.slice(allTypes.length - 2);
    var dc = DIFF_CFG[game.difficulty] || DIFF_CFG.normal;
    interval = Math.floor(interval * dc.intervalMult);
    groupSize = Math.max(1, Math.round(groupSize * dc.groupMult));
    return {types:types, interval:interval, groupSize:groupSize};
  }

  function hpMult(t) {
    var timeMult = 1.0 + (t/60) * 0.2 + Math.pow(t/200, 1.4) * 0.25;
    var levelMult = game.player ? 1.0 + (game.player.level - 1) * 0.025 : 1.0;
    var remaining = GAME_DUR - t;
    if(remaining < 60 && remaining > 0) {
      var windDown = remaining / 60;
      timeMult = 1.0 + (timeMult - 1.0) * (0.5 + 0.5 * windDown);
    }
    return timeMult * levelMult;
  }

  function spawnEnemies(dt) {
    var t = game.elapsed;
    var cfg = getSpawnConfig(t);
    var p = game.player;
    if(!game.deathSpawned) {
    game.spawnTimer -= dt * 1000;
    if(game.spawnTimer <= 0 && game.enemies.length < MAX_ENEMIES) {
      game.spawnTimer = cfg.interval;
      for(var i=0;i<cfg.groupSize;i++) {
        var type = pick(cfg.types);
        var def = ENM[type];
        var angle = Math.random()*Math.PI*2;
        var d = 350 + Math.random()*50;
        var dc = DIFF_CFG[game.difficulty] || DIFF_CFG.normal;
        var rawHp = type === 'bat' ? def.hp : Math.ceil(def.hp*hpMult(t)*dc.hpMult);
        game.enemies.push({
          x: p.x+Math.cos(angle)*d, y: p.y+Math.sin(angle)*d,
          vx:0, vy:0,
          type:type, hp:rawHp, maxHp:rawHp,
          speed:def.speed, dmg:def.dmg, color:def.color, size:def.size, col:def.col||def.size, shape:def.shape,
          xp:def.xp, dead:false, isBoss:false, isElite:false, hitTimer:0
        });
      }
    }
    // Elite spawn every 30 seconds (first at 15s)
    var eliteDc = DIFF_CFG[game.difficulty] || DIFF_CFG.normal;
    game.eliteTimer -= dt;
    if(game.eliteTimer <= 0 && game.enemies.length < MAX_ENEMIES) {
      game.eliteTimer = eliteDc.eliteInterval;
      game.eliteCount++;
      var eliteType;
      if(game.eliteCount === 1) {
        eliteType = 'bat';
      } else {
        var eliteTypes = cfg.types.filter(function(t){return t!=='bat';});
        eliteType = eliteTypes.length > 0 ? eliteTypes[eliteTypes.length - 1] : 'zombie';
      }
      var eDef = ENM[eliteType];
      var eAngle = Math.random()*Math.PI*2;
      var eHp = Math.ceil(eDef.hp * 8 * hpMult(t) * eliteDc.hpMult);
      game.enemies.push({
        x: p.x+Math.cos(eAngle)*350, y: p.y+Math.sin(eAngle)*350,
        vx:0, vy:0,
        type:eliteType, hp:eHp, maxHp:eHp,
        speed:eDef.speed*1.5, dmg:eDef.dmg, color:eDef.color, size:eDef.size, col:eDef.col||eDef.size, shape:eDef.shape,
        xp:eDef.xp*3, dead:false, isBoss:false, isElite:true, hitTimer:0
      });
      playSound('boss');
    }
    }
    // Boss spawns
    for(var b=0;b<BOSS_TIMES.length;b++) {
      if(t>=BOSS_TIMES[b]&&!game.bossSpawned[b]) {
        game.bossSpawned[b]=true;
        var bossDc = DIFF_CFG[game.difficulty] || DIFF_CFG.normal;
        var bossHp = 4500 * (b+1) * hpMult(t) * bossDc.bossHpMult;
        var angle=Math.random()*Math.PI*2;
        game.enemies.push({
          x:game.player.x+Math.cos(angle)*350, y:game.player.y+Math.sin(angle)*350,
          vx:0, vy:0,
          type:'boss', hp:bossHp, maxHp:bossHp, speed:42, dmg:20,
          color:'#FF2222', size:18, xp:25*(b+1), dead:false, isBoss:true, isElite:false, hitTimer:0, bossIndex:b
        });
        playSound('boss');
        if(b === 2) {
          game.effects.push({type:'dmgNum',x:game.player.x,y:game.player.y-40,timer:2000,text:'FINAL BOSS',color:'#FF2222'});
        }
      }
    }
    // Death at 5 min
    if(t>=GAME_DUR&&!game.deathSpawned) {
      game.deathSpawned=true;
      var deathHp = Math.ceil(4500 * 3 * hpMult(t) * 3);
      game.enemies.push({
        x:game.player.x+350, y:game.player.y,
        vx:0, vy:0,
        type:'death', hp:deathHp, maxHp:deathHp, speed:160, dmg:50,
        color:'#440044', size:20, xp:0, dead:false, isBoss:false, isElite:false, hitTimer:0, deathSlowTimer:0
      });
      playSound('boss');
    }
  }

  function updateEnemies(dt) {
    var p = game.player;
    for(var i=game.enemies.length-1;i>=0;i--) {
      var e=game.enemies[i];
      if(e.dead) { game.enemies.splice(i,1); continue; }
      if(e.hitTimer>0) e.hitTimer -= dt*1000;
      var dx=p.x-e.x, dy=p.y-e.y, d=Math.sqrt(dx*dx+dy*dy)||1;
      var desiredVx=(dx/d)*e.speed, desiredVy=(dy/d)*e.speed;
      if(e.type==='death') {
        if(e.deathSlowTimer > 0) {
          e.deathSlowTimer -= dt;
          e.x += desiredVx*dt*0.3;
          e.y += desiredVy*dt*0.3;
        } else {
          e.x += desiredVx*dt; e.y += desiredVy*dt;
        }
      } else {
        var turnRate = e.isBoss ? 0.09 : 0.04;
        e.vx += (desiredVx - e.vx) * turnRate;
        e.vy += (desiredVy - e.vy) * turnRate;
        var curSpd = Math.sqrt(e.vx*e.vx+e.vy*e.vy)||1;
        e.vx = (e.vx/curSpd)*e.speed;
        e.vy = (e.vy/curSpd)*e.speed;
        e.x += e.vx*dt; e.y += e.vy*dt;
      }
      if(d>800 && !e.isBoss && e.type!=='death') { game.enemies.splice(i,1); }
    }
    // Enemy-enemy collision (full size)
    for(var i=0;i<game.enemies.length;i++) {
      var a=game.enemies[i]; if(a.dead||a.isBoss||a.type==='death') continue;
      for(var j=i+1;j<game.enemies.length;j++) {
        var b=game.enemies[j]; if(b.dead||b.isBoss||b.type==='death') continue;
        var cdx=b.x-a.x, cdy=b.y-a.y;
        var cd=Math.sqrt(cdx*cdx+cdy*cdy)||0.1;
        var minDist=(a.col||a.size)+(b.col||b.size);
        if(cd<minDist) {
          var push=(minDist-cd)*0.5;
          var nx=cdx/cd, ny=cdy/cd;
          a.x -= nx*push; a.y -= ny*push;
          b.x += nx*push; b.y += ny*push;
        }
      }
    }
    // Boss-boss collision
    for(var i=0;i<game.enemies.length;i++) {
      var a=game.enemies[i]; if(a.dead||!a.isBoss) continue;
      for(var j=i+1;j<game.enemies.length;j++) {
        var b=game.enemies[j]; if(b.dead||!b.isBoss) continue;
        var cdx=b.x-a.x, cdy=b.y-a.y;
        var cd=Math.sqrt(cdx*cdx+cdy*cdy)||0.1;
        var minDist=a.size+b.size;
        if(cd<minDist) {
          var push=(minDist-cd)*0.5;
          var nx=cdx/cd, ny=cdy/cd;
          a.x -= nx*push; a.y -= ny*push;
          b.x += nx*push; b.y += ny*push;
        }
      }
    }
  }

  // ==================== PROJECTILE SYSTEM ====================
  function updateProjectiles(dt) {
    var p = game.player;
    for(var i=game.projectiles.length-1;i>=0;i--) {
      var pr=game.projectiles[i];
      pr.life += dt*1000;
      if(pr.life >= pr.maxLife) { game.projectiles.splice(i,1); continue; }

      // Movement by type
      if(pr.gravity) { pr.vy += pr.gravity; }
      if(pr.owner==='cross') {
        if(!pr.returning) {
          pr.vx *= 0.97; pr.vy *= 0.97;
          if(Math.abs(pr.vx)<0.3&&Math.abs(pr.vy)<0.3) pr.returning=true;
        } else {
          var dx=p.x-pr.x, dy=p.y-pr.y, d=Math.sqrt(dx*dx+dy*dy)||1;
          pr.vx=(dx/d)*pr.startSpd*1.2; pr.vy=(dy/d)*pr.startSpd*1.2;
          if(d<20) { game.projectiles.splice(i,1); continue; }
        }
      }
      if(pr.bounce) {
        var sx=pr.x-(p.x-CX/ZOOM), sy=pr.y-(p.y-CY/ZOOM);
        if(sx<5||sx>W/ZOOM-5) pr.vx=-pr.vx;
        if(sy<40||sy>H/ZOOM-30) pr.vy=-pr.vy;
      }

      pr.x += pr.vx * BASE_SPEED * dt;
      pr.y += pr.vy * BASE_SPEED * dt;

      // Hit enemies
      for(var j=game.enemies.length-1;j>=0;j--) {
        var e=game.enemies[j]; if(e.dead) continue;
        if(dist(pr.x,pr.y,e.x,e.y) < e.size+pr.size) {
          damageEnemy(e, pr.dmg, pr.heal);
          pr.pierce--;
          if(pr.pierce<=0) { game.projectiles.splice(i,1); break; }
        }
      }
    }
  }

  function updateOrbits(dt) {
    var p = game.player;
    for(var i=game.orbits.length-1;i>=0;i--) {
      var o=game.orbits[i];
      o.timer -= dt*1000;
      if(o.timer<=0) { game.orbits.splice(i,1); continue; }
      o.angle += 3.5 * dt;
      var ox = p.x + Math.cos(o.angle)*o.radius;
      var oy = p.y + Math.sin(o.angle)*o.radius;
      for(var j=0;j<game.enemies.length;j++) {
        var e=game.enemies[j]; if(e.dead) continue;
        var key=j;
        if(dist(ox,oy,e.x,e.y) < e.size+o.size) {
          if(!o.hitCd[key]||o.hitCd[key]<=0) {
            damageEnemy(e, o.dmg, o.heal);
            o.hitCd[key]=300;
          }
        }
      }
      for(var k in o.hitCd) o.hitCd[k]-=dt*1000;
      o.cx=ox; o.cy=oy;
    }
  }

  function updateZones(dt) {
    for(var i=game.zones.length-1;i>=0;i--) {
      var z=game.zones[i];
      z.timer -= dt*1000;
      if(z.timer<=0) { game.zones.splice(i,1); continue; }
      z.tickTimer -= dt*1000;
      if(z.tickTimer<=0) {
        z.tickTimer=500;
        for(var j=0;j<game.enemies.length;j++) {
          var e=game.enemies[j]; if(e.dead) continue;
          if(dist(z.x,z.y,e.x,e.y)<z.radius) damageEnemy(e, z.dmg, z.heal);
        }
      }
    }
  }

  // ==================== COLLISION: ENEMIES→PLAYER ====================
  function checkEnemyCollisions(dt) {
    var p = game.player;
    if(p.invTimer>0) { p.invTimer -= dt*1000; return; }
    for(var i=0;i<game.enemies.length;i++) {
      var e=game.enemies[i]; if(e.dead) continue;
      if(dist(p.x,p.y,e.x,e.y) < e.size+8) {
        var dmg = Math.max(1, e.dmg - p.armor);
        p.hp -= dmg;
        p.invTimer = INV_MS;
        if(e.type==='death') e.deathSlowTimer = 2.0;
        playSound('hit');
        game.effects.push({type:'playerHit',x:p.x,y:p.y,timer:300});
        game.effects.push({type:'dmgNum',x:p.x+rnd(-10,10),y:p.y-16,timer:800,text:String(dmg),color:'#FF4444'});
        if(p.hp<=0) { endGame(); return; }
        break;
      }
    }
  }

  // ==================== XP & LEVELING ====================
  function collectGems(dt) {
    var p = game.player;
    for(var i=game.gems.length-1;i>=0;i--) {
      var g=game.gems[i];
      var d=dist(p.x,p.y,g.x,g.y);
      if(g.magnetized) {
        var pull=800*dt;
        var dx=p.x-g.x, dy=p.y-g.y, dd=Math.sqrt(dx*dx+dy*dy)||1;
        g.x+=(dx/dd)*pull; g.y+=(dy/dd)*pull;
      } else if(d<p.magnet) {
        var pull=400*dt;
        var dx=p.x-g.x, dy=p.y-g.y, dd=Math.sqrt(dx*dx+dy*dy)||1;
        g.x+=(dx/dd)*pull; g.y+=(dy/dd)*pull;
      }
      if(d<18) {
        p.xp += Math.ceil(g.value * p.growth);
        game.gems.splice(i,1);
        playSound('gem');
      }
      if(!g.magnetized && d>600) game.gems.splice(i,1);
    }
  }

  function checkLevelUp() {
    var p=game.player;
    while(p.xp>=p.xpToNext) {
      p.xp -= p.xpToNext;
      p.level++;
      p.xpToNext = Math.floor((5+p.level*7) * (p.level>20?1.5:1) * (p.level>35?1.5:1));
      recomputeStats();
      showLevelUp();
      return;
    }
  }

  function showLevelUp() {
    game.levelingUp = true;
    game.choices = generateChoices();
    var ov = document.getElementById('levelup-overlay');
    ov.classList.remove('hidden');
    for(var i=0;i<3;i++) {
      var c = game.choices[i];
      document.getElementById('choice-'+i+'-name').textContent = c ? c.name : '---';
      document.getElementById('choice-'+i+'-desc').textContent = c ? c.desc : '';
    }
    var btn=ov.querySelector('.levelup-btn'); if(btn) btn.focus();
    playSound('levelup');
  }

  function closeLevelUp() {
    game.levelingUp = false;
    game.choices = null;
    document.getElementById('levelup-overlay').classList.add('hidden');
  }

  function generateChoices() {
    var p=game.player, pool=[];
    // Upgradeable weapons
    for(var i=0;i<p.weapons.length;i++) {
      var w=p.weapons[i];
      if(w.evolved) continue;
      if(w.level<WPN_MAX) {
        var cur=wpnS(w.id,w.level), nxt=wpnS(w.id,w.level+1);
        var desc='Lv.'+w.level+'→'+(w.level+1)+': '+getStatDiff(cur,nxt);
        pool.push({type:'wpn_up', id:w.id, name:WPN[w.id].name, desc:desc});
      }
    }
    // New weapons
    if(p.weapons.length<MAX_WEAPONS) {
      var owned={}; for(var i=0;i<p.weapons.length;i++) owned[p.weapons[i].id]=true;
      for(var i=0;i<WPN_KEYS.length;i++) {
        var k=WPN_KEYS[i];
        if(!owned[k]) pool.push({type:'wpn_new', id:k, name:WPN[k].name, desc:'NEW! '+WPN[k].desc});
      }
    }
    // Upgradeable passives
    for(var i=0;i<p.passives.length;i++) {
      var ps=p.passives[i];
      if(ps.level<PAS_MAX) {
        pool.push({type:'pas_up', id:ps.id, name:PAS[ps.id].name, desc:'Lv.'+ps.level+'→'+(ps.level+1)+': '+PAS[ps.id].desc});
      }
    }
    // New passives
    if(p.passives.length<MAX_PASSIVES) {
      var ownedP={}; for(var i=0;i<p.passives.length;i++) ownedP[p.passives[i].id]=true;
      for(var i=0;i<PAS_KEYS.length;i++) {
        var k=PAS_KEYS[i];
        if(!ownedP[k]) pool.push({type:'pas_new', id:k, name:PAS[k].name, desc:'NEW! '+PAS[k].desc});
      }
    }
    // One-time magnet consumable
    pool.push({type:'magnet', id:'magnet', name:'Magnet', desc:'Pull all available XP gems to you'});
    shuffle(pool);
    while(pool.length<3) pool.push(null);
    return pool.slice(0,3);
  }

  function getStatDiff(a,b) {
    var parts=[];
    if(b.dmg>a.dmg) parts.push('+'+(b.dmg-a.dmg)+' Dmg');
    if(b.cd<a.cd) parts.push('-'+(a.cd-b.cd)+'ms CD');
    if(b.amt>a.amt) parts.push('+'+(b.amt-a.amt)+' Amt');
    if(b.area>a.area) parts.push('+'+(b.area-a.area)+' Area');
    if(b.pierce>a.pierce&&b.pierce<99) parts.push('+Pierce');
    if(b.spd>a.spd) parts.push('+Speed');
    if(b.dur>a.dur) parts.push('+Duration');
    return parts.join(', ')||'Improved';
  }

  function applyChoice(c) {
    var p=game.player;
    if(!c) return;
    switch(c.type) {
      case 'wpn_new': p.weapons.push({id:c.id,level:1,cdTimer:0,evolved:false,evoId:null}); break;
      case 'wpn_up': for(var i=0;i<p.weapons.length;i++) if(p.weapons[i].id===c.id){p.weapons[i].level++;break;} break;
      case 'pas_new': p.passives.push({id:c.id,level:1}); break;
      case 'pas_up': for(var i=0;i<p.passives.length;i++) if(p.passives[i].id===c.id){p.passives[i].level++;break;} break;
      case 'magnet': for(var j=0;j<game.gems.length;j++) game.gems[j].magnetized=true; break;
    }
    recomputeStats();
  }

  // ==================== CHEST & EVOLUTION ====================
  function checkChestPickup() {
    var p=game.player;
    for(var i=game.chests.length-1;i>=0;i--) {
      var ch=game.chests[i];
      ch.timer -= 16;
      if(ch.timer<=0) { game.chests.splice(i,1); continue; }
      if(dist(p.x,p.y,ch.x,ch.y)<25) {
        game.chests.splice(i,1);
        openChest();
        break;
      }
    }
  }

  function openChest() {
    var results = [];
    // Try evolution
    var evolved = false;
    for(var ek in EVO) {
      var ev = EVO[ek];
      var slot = getWeaponSlot(ev.base);
      if(slot && slot.level>=WPN_MAX && !slot.evolved && hasPassive(ev.req)) {
        slot.evolved = true;
        slot.evoId = ek;
        results.push(WPN[ev.base].name+' evolved to '+ev.name+'!');
        evolved = true;
        playSound('evolve');
        break;
      }
    }
    if(!evolved) {
      var n = irnd(3,5);
      for(var i=0;i<n;i++) {
        var choices = generateChoices();
        if(choices[0]) { applyChoice(choices[0]); results.push(choices[0].name+' upgraded'); }
      }
    }
    game.chestOpen = true;
    game.chestResults = results;
    document.getElementById('chest-result').innerHTML = results.join('<br>');
    document.getElementById('chest-overlay').classList.remove('hidden');
    if(!evolved) playSound('chest');
  }

  function closeChest() {
    game.chestOpen = false;
    document.getElementById('chest-overlay').classList.add('hidden');
  }

  function checkMapChestPickup() {
    var p=game.player;
    for(var i=game.mapChests.length-1;i>=0;i--) {
      var ch=game.mapChests[i];
      if(dist(p.x,p.y,ch.x,ch.y)<25) {
        game.mapChests.splice(i,1);
        playSound('chest');
        showLevelUp();
        break;
      }
    }
  }

  // ==================== HP RECOVERY ====================
  function updateRecovery(dt) {
    if(game.player.recovery>0) {
      game.recoveryTimer += dt;
      if(game.recoveryTimer>=1) {
        game.recoveryTimer-=1;
        game.player.hp = Math.min(game.player.maxHp, game.player.hp + game.player.recovery);
      }
    }
  }

  // ==================== END GAME ====================
  function endGame() {
    stopLoop(); stopMusic();
    var t = game.elapsed;
    var won = game.finalBossDefeated;
    document.getElementById('result-title').textContent = won ? 'VICTORY' : 'DEFEATED';
    document.getElementById('result-title').style.color = won ? '#00FF88' : '#FF4466';
    var subtitle = '';
    if(won) subtitle = 'You slayed the Final Boss before the Reaper could claim you.';
    else if(game.deathSpawned) subtitle = 'The Reaper caught you before you could defeat the Final Boss.';
    else subtitle = 'You were overwhelmed by the hordes.';
    document.getElementById('result-subtitle').textContent = subtitle;
    document.getElementById('result-time').textContent = fmtTime(t);
    document.getElementById('result-level').textContent = game.player.level;
    document.getElementById('result-kills').textContent = game.enemiesKilled;
    playSound(won ? 'evolve' : 'hit');
    navigateTo('gameover-screen');
  }

  // ==================== EFFECTS ====================
  function updateEffects(dt) {
    for(var i=game.effects.length-1;i>=0;i--) {
      game.effects[i].timer -= dt*1000;
      if(game.effects[i].timer<=0) game.effects.splice(i,1);
    }
  }

  // ==================== RENDERING ====================
  function render() {
    if(!ctx) return;
    var p = game.player;
    var camX = p.x - CX/ZOOM, camY = p.y - CY/ZOOM;
    ctx.clearRect(0,0,W,H);
    ctx.save();
    ctx.scale(ZOOM, ZOOM);
    drawBackground(camX,camY);
    drawZonesR(camX,camY);
    drawGems(camX,camY);
    drawChests(camX,camY);
    drawEnemies(camX,camY);
    drawProjectiles(camX,camY);
    drawOrbits(camX,camY);
    drawPlayer(camX,camY);
    drawEffectsR(camX,camY);
    drawChestArrows(camX,camY);
    drawBossArrows(camX,camY);
    ctx.restore();
    drawHUD();
  }

  function drawBackground(cx,cy) {
    ctx.fillStyle='#0a120a';
    ctx.fillRect(0,0,W,H);
    var ts=64;
    var sx=Math.floor(cx/ts)*ts, sy=Math.floor(cy/ts)*ts;
    for(var x=sx-ts;x<cx+W+ts;x+=ts) {
      for(var y=sy-ts;y<cy+H+ts;y+=ts) {
        var c = ((Math.floor(x/ts)+Math.floor(y/ts))%2===0) ? '#0c150c' : '#0a120a';
        ctx.fillStyle=c;
        ctx.fillRect(x-cx,y-cy,ts,ts);
      }
    }
    // Decorative props
    var ps=300;
    var psx=Math.floor(cx/ps)*ps, psy=Math.floor(cy/ps)*ps;
    ctx.globalAlpha=0.2;
    for(var x=psx-ps;x<cx+W+ps;x+=ps) {
      for(var y=psy-ps;y<cy+H+ps;y+=ps) {
        var h=((x*73856093)^(y*19349663))&0x7fffffff;
        if(h%5===0) drawTree(x+(h%120)-cx,y+((h>>8)%120)-cy);
        else if(h%7===0) drawTombstone(x+(h%120)-cx,y+((h>>8)%120)-cy);
      }
    }
    ctx.globalAlpha=1.0;
  }

  function drawTree(x,y) {
    ctx.fillStyle='#2a1a0a';ctx.fillRect(x-2,y-10,4,10);
    ctx.fillStyle='#1a3a1a';ctx.beginPath();ctx.moveTo(x-8,y-8);ctx.lineTo(x,y-24);ctx.lineTo(x+8,y-8);ctx.closePath();ctx.fill();
  }
  function drawTombstone(x,y) {
    ctx.fillStyle='#3a3a4a';ctx.fillRect(x-5,y-10,10,10);
    ctx.beginPath();ctx.arc(x,y-10,5,Math.PI,0);ctx.fill();
  }

  function drawZonesR(cx,cy) {
    for(var i=0;i<game.zones.length;i++) {
      var z=game.zones[i];
      ctx.fillStyle='rgba(68,136,255,0.2)';
      ctx.beginPath();ctx.arc(z.x-cx,z.y-cy,z.radius,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='rgba(68,136,255,0.4)';ctx.lineWidth=1;ctx.stroke();
    }
  }

  function drawGems(cx,cy) {
    for(var i=0;i<game.gems.length;i++) {
      var g=game.gems[i], sx=g.x-cx, sy=g.y-cy;
      if(sx<-20||sx>W+20||sy<-20||sy>H+20) continue;
      ctx.fillStyle=g.color;
      ctx.save();ctx.translate(sx,sy);ctx.rotate(Math.PI/4);
      var s=g.value>=10?5:g.value>=3?4:3;
      ctx.fillRect(-s,-s,s*2,s*2);
      ctx.restore();
    }
  }

  function drawChests(cx,cy) {
    var allChests = [];
    for(var i=0;i<game.chests.length;i++) allChests.push(game.chests[i]);
    for(var i=0;i<game.mapChests.length;i++) allChests.push(game.mapChests[i]);
    for(var i=0;i<allChests.length;i++) {
      var ch=allChests[i], sx=ch.x-cx, sy=ch.y-cy;
      if(sx>=-15&&sx<=W+15&&sy>=-15&&sy<=H+15) {
        ctx.fillStyle='#DAA520';ctx.fillRect(sx-10,sy-8,20,16);
        ctx.fillStyle='#FFD700';ctx.fillRect(sx-2,sy-3,4,6);
        ctx.strokeStyle='#8B6914';ctx.lineWidth=1;ctx.strokeRect(sx-10,sy-8,20,16);
      }
    }
  }

  function drawChestArrows(cx,cy) {
    var allChests = [];
    for(var i=0;i<game.chests.length;i++) allChests.push(game.chests[i]);
    for(var i=0;i<game.mapChests.length;i++) allChests.push(game.mapChests[i]);
    var p = game.player;
    for(var i=0;i<allChests.length;i++) {
      var ch=allChests[i];
      var d=dist(p.x,p.y,ch.x,ch.y);
      var sx=ch.x-cx, sy=ch.y-cy;
      var angle=Math.atan2(ch.y-p.y,ch.x-p.x);
      var ax=clamp(sx,30,W/ZOOM-30), ay=clamp(sy,55,H/ZOOM-45);
      ctx.save();ctx.translate(ax,ay);ctx.rotate(angle);
      ctx.fillStyle='#FFD700';ctx.globalAlpha=0.6+0.3*Math.sin(performance.now()*0.005);
      ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-4,-4);ctx.lineTo(-4,4);ctx.closePath();ctx.fill();
      ctx.globalAlpha=1;ctx.restore();
    }
  }

  function drawBossArrows(cx,cy) {
    for(var i=0;i<game.enemies.length;i++) {
      var e=game.enemies[i]; if(e.dead || !e.isBoss) continue;
      var sx=e.x-cx, sy=e.y-cy;
      if(sx>30 && sx<W/ZOOM-30 && sy>50 && sy<H/ZOOM-40) continue;
      var angle=Math.atan2(e.y-game.player.y,e.x-game.player.x);
      var ax=clamp(sx,35,W/ZOOM-35), ay=clamp(sy,55,H/ZOOM-45);
      ctx.save();
      ctx.translate(ax,ay);
      ctx.rotate(angle);
      var glowPulse = 0.3 + 0.2 * Math.sin(performance.now() * 0.008);
      ctx.fillStyle = 'rgba(255,34,34,' + glowPulse + ')';
      ctx.beginPath(); ctx.arc(0,0,20,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#FF2222';
      ctx.globalAlpha = 0.8+0.2*Math.sin(performance.now()*0.005);
      ctx.beginPath();ctx.moveTo(28,0);ctx.lineTo(-16,-16);ctx.lineTo(-16,16);ctx.closePath();ctx.fill();
      ctx.strokeStyle='#FFFFFF'; ctx.lineWidth=2;
      ctx.globalAlpha = 0.6;
      ctx.stroke();
      ctx.globalAlpha=1;ctx.restore();
    }
  }

  function drawEnemyShape(sx,sy,size,shape) {
    var s=size;
    switch(shape) {
      case 'diamond':
        ctx.beginPath();ctx.moveTo(sx,sy-s);ctx.lineTo(sx+s,sy);ctx.lineTo(sx,sy+s);ctx.lineTo(sx-s,sy);ctx.closePath();ctx.fill();ctx.stroke();break;
      case 'square':
        ctx.fillRect(sx-s,sy-s,s*2,s*2);ctx.strokeRect(sx-s,sy-s,s*2,s*2);break;
      case 'triangle':
        ctx.beginPath();ctx.moveTo(sx,sy-s);ctx.lineTo(sx+s,sy+s*0.7);ctx.lineTo(sx-s,sy+s*0.7);ctx.closePath();ctx.fill();ctx.stroke();break;
      case 'circle':
        ctx.beginPath();ctx.arc(sx,sy,s,0,Math.PI*2);ctx.fill();ctx.stroke();break;
      case 'hexagon':
        ctx.beginPath();for(var i=0;i<6;i++){var a=Math.PI/3*i-Math.PI/6;ctx.lineTo(sx+Math.cos(a)*s,sy+Math.sin(a)*s);}ctx.closePath();ctx.fill();ctx.stroke();break;
      case 'star':
        ctx.beginPath();for(var i=0;i<10;i++){var a=Math.PI/5*i-Math.PI/2;var r=i%2===0?s:s*0.5;ctx.lineTo(sx+Math.cos(a)*r,sy+Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.stroke();break;
      default:
        ctx.beginPath();ctx.arc(sx,sy,s,0,Math.PI*2);ctx.fill();ctx.stroke();break;
    }
  }

  function drawEnemies(cx,cy) {
    for(var i=0;i<game.enemies.length;i++) {
      var e=game.enemies[i]; if(e.dead) continue;
      var sx=e.x-cx, sy=e.y-cy;
      if(sx<-30||sx>W+30||sy<-30||sy>H+30) continue;
      ctx.fillStyle = e.hitTimer>0 ? '#FFFFFF' : e.color;
      ctx.strokeStyle='#880000';ctx.lineWidth=1.5;
      if(e.type==='death') {
        ctx.fillStyle=e.hitTimer>0?'#FFFFFF':'#440044';ctx.strokeStyle='#880088';ctx.lineWidth=2;
        ctx.fillRect(sx-e.size,sy-e.size*1.5,e.size*2,e.size*3);
        ctx.strokeRect(sx-e.size,sy-e.size*1.5,e.size*2,e.size*3);
        ctx.fillStyle='#FF0000';
        ctx.fillRect(sx-4,sy-e.size,3,3);
        ctx.fillRect(sx+2,sy-e.size,3,3);
        var dw=36;
        ctx.fillStyle='#222';ctx.fillRect(sx-dw/2,sy-e.size*1.5-8,dw,4);
        ctx.fillStyle='#AA00AA';ctx.fillRect(sx-dw/2,sy-e.size*1.5-8,dw*(e.hp/e.maxHp),4);
      } else if(e.isBoss) {
        ctx.lineWidth=2;
        if(e.bossIndex === 0) {
          ctx.fillStyle = e.hitTimer>0 ? '#FFFFFF' : '#AA3333';
          ctx.strokeStyle='#FF4444';
          ctx.beginPath();ctx.arc(sx,sy,e.size,0,Math.PI*2);ctx.fill();ctx.stroke();
          ctx.fillStyle='#000';
          ctx.fillRect(sx-6,sy-4,4,5);ctx.fillRect(sx+2,sy-4,4,5);
          ctx.fillRect(sx-2,sy+4,4,3);
        } else if(e.bossIndex === 1) {
          ctx.fillStyle = e.hitTimer>0 ? '#FFFFFF' : '#8800AA';
          ctx.strokeStyle='#CC44FF';
          ctx.beginPath();ctx.arc(sx,sy,e.size,0,Math.PI*2);ctx.fill();ctx.stroke();
          ctx.fillStyle='#CC44FF';
          ctx.beginPath();ctx.moveTo(sx-e.size+2,sy-e.size+4);ctx.lineTo(sx-e.size-6,sy-e.size-10);ctx.lineTo(sx-e.size+8,sy-e.size+2);ctx.fill();
          ctx.beginPath();ctx.moveTo(sx+e.size-2,sy-e.size+4);ctx.lineTo(sx+e.size+6,sy-e.size-10);ctx.lineTo(sx+e.size-8,sy-e.size+2);ctx.fill();
          ctx.fillStyle='#FF00FF';
          ctx.fillRect(sx-5,sy-3,3,3);ctx.fillRect(sx+2,sy-3,3,3);
        } else {
          var pulse=0.5+Math.sin(performance.now()*0.004)*0.3;
          ctx.fillStyle='rgba(255,50,50,'+pulse.toFixed(2)+')';
          ctx.beginPath();ctx.arc(sx,sy,e.size+10,0,Math.PI*2);ctx.fill();
          ctx.fillStyle = e.hitTimer>0 ? '#FFFFFF' : '#CC0000';
          ctx.strokeStyle='#FF0000';ctx.lineWidth=3;
          ctx.beginPath();ctx.arc(sx,sy,e.size+2,0,Math.PI*2);ctx.fill();ctx.stroke();
          ctx.fillStyle='#FFD700';
          ctx.beginPath();
          ctx.moveTo(sx-12,sy-e.size);ctx.lineTo(sx-10,sy-e.size-12);ctx.lineTo(sx-5,sy-e.size-4);
          ctx.lineTo(sx,sy-e.size-14);ctx.lineTo(sx+5,sy-e.size-4);
          ctx.lineTo(sx+10,sy-e.size-12);ctx.lineTo(sx+12,sy-e.size);
          ctx.closePath();ctx.fill();
          ctx.fillStyle='#FFFF00';
          ctx.fillRect(sx-5,sy-3,4,4);ctx.fillRect(sx+1,sy-3,4,4);
        }
        ctx.fillStyle='#FFD700';ctx.fillRect(sx-e.size*0.6,sy-e.size-4,e.size*1.2,4);
      } else {
        if(e.isElite) {
          ctx.fillStyle = e.hitTimer>0 ? '#FFFFFF' : e.color;
          ctx.strokeStyle='#88CCFF';ctx.lineWidth=2.5;
          drawEnemyShape(sx,sy,e.size+3,e.shape||'circle');
        }
        ctx.fillStyle = e.hitTimer>0 ? '#FFFFFF' : e.color;
        ctx.strokeStyle='#880000';ctx.lineWidth=1.5;
        drawEnemyShape(sx,sy,e.size,e.shape||'circle');
      }
      if(e.isElite && e.hp>0 && !e.isBoss) {
        var ew=30;
        ctx.fillStyle='#222';ctx.fillRect(sx-ew/2,sy-e.size-12,ew,4);
        ctx.fillStyle='#44DDFF';ctx.fillRect(sx-ew/2,sy-e.size-12,ew*(e.hp/e.maxHp),4);
      }
      if(e.isBoss && e.hp>0) {
        var bw=30;
        var bhpY = e.bossIndex === 2 ? sy-e.size-22 : sy-e.size-10;
        ctx.fillStyle='#333';ctx.fillRect(sx-bw/2,bhpY,bw,4);
        ctx.fillStyle='#FF4444';ctx.fillRect(sx-bw/2,bhpY,bw*(e.hp/e.maxHp),4);
      }
    }
  }

  function drawProjectiles(cx,cy) {
    for(var i=0;i<game.projectiles.length;i++) {
      var pr=game.projectiles[i];
      var sx=pr.x-cx, sy=pr.y-cy;
      if(sx<-20||sx>W+20||sy<-20||sy>H+20) continue;
      ctx.fillStyle=pr.color;
      if(pr.owner==='cross') {
        ctx.save();ctx.translate(sx,sy);ctx.rotate(pr.life*0.01);
        ctx.fillRect(-pr.size,-2,pr.size*2,4);
        ctx.fillRect(-2,-pr.size,4,pr.size*2);
        ctx.restore();
      } else if(pr.owner==='axe') {
        ctx.save();ctx.translate(sx,sy);ctx.rotate(pr.life*0.015);
        ctx.beginPath();ctx.arc(0,0,pr.size,0,Math.PI*2);ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();ctx.arc(sx,sy,pr.size,0,Math.PI*2);ctx.fill();
      }
    }
  }

  function drawOrbits(cx,cy) {
    for(var i=0;i<game.orbits.length;i++) {
      var o=game.orbits[i];
      if(o.cx===undefined) continue;
      var sx=o.cx-cx, sy=o.cy-cy;
      ctx.fillStyle=o.color;
      ctx.save();ctx.translate(sx,sy);ctx.rotate(o.angle*2);
      ctx.fillRect(-o.size/2,-o.size*0.7,o.size,o.size*1.4);
      ctx.restore();
    }
  }

  function drawPlayer(cx,cy) {
    var p=game.player;
    var sx=p.x-cx, sy=p.y-cy;
    var flash = p.invTimer>0 && Math.floor(p.invTimer/50)%2===0;
    ctx.fillStyle = flash ? '#FFFFFF' : CHARS[p.charIdx].color;
    ctx.beginPath();ctx.arc(sx,sy-4,6,0,Math.PI*2);ctx.fill();
    ctx.fillRect(sx-4,sy+2,8,10);
    // Direction indicator
    var d=DIRS[p.dir];
    ctx.fillStyle='#FFFFFF';
    ctx.beginPath();ctx.arc(sx+d.dx*10,sy+d.dy*10-2,2,0,Math.PI*2);ctx.fill();
  }

  function drawEffectsR(cx,cy) {
    for(var i=0;i<game.effects.length;i++) {
      var e=game.effects[i];
      var sx=e.x-cx, sy=e.y-cy;
      ctx.save();
      switch(e.type) {
        case 'death':
          var prog=1-e.timer/200;
          ctx.globalAlpha=1-prog;
          ctx.strokeStyle=e.color||'#FFFFFF';ctx.lineWidth=1.5;
          ctx.beginPath();ctx.arc(sx,sy,4+prog*12,0,Math.PI*2);ctx.stroke();
          break;
        case 'whip':
          var prog=1-e.timer/200;
          ctx.globalAlpha=1-prog;
          ctx.strokeStyle='#FFFFFF';ctx.lineWidth=3-prog*2;
          ctx.beginPath();ctx.moveTo(sx-e.area,sy);ctx.lineTo(sx+e.area,sy);ctx.stroke();
          break;
        case 'garlic':
          var prog=1-e.timer/250;
          ctx.globalAlpha=(1-prog)*0.3;
          ctx.fillStyle='#AAFF88';
          ctx.beginPath();ctx.arc(sx,sy,e.area*(0.8+prog*0.2),0,Math.PI*2);ctx.fill();
          break;
        case 'lightning':
          var prog=1-e.timer/200;
          ctx.globalAlpha=1-prog;
          ctx.strokeStyle='#FFFF88';ctx.lineWidth=2;
          ctx.beginPath();ctx.moveTo(sx,sy-100);
          ctx.lineTo(sx+rnd(-10,10),sy-60);ctx.lineTo(sx+rnd(-5,5),sy-30);ctx.lineTo(sx,sy);
          ctx.stroke();
          break;
        case 'playerHit':
          var prog=1-e.timer/300;
          ctx.globalAlpha=(1-prog)*0.3;
          ctx.fillStyle='#FF0000';
          ctx.beginPath();ctx.arc(sx,sy,20+prog*10,0,Math.PI*2);ctx.fill();
          break;
        case 'dmgNum':
          var dur=e.color==='#FF4444'?800:600;
          var prog=1-e.timer/dur;
          ctx.globalAlpha=Math.max(0,1-prog*1.3);
          ctx.fillStyle=e.color;
          ctx.font='bold 13px sans-serif';
          ctx.textAlign='center';
          ctx.fillText(e.text,sx,sy-prog*25);
          break;
      }
      ctx.restore();
    }
  }

  function drawHUD() {
    var p=game.player;
    document.getElementById('hp-fill').style.width=Math.max(0,(p.hp/p.maxHp)*100)+'%';
    document.getElementById('hp-text').textContent=Math.max(0,Math.ceil(p.hp))+'/'+p.maxHp;
    document.getElementById('xp-fill').style.width=Math.min(100,(p.xp/p.xpToNext)*100)+'%';
    document.getElementById('hud-level').textContent='LV.'+p.level;
    if(game.elapsed >= GAME_DUR) {
      document.getElementById('hud-timer').textContent='+'+fmtTime(game.elapsed - GAME_DUR);
      document.getElementById('hud-timer').style.color='#FF4466';
    } else {
      document.getElementById('hud-timer').textContent=fmtTime(GAME_DUR - game.elapsed);
      document.getElementById('hud-timer').style.color='';
    }
    document.getElementById('hud-kills').textContent=game.enemiesKilled;
  }

  // ==================== GAME LOOP ====================
  function startLoop() { game.running=true; game.lastTime=performance.now(); animId=requestAnimationFrame(tick); }
  function stopLoop() { game.running=false; if(animId){cancelAnimationFrame(animId);animId=null;} }

  function tick(now) {
    if(!game.running) return;
    var dt = Math.min((now-game.lastTime)/1000, 0.033);
    game.lastTime = now;
    try {
      if(!game.paused && !game.levelingUp && !game.chestOpen) update(dt);
      render();
    } catch(e) { console.error('Game error:', e); }
    animId = requestAnimationFrame(tick);
  }

  function update(dt) {
    game.elapsed += dt;
    movePlayer(dt);
    updateWeapons(dt);
    spawnEnemies(dt);
    updateEnemies(dt);
    updateProjectiles(dt);
    updateOrbits(dt);
    updateZones(dt);
    checkEnemyCollisions(dt);
    collectGems(dt);
    checkChestPickup();
    checkMapChestPickup();
    checkLevelUp();
    updateRecovery(dt);
    updateEffects(dt);
  }

  // ==================== INIT ====================
  function init() {
    collectScreens();
    ctx = document.getElementById('game-canvas').getContext('2d');
    loadAudioPrefs();
    setupEvents();
    document.addEventListener('visibilitychange', function() {
      if(document.hidden && game.running && !game.paused && game.screen==='game-screen') { togglePause(); }
    });
    window.addEventListener('blur', function() {
      if(game.running && !game.paused && game.screen==='game-screen') { togglePause(); }
    });
    navigateTo('title-screen');
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
