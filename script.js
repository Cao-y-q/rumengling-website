(function () {
  'use strict';

  /* ---------- 1. Banner 轮播（仅首页存在轮播时执行） ---------- */
  var slides = document.querySelectorAll('.banner-slide');
  var dotsBox = document.getElementById('bannerDots');
  var banner = document.getElementById('banner');

  if (slides.length && dotsBox && banner) {
    var current = 0;
    var timer = null;
    var INTERVAL = 2000;

    // 根据幻灯片数量生成圆点
    slides.forEach(function (_, i) {
      var dot = document.createElement('span');
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', function () {
        goTo(i);
        restart();
      });
      dotsBox.appendChild(dot);
    });

    var dots = dotsBox.querySelectorAll('span');

    function goTo(index) {
      slides[current].classList.remove('active');
      dots[current].classList.remove('active');
      current = index;
      slides[current].classList.add('active');
      dots[current].classList.add('active');
    }

    function next() {
      goTo((current + 1) % slides.length);
    }

    function start() {
      timer = setInterval(next, INTERVAL);
    }

    function restart() {
      clearInterval(timer);
      start();
    }

    // 鼠标悬停暂停轮播
    banner.addEventListener('mouseenter', function () {
      clearInterval(timer);
    });
    banner.addEventListener('mouseleave', start);

    start();
  }

  /* ---------- 2. 导航菜单高亮 ---------- */
var navItems = document.querySelectorAll('.nav-item');
navItems.forEach(function (item) {
  var link = item.querySelector('a');
  item.addEventListener('click', function (e) {
    var href = link.getAttribute('href');
    // href 是 # 或空的占位项：只切换高亮，不跳转
    if (href === '#' || href === '') {
      e.preventDefault();
      navItems.forEach(function (n) {
        n.classList.remove('active');
      });
      item.classList.add('active');
    }
    // href 是 index.html / find.html：不拦截，浏览器正常跳转
  });
});


  /* ---------- 3. 搜索框 ---------- */
  var searchInput = document.getElementById('searchInput');
  var searchBtn = document.querySelector('.search-btn');

  function doSearch() {
    var keyword = searchInput.value.trim();
    if (!keyword) {
      alert('请输入要搜索的诗词或作者');
      return;
    }
    alert('正在搜索：' + keyword);
  }

  searchBtn.addEventListener('click', doSearch);
  searchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') doSearch();
  });
})();
// 历史故事页可复用脚本 —— 放在 script.js 末尾即可

(function () {
  'use strict';

  // 卡片点击占位提示，后续可改为跳转详情页
  var historyCards = document.querySelectorAll('.history-rect-card');

  historyCards.forEach(function (card) {
    card.addEventListener('click', function (e) {
      var href = card.getAttribute('href');

      // 如果后续改成真实详情页链接，这里会自动放行
      if (href && href !== '#' && href !== '') {
        return;
      }

      e.preventDefault();

      var title = card.querySelector('h3');
      var name = title ? title.textContent : '历史故事';

      // 可替换为详情页跳转逻辑
      console.log('打开历史故事：', name);
    });
  });
})();
function render(){
  stopSpeak();
  const p = POEMS[idx];
  // …原有渲染代码不变…
}
/* ===== 语音朗读模块 ===== */
const audio = el("poemAudio");
const playBtn = el("pcPlay");
const stopBtn = el("pcStop");
const playText = el("pcPlayText");
const audioTip = el("pcAudioTip");
let speaking = false;      // 正在朗读中
let paused = false;        // 已暂停
let currentIdx = 0;        // 当前读到第几句
let items = [];           // 待朗读内容（标题+作者+诗句）

function clearHighlight(){
  document.querySelectorAll(".pc-lines p").forEach(n=>n.classList.remove("speaking"));
}

function highlightLine(i){
  const ps = document.querySelectorAll(".pc-lines p");
  ps.forEach((n,k)=>n.classList.toggle("speaking", k===i));
}

// 停止并回到初始状态
function stopSpeak(){
  if(window.speechSynthesis){ speechSynthesis.cancel(); }
  if(audio && !audio.paused){ audio.pause(); }
  speaking = false;
  paused = false;
  currentIdx = 0;
  playText.textContent = "朗读这首诗";
  playBtn.classList.remove("playing","paused");
  clearHighlight();
  audioTip.textContent = "点击朗读，聆听诗篇";
}

// 从第 fromIdx 句开始朗读
function speakFrom(fromIdx){
  if(!window.speechSynthesis){
    audioTip.textContent = "当前浏览器不支持语音朗读，可在 audio 中放入 mp3";
    return;
  }
  speechSynthesis.cancel();
  currentIdx = fromIdx;
  const voices = speechSynthesis.getVoices().filter(v=>/zh|Chinese|Mandarin/i.test(v.lang));
  const next = ()=>{
    if(!speaking) return;
    if(currentIdx >= items.length){ stopSpeak(); return; }
    const u = new SpeechSynthesisUtterance(items[currentIdx]);
    u.lang = "zh-CN"; u.rate = 0.85; u.pitch = 1;
    if(voices.length) u.voice = voices[0];
    u.onstart = ()=>{ if(currentIdx>=1) highlightLine(currentIdx-1); };
    u.onend = ()=>{ currentIdx++; next(); };
    u.onerror = ()=>{ currentIdx++; next(); };
    speechSynthesis.speak(u);
  };
  speaking = true;
  paused = false;
  playBtn.classList.add("playing");
  playBtn.classList.remove("paused");
  playText.textContent = "暂停";
  audioTip.textContent = "正在朗读《" + POEMS[idx].title + "》…";
  next();
}

// 开始 / 重新朗读（从头）
function startRead(){
  const p = POEMS[idx];
  items = [p.title + "，" + p.author, ...p.lines];
  speakFrom(0);
}

// 暂停
function pauseRead(){
  if(window.speechSynthesis){ speechSynthesis.cancel(); }
  paused = true;
  speaking = false;
  playBtn.classList.remove("playing");
  playBtn.classList.add("paused");
  playText.textContent = "重新朗读";
  audioTip.textContent = "已暂停，点击重新朗读";
}

el("pcSwitch").addEventListener("click",()=>{ idx=(idx+1)%POEMS.length; render(); });
el("pcRead").addEventListener("click",e=>{ e.preventDefault(); el("pcNote").classList.toggle("show"); });

playBtn.addEventListener("click",()=>{
  // 已填 mp3 的情况
  if(audio.src){
    if(!audio.paused){ audio.pause(); playText.textContent="播放"; return; }
    audio.play();
    speaking = true;
    playBtn.classList.add("playing");
    playText.textContent = "暂停";
    audioTip.textContent = "正在播放音频…";
    return;
  }
  if(speaking){        // 正在读 → 暂停
    pauseRead();
  } else if(paused){  // 已暂停 → 重新朗读（从头）
    startRead();
  } else {             // 初始 → 开始朗读
    startRead();
  }
});

stopBtn.addEventListener("click", stopSpeak);
audio.addEventListener("ended", stopSpeak);
render();
