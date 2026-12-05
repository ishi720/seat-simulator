/**
 * 座席の状態
 * 空席を0、座っている席を1とした配列（例：[0, 1, 0, 1, 0, 1, 0]）
 * @typedef {number[]} State
 */

/**
 * i番目の席の隣に座っている人数を返す
 * @param {State} state 座席の状態
 * @param {number} i 席の番号（0始まり）
 * @returns {number} 隣に座っている人数（0〜2）
 */
function countNeighbors(state, i) {
  const left = i > 0 && state[i - 1] === 1 ? 1 : 0;
  const right = i < state.length - 1 && state[i + 1] === 1 ? 1 : 0;
  return left + right;
}

/**
 * 隣を空けて座れる席の番号を返す
 * @param {State} state 座席の状態
 * @returns {number[]} 空いていて、両隣も空いている席の番号
 */
function getAvailableSeats(state) {
  const available = [];
  for (let i = 0; i < state.length; i++) {
    // 端の席は、外側を空いているものとして扱う
    if (state[i] === 0 && countNeighbors(state, i) === 0) {
      available.push(i);
    }
  }
  return available;
}

/**
 * 次の人が選ぶ候補の席を返す
 * 空席のうち、隣に座っている人数が一番少ない席が候補になる
 * @param {State} state 座席の状態
 * @returns {number[]} 候補の席の番号
 */
function getNextSeats(state) {
  const empty = [];
  for (let i = 0; i < state.length; i++) {
    if (state[i] === 0) empty.push(i);
  }
  if (empty.length === 0) return [];

  // 隣に座っている人数が一番少ない空席だけを候補にする
  const minNeighbors = Math.min(...empty.map((i) => countNeighbors(state, i)));
  return empty.filter((i) => countNeighbors(state, i) === minNeighbors);
}

/**
 * i番目の席に座った後の状態を返す
 * @param {State} state 座席の状態
 * @param {number} i 座る席の番号
 * @returns {State} 新しい座席の状態
 */
function sit(state, i) {
  const next = [...state];
  next[i] = 1;
  return next;
}

/**
 * 隣を空けて座れる席がなくなったときの状態と、その確率を全通り求める
 * @param {number} n 座席の数
 * @returns {Map<string, number>} 最終状態（"0101010"の形）ごとの確率
 */
function calcFinalStates(n) {
  const results = new Map();

  const search = (state, prob) => {
    const available = getAvailableSeats(state);

    // 座れる席がなければ、この状態で確定
    if (available.length === 0) {
      const key = state.join('');
      results.set(key, (results.get(key) ?? 0) + prob);
      return;
    }

    // 座れる席の中から等確率で1つ選ぶ
    for (const i of available) {
      search(sit(state, i), prob / available.length);
    }
  };

  search(new Array(n).fill(0), 1);
  return results;
}

/**
 * 席ごとに、隣を空けて座る段階で座られる確率を求める
 * @param {Map<string, number>} results 最終状態ごとの確率
 * @param {number} n 座席の数
 * @returns {number[]} 席ごとの着席確率
 */
function calcSeatUsage(results, n) {
  const usage = new Array(n).fill(0);
  for (const [key, prob] of results) {
    // i番目の席に座っている最終状態の確率を合計する
    for (let i = 0; i < n; i++) {
      if (key[i] === '1') usage[i] += prob;
    }
  }
  return usage;
}

/**
 * 全員が座るまで繰り返したときの、席ごとの平均点を求める
 * 1人目に座られた席がn点、n人目に座られた席が1点
 * @param {number} n 座席の数
 * @returns {number[]} 席ごとの平均点
 */
function calcExpectedPoints(n) {
  // 同じ状態の計算結果を使い回す
  const memo = new Map();

  const search = (state) => {
    const key = state.join('');
    if (memo.has(key)) return memo.get(key);

    const seated = state.filter((s) => s === 1).length;
    const points = new Array(n).fill(0);

    // 全員が座ったら、この先の点数はない
    if (seated < n) {
      // 次に座る人の席に入る点数
      const point = n - seated;
      const candidates = getNextSeats(state);

      for (const i of candidates) {
        const future = search(sit(state, i));
        // 候補の席は等確率で選ばれるので、平均をとる
        for (let j = 0; j < n; j++) {
          const gained = j === i ? point : 0;
          points[j] += (future[j] + gained) / candidates.length;
        }
      }
    }

    memo.set(key, points);
    return points;
  };

  return search(new Array(n).fill(0));
}

/**
 * 全員が座るまでを1回だけランダムに進め、座った順番を返す
 * @param {number} n 座席の数
 * @returns {number[]} 席ごとの座った順番（1始まり）
 */
function simulateOnce(n) {
  let state = new Array(n).fill(0);
  const order = new Array(n).fill(0);

  for (let k = 1; k <= n; k++) {
    const candidates = getNextSeats(state);
    const i = candidates[Math.floor(Math.random() * candidates.length)];
    state = sit(state, i);
    order[i] = k;
  }
  return order;
}

// Node.jsからも読み込めるようにする
if (typeof module !== 'undefined') {
  module.exports = {
    countNeighbors,
    getAvailableSeats,
    getNextSeats,
    sit,
    calcFinalStates,
    calcSeatUsage,
    calcExpectedPoints,
    simulateOnce,
  };
}
