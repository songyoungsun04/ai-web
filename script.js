(() => {
  // --- DOM ---
  const stateWaiting = document.getElementById('state-waiting');
  const stateReady   = document.getElementById('state-ready');
  const stateEarly   = document.getElementById('state-early');
  const stateResult  = document.getElementById('state-result');

  const btnStart      = document.getElementById('btn-start');
  const btnRetryEarly = document.getElementById('btn-retry-early');
  const btnRetry      = document.getElementById('btn-retry');

  const signalBox   = document.getElementById('signal-box');
  const signalText  = document.getElementById('signal-text');
  const resultTime  = document.getElementById('result-time');
  const resultRank  = document.getElementById('result-rank');
  const resultComment = document.getElementById('result-comment');
  const historyList = document.getElementById('history-list');
  const avgText     = document.getElementById('avg-text');

  // --- STATE ---
  let timeoutId = null;
  let startTime = 0;
  let history   = [];

  // --- HELPERS ---
  function showState(el) {
    [stateWaiting, stateReady, stateEarly, stateResult].forEach(s => s.classList.remove('active'));
    el.classList.add('active');
  }

  /**
   * Reaction-time percentile data based on human benchmark studies.
   * Faster times → lower percentile rank (top X%).
   * Source references:
   *   - humanbenchmark.com aggregate data
   *   - Various cognitive psychology studies on simple visual reaction time
   */
  function getRankInfo(ms) {
    if (ms < 150) return { pct: '상위 0.1%', emoji: '🏆', cls: 'tier-god',  comment: '인간의 한계를 초월한 반응속도! 프로게이머급입니다.' };
    if (ms < 180) return { pct: '상위 1%',   emoji: '⚡', cls: 'tier-god',  comment: '미친 반응속도! e-스포츠 선수 수준이에요.' };
    if (ms < 200) return { pct: '상위 5%',   emoji: '🔥', cls: 'tier-fast', comment: '매우 빠릅니다! 상위권 게이머 수준이에요.' };
    if (ms < 230) return { pct: '상위 15%',  emoji: '💨', cls: 'tier-fast', comment: '꽤 빠른 편! 평균보다 훨씬 빠릅니다.' };
    if (ms < 270) return { pct: '상위 30%',  emoji: '✅', cls: 'tier-avg',  comment: '평균 이상! 나쁘지 않은 반응속도예요.' };
    if (ms < 350) return { pct: '상위 50%',  emoji: '🙂', cls: 'tier-avg',  comment: '평균 수준의 반응속도입니다.' };
    if (ms < 450) return { pct: '상위 70%',  emoji: '🐢', cls: 'tier-slow', comment: '조금 느린 편이에요. 연습하면 나아질 수 있어요!' };
    return               { pct: '상위 85%+', emoji: '😴', cls: 'tier-turtle', comment: '많이 느립니다... 졸리신 건 아니죠?' };
  }

  function getTierClass(ms) {
    if (ms < 200) return 'tier-god';
    if (ms < 250) return 'tier-fast';
    if (ms < 350) return 'tier-avg';
    if (ms < 450) return 'tier-slow';
    return 'tier-turtle';
  }

  function renderHistory() {
    historyList.innerHTML = '';
    history.forEach((ms, i) => {
      const li = document.createElement('li');
      li.textContent = `#${i + 1}  ${ms}ms`;
      li.className = getTierClass(ms);
      historyList.appendChild(li);
    });
    if (history.length >= 2) {
      const avg = Math.round(history.reduce((a, b) => a + b, 0) / history.length);
      avgText.textContent = `평균: ${avg} ms`;
    } else {
      avgText.textContent = '';
    }
  }

  // --- GAME LOGIC ---
  function startRound() {
    showState(stateReady);
    signalBox.classList.remove('go');
    signalText.textContent = '기다리세요...';
    startTime = 0;

    // Random delay between 1.5s and 5s
    const delay = 1500 + Math.random() * 3500;
    timeoutId = setTimeout(() => {
      // GO!
      signalBox.classList.add('go');
      signalText.textContent = '지금 클릭!';
      startTime = performance.now();
    }, delay);
  }

  function handleSignalClick() {
    if (!stateReady.classList.contains('active')) return;

    if (startTime === 0) {
      // Clicked too early
      clearTimeout(timeoutId);
      showState(stateEarly);
      return;
    }

    const elapsed = Math.round(performance.now() - startTime);
    history.push(elapsed);

    const rank = getRankInfo(elapsed);

    resultTime.textContent = `${elapsed} ms`;
    resultRank.textContent = `${rank.emoji} ${rank.pct}`;
    resultRank.className = `result-rank ${rank.cls}`;
    resultComment.textContent = rank.comment;

    renderHistory();
    showState(stateResult);
  }

  // --- EVENTS ---
  btnStart.addEventListener('click', startRound);
  btnRetryEarly.addEventListener('click', startRound);
  btnRetry.addEventListener('click', startRound);
  signalBox.addEventListener('click', handleSignalClick);

  // Prevent accidental space/enter triggering wrong element
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (stateReady.classList.contains('active')) {
        handleSignalClick();
      } else if (stateWaiting.classList.contains('active')) {
        startRound();
      } else if (stateEarly.classList.contains('active') || stateResult.classList.contains('active')) {
        startRound();
      }
    }
  });
})();
