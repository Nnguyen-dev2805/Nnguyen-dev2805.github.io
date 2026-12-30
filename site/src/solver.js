const goal = "123456780";
export function moves(s) {
  const z = s.indexOf("0");
  return [z - 3, z + 3, z % 3 ? z - 1 : -1, z % 3 < 2 ? z + 1 : -1]
    .filter((i) => i >= 0 && i < 9)
    .map((i) => {
      const a = s.split("");
      a[z] = a[i];
      a[i] = "0";
      return a.join("");
    });
}
export function scramble() {
  let s = goal,
    prev = "";
  for (let i = 0; i < 20; i++) {
    const legal = moves(s).filter((next) => next !== prev);
    prev = s;
    s = legal[Math.floor(Math.random() * legal.length)];
  }
  return s === goal ? "123406758" : s;
}
function heuristic(s) {
  return [...s].reduce(
    (acc, n, i) =>
      n === "0"
        ? acc
        : acc +
          Math.abs((i % 3) - ((n - 1) % 3)) +
          Math.abs(Math.floor(i / 3) - Math.floor((n - 1) / 3)),
    0,
  );
}
export function solve(start) {
  const open = [{ s: start, cost: 0, score: heuristic(start), path: [start] }],
    best = new Map([[start, 0]]);
  let visited = 0;
  while (open.length) {
    open.sort((a, b) => b.score - a.score);
    const cur = open.pop();
    if (cur.s === goal) return { path: cur.path, visited };
    if (cur.cost > best.get(cur.s)) continue;
    visited++;
    for (const s of moves(cur.s)) {
      const cost = cur.cost + 1;
      if ((best.get(s) ?? Infinity) <= cost) continue;
      best.set(s, cost);
      open.push({
        s,
        cost,
        score: cost + heuristic(s),
        path: [...cur.path, s],
      });
    }
  }
}
