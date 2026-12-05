{
  const $ = (id) => document.getElementById(id);

  /** 自動で座るときの間隔（ミリ秒） */
  const AUTO_INTERVAL = 700;
  /** 1回のボタンでくり返す回数 */
  const RUN_COUNT = 1000;

  // 座席の状態
  let n = 7;
  let state = [];
  let order = [];
  let seated = 0;
  let timer = null;

  // くり返した結果
  let trials = 0;
  let totalPoints = [];
  let expected = [];

  /**
   * 座席と状態の表示を更新する
   * @param {number} [newSeat=-1] 今座った席の番号（この席だけアニメーションする）
   */
  function renderSeats(newSeat = -1) {
    $('seats').style.setProperty('--n', n);
    $('seats').innerHTML = state.map((s, i) => {
      // 座った席には、座った順番と点数を表示する
      const label = s === 1 ? `${order[i]}人目<br>${n + 1 - order[i]}点` : '';
      // 今座った席だけアニメーションさせる
      const cls = i === newSeat ? ' new' : '';
      return `<div class="seat${cls}">
        <div class="box${s === 1 ? ' taken' : ''}">${label}</div>
        <div class="num">${i + 1}</div>
      </div>`;
    }).join('');

    $('auto').disabled = seated === n;
  }

  /**
   * 次の1人を座らせる
   */
  function stepOnce() {
    if (seated === n) {
      stopAuto();
      return;
    }
    const candidates = getNextSeats(state);
    const i = candidates[Math.floor(Math.random() * candidates.length)];
    state = sit(state, i);
    seated++;
    order[i] = seated;
    renderSeats(i);
    if (seated === n) stopAuto();
  }

  /**
   * 自動で座るのを止める
   */
  function stopAuto() {
    clearInterval(timer);
    timer = null;
    $('auto').textContent = '自動で座る';
  }

  /**
   * 自動で座るのを開始・停止する
   */
  function toggleAuto() {
    if (timer) {
      stopAuto();
      return;
    }
    $('auto').textContent = '止める';
    stepOnce();
    timer = setInterval(stepOnce, AUTO_INTERVAL);
  }

  /**
   * 棒グラフの枠を作る（席の数が変わったときだけ呼ぶ）
   */
  function buildRows() {
    $('rows').style.setProperty('--n', n);
    $('rows').innerHTML = expected.map((_, i) => `<div class="col">
        <span class="val">-</span>
        <span class="cval"></span>
        <div class="track">
          <div class="bar"></div>
          <div class="exp"></div>
        </div>
        <span class="lab">${i + 1}</span>
      </div>`).join('');
  }

  /**
   * 棒の高さと数字を更新する
   * 要素を作り直さずに高さだけ変えるので、棒がアニメーションで伸びる
   */
  function renderRows() {
    const cols = $('rows').children;
    expected.forEach((e, i) => {
      const avg = trials > 0 ? totalPoints[i] / trials : 0;
      const col = cols[i];
      // 1人目に座られたときの点数（n点）を棒の最大にする
      // 計算値の横線は、くり返したときだけ表示する
      // 位置が小数のpxになると線がにじんで太く見えるので、整数のpxに丸める
      const trackHeight = col.querySelector('.track').clientHeight;
      const line = col.querySelector('.exp');
      line.style.bottom = trials > 0 ? `${Math.round((e / n) * trackHeight) - 1}px` : '0';
      line.classList.toggle('show', trials > 0);
      col.querySelector('.bar').style.height = `${(avg / n) * 100}%`;
      col.querySelector('.val').textContent = trials > 0 ? avg.toFixed(2) : '-';
      col.querySelector('.cval').textContent = trials > 0 ? `計算 ${e.toFixed(2)}` : '';
    });
  }

  /**
   * くり返した結果だけを消す
   */
  function clearRuns() {
    trials = 0;
    totalPoints = new Array(n).fill(0);
    renderRows();
  }

  /**
   * 全員が座るまでをくり返し、席ごとの点数を合計する
   */
  function run() {
    for (let t = 0; t < RUN_COUNT; t++) {
      const result = simulateOnce(n);
      // 座った順番を点数に直して足す
      result.forEach((k, i) => {
        totalPoints[i] += n + 1 - k;
      });
    }
    trials += RUN_COUNT;
    renderRows();
  }

  /**
   * 座席だけを初期状態に戻す（くり返した結果は残す）
   */
  function resetSeats() {
    stopAuto();
    state = new Array(n).fill(0);
    order = new Array(n).fill(0);
    seated = 0;
    renderSeats();
  }

  /**
   * 席の数を変えたときに、座席とくり返した結果をすべて初期状態に戻す
   */
  function reset() {
    n = Number($('size').value);
    resetSeats();
    trials = 0;
    totalPoints = new Array(n).fill(0);
    expected = calcExpectedPoints(n);
    buildRows();
    // 高さ0の状態を一度描いてから伸ばす
    requestAnimationFrame(() => requestAnimationFrame(renderRows));
  }


  // 席の数は1〜10席から選べる
  $('size').innerHTML = Array.from({ length: 10 }, (_, k) => k + 1)
    .map((v) => `<option value="${v}"${v === 7 ? ' selected' : ''}>${v}席</option>`)
    .join('');

  $('size').addEventListener('change', reset);
  $('auto').addEventListener('click', toggleAuto);
  $('reset').addEventListener('click', resetSeats);
  $('run').addEventListener('click', run);
  $('clear').addEventListener('click', clearRuns);

  reset();
}
