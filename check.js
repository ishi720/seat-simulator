const { calcFinalStates, calcSeatUsage, calcExpectedPoints } = require('./seat.js');

// 席の数を変えたときの、席ごとの着席確率
console.log('席ごとの使われる確率');
for (let n = 3; n <= 12; n++) {
  const usage = calcSeatUsage(calcFinalStates(n), n);
  console.log(`${n}席:`, usage.map((u) => `${(u * 100).toFixed(1)}%`).join(' '));
}

// 席の数を変えたときの、席ごとの平均点
console.log('');
console.log('席ごとの平均点');
for (let n = 1; n <= 10; n++) {
  const points = calcExpectedPoints(n);
  console.log(`${n}席:`, points.map((p) => p.toFixed(2)).join(' '));
}
