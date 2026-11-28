import type { Deepening } from '../kit.ts';
import { lines, out, quiz, slide, spot, tokens, write } from '../kit.ts';

/** Runs an expression and prints the result (for tests). */
const call = (label: string, expr: string, expect: string) => out(label, expect, undefined, `console.log(${expr});`);
const json = (label: string, expr: string, expect: string) => call(label, `JSON.stringify(${expr})`, expect);

// ─────────────── Shared code ───────────────

const PUSH = `function push(h, x) {
  h.push(x);
  let i = h.length - 1;
  while (i > 0) {
    const p = Math.floor((i - 1) / 2);
    if (h[p] <= h[i]) break;
    [h[p], h[i]] = [h[i], h[p]];
    i = p;
  }
}
`;
const POP = `function pop(h) {
  const top = h[0];
  const last = h.pop();
  if (h.length) {
    h[0] = last;
    let i = 0;
    while (true) {
      let c = 2 * i + 1;
      if (c >= h.length) break;
      if (c + 1 < h.length && h[c + 1] < h[c]) c++;
      if (h[i] <= h[c]) break;
      [h[i], h[c]] = [h[c], h[i]];
      i = c;
    }
  }
  return top;
}
`;

const MAZE = `const MAZE = [
  "S.#....",
  ".##.##.",
  "...#...",
  "#.#..#.",
  "......E",
];
`;
const FIND = `function find(maze, ch) {
  for (let r = 0; r < maze.length; r++) {
    const c = maze[r].indexOf(ch);
    if (c !== -1) return [r, c];
  }
  return null;
}
`;
const MOVES = `function moves(maze, r, c) {
  const out = [];
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < maze.length && nc >= 0 && nc < maze[nr].length && maze[nr][nc] !== "#") out.push([nr, nc]);
  }
  return out;
}
`;
const DIST = `function dist(maze) {
  const [sr, sc] = find(maze, "S");
  const [er, ec] = find(maze, "E");
  const seen = new Set([sr + "," + sc]);
  const queue = [[sr, sc, 0]];
  for (let head = 0; head < queue.length; head++) {
    const [r, c, d] = queue[head];
    if (r === er && c === ec) return d;
    for (const [nr, nc] of moves(maze, r, c)) {
      const key = nr + "," + nc;
      if (!seen.has(key)) {
        seen.add(key);
        queue.push([nr, nc, d + 1]);
      }
    }
  }
  return -1;
}
`;
const PATH = `function path(maze) {
  const [sr, sc] = find(maze, "S");
  const end = find(maze, "E").join(",");
  const from = new Map([[sr + "," + sc, null]]);
  const queue = [[sr, sc]];
  for (let head = 0; head < queue.length; head++) {
    const [r, c] = queue[head];
    if (r + "," + c === end) break;
    for (const [nr, nc] of moves(maze, r, c)) {
      const key = nr + "," + nc;
      if (!from.has(key)) {
        from.set(key, r + "," + c);
        queue.push([nr, nc]);
      }
    }
  }
  if (!from.has(end)) return [];
  const route = [];
  for (let k = end; k !== null; k = from.get(k)) route.unshift(k);
  return route;
}
`;
const SOLVE = String.raw`function solve(maze) {
  const route = path(maze);
  if (!route.length) {
    console.log("No way out");
    return;
  }
  const grid = maze.map(row => [...row]);
  for (const key of route) {
    const [r, c] = key.split(",").map(Number);
    if (grid[r][c] === ".") grid[r][c] = "*";
  }
  console.log(grid.map(row => row.join("")).join("\n"));
  console.log("Steps: " + (route.length - 1));
}
`;
const ROUTE = '["0,0","1,0","2,0","2,1","3,1","4,1","4,2","4,3","4,4","4,5","4,6"]';

/** JavaScript Master, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const jsMasterDeep: Deepening = {
  title: 'JavaScript Mastery: Algorithms in 14 Days',
  summary: 'Maps, sets, two pointers, binary search, recursion, stacks, sorting, heaps, greedy choices, graphs, backtracking and dynamic programming, ending with a maze solver.',
  extra: {
    1: {
      slides: [slide('A Map remembers the order keys were added and can use any value as a key. set returns the map, so calls can chain.', undefined, 'const m = new Map();\nm.set("b", 2).set("a", 1);\n[...m.keys()]; // ["b", "a"]')],
      tasks: [
        quiz('Map order', 'What does this print?', 'const m = new Map([["b", 2], ["a", 1]]);\nconsole.log([...m.keys()].join(""));', ['ba', 'ab', '21', '12'], 0, 'A Map keeps keys in the order they were added.'),
        quiz('Set of letters', 'What does this print?', 'const s = new Set("banana");\nconsole.log(s.size);', ['3', '6', '1', '2'], 0, 'The different letters are b, a and n.'),
        write('Anagram', 'Finish isAnagram(a, b): true if b uses exactly the same letters as a, ignoring spaces and capitals. Count letters with a Map.', 'function isAnagram(a, b) {\n  return false;\n}\n',
          'function isAnagram(a, b) {\n  const clean = s => s.toLowerCase().replace(/ /g, "");\n  const counts = new Map();\n  for (const ch of clean(a)) counts.set(ch, (counts.get(ch) || 0) + 1);\n  for (const ch of clean(b)) {\n    if (!counts.get(ch)) return false;\n    counts.set(ch, counts.get(ch) - 1);\n  }\n  return [...counts.values()].every(v => v === 0);\n}',
          [call('listen', 'isAnagram("Listen", "Silent")', 'true'), call('different', 'isAnagram("abc", "abd")', 'false'), call('with spaces', 'isAnagram("a gentleman", "elegant man")', 'true')],
          ['Count the letters of a in a Map.', 'Take one away for each letter of b; fail if a count would go below zero.']),
      ],
    },
    2: {
      slides: [slide('When a function has several inputs, build the memo key from all of them, for example `${r},${c}`.', undefined, 'const key = r + "," + c;\nif (memo.has(key)) return memo.get(key);')],
      tasks: [
        quiz('Calls without a memo', 'fib(n) = n < 2 ? n : fib(n - 1) + fib(n - 2). How many times is fib called in total for fib(4)?', undefined, ['9', '4', '5', '16'], 0, 'fib(4) calls fib(3) and fib(2), and so on: 1 + 5 + 3 = 9 calls.'),
        quiz('Fast power', 'What does this print?', 'function pow(b, e) {\n  if (e === 0) return 1;\n  const half = pow(b, Math.floor(e / 2));\n  return e % 2 ? half * half * b : half * half;\n}\nconsole.log(pow(3, 5));', ['243', '15', '125', '81'], 0, '3 to the power 5 is 243, found by squaring halves.'),
        write('Climbing stairs', 'Finish ways(n): how many ways to climb n steps taking 1 or 2 at a time? Use a memo so ways(60) is quick.', 'function ways(n) {\n  return 0;\n}\n',
          'function ways(n, memo = new Map()) {\n  if (n <= 1) return 1;\n  if (memo.has(n)) return memo.get(n);\n  const r = ways(n - 1, memo) + ways(n - 2, memo);\n  memo.set(n, r);\n  return r;\n}',
          [call('3 steps', 'ways(3)', '3'), call('10 steps', 'ways(10)', '89'), call('60 steps', 'ways(60)', '2504730781961')], ['ways(n) = ways(n - 1) + ways(n - 2).', 'Store each answer in a Map before returning it.']),
      ],
    },
    3: {
      slides: [slide('Count how often the innermost line runs. One loop over n items is about n steps; a loop inside a loop is about n × n.', { kind: 'boxes', boxes: [['n = 1,000, one loop', '1,000 steps'], ['n = 1,000, nested loops', '1,000,000 steps']] })],
      tasks: [
        quiz('Nested', 'For an array of 1,000 items, about how many times does check run?', 'for (const a of arr)\n  for (const b of arr)\n    check(a, b);', ['1,000,000', '1,000', '2,000', '500'], 0, '1,000 × 1,000.'),
        quiz('Halving', 'About how many halvings take 1,000,000 down to 1?', undefined, ['About 20', 'About 1,000', 'About 500,000', 'About 1,000,000'], 0, '2 to the power 20 is about a million. That’s why binary search is so fast.'),
        write('Duplicates fast', 'Finish hasDup(arr) in one pass with a Set.', 'function hasDup(arr) {\n  for (let i = 0; i < arr.length; i++)\n    for (let j = 0; j < i; j++)\n      if (arr[i] === arr[j]) return false;\n  return false;\n}\n',
          'function hasDup(arr) {\n  const seen = new Set();\n  for (const x of arr) {\n    if (seen.has(x)) return true;\n    seen.add(x);\n  }\n  return false;\n}', [call('has one', 'hasDup([1, 2, 3, 2])', 'true'), call('none', 'hasDup([1, 2, 3])', 'false')], ['Remember what you have seen in a Set.', 'Seen it already? Then it’s a duplicate.']),
      ],
    },
    4: {
      slides: [slide('Insertion sort takes each item and slides it left into place, like sorting cards in your hand. It is very fast on nearly-sorted data.', {
        kind: 'list', name: '[5, 2, 4, 1]', items: ['insert 2 → [2, 5, 4, 1]', 'insert 4 → [2, 4, 5, 1]', 'insert 1 → [1, 2, 4, 5]'],
      })],
      tasks: [
        quiz('Two passes', 'After the first two passes of insertion sort on [5, 2, 4, 1], what is the array?', undefined, ['[2, 4, 5, 1]', '[2, 5, 4, 1]', '[1, 2, 4, 5]', '[5, 2, 1, 4]'], 0, '2 slides in front of 5, then 4 slides between 2 and 5.'),
        quiz('Compare function', 'What does this print?', 'console.log([3, 1, 2].sort((a, b) => a - b).join(""));', ['123', '321', '312', '132'], 0, 'a - b sorts small to big.'),
        write('Insertion sort', 'Finish insertionSort(arr): sort arr in place, smallest first, with insertion sort, and return it.', 'function insertionSort(arr) {\n  return arr;\n}\n',
          'function insertionSort(arr) {\n  for (let i = 1; i < arr.length; i++) {\n    const x = arr[i];\n    let j = i - 1;\n    while (j >= 0 && arr[j] > x) {\n      arr[j + 1] = arr[j];\n      j--;\n    }\n    arr[j + 1] = x;\n  }\n  return arr;\n}',
          [json('four', 'insertionSort([5, 2, 4, 1])', '[1,2,4,5]'), json('empty', 'insertionSort([])', '[]'), json('repeats', 'insertionSort([3, 1, 3, 2])', '[1,2,3,3]')], ['Take x = arr[i].', 'Shift bigger items one place right, then drop x into the gap.']),
      ],
    },
    5: {
      slides: [slide('A graph is often stored as an adjacency list: each node maps to an array of its neighbours. A two-way edge is added in both lists.', undefined, 'const g = { A: ["B", "C"], B: ["A"], C: ["A"] };')],
      tasks: [
        quiz('Neighbours', 'What does this print?', 'const g = { A: ["B", "C"], B: ["A"], C: ["A"] };\nconsole.log(g.A.length + g.B.length);', ['3', '2', '4', '1'], 0, 'A has 2 neighbours and B has 1.'),
        quiz('BFS order', 'Breadth-first search starts at A in the graph A: [B, C], B: [D], C: [D], D: []. In what order are the nodes visited?', undefined, ['A B C D', 'A B D C', 'A C B D', 'D C B A'], 0, 'BFS visits all of A’s neighbours (B, C) before going further (D).'),
        write('Build a graph', 'Finish build(edges): edges like [["A", "B"]] go both ways. Return an object of node → neighbours, in the order the edges were given.', 'function build(edges) {\n  return {};\n}\n',
          'function build(edges) {\n  const g = {};\n  for (const [a, b] of edges) {\n    if (!g[a]) g[a] = [];\n    if (!g[b]) g[b] = [];\n    g[a].push(b);\n    g[b].push(a);\n  }\n  return g;\n}',
          [json('two edges', 'build([["A", "B"], ["A", "C"]])', '{"A":["B","C"],"B":["A"],"C":["A"]}')], ['Create each list the first time you see the node.', 'Push both directions.']),
      ],
    },
    6: {
      slides: [slide('Bottom-up DP fills a table from the smallest problems to the biggest, so every answer it needs is already there.', { kind: 'list', name: 'ways[i] = ways[i - 1] + ways[i - 2]', items: ['ways[0] = 1', 'ways[1] = 1', 'ways[2] = 2', 'ways[3] = 3', 'ways[4] = 5'] })],
      tasks: [
        quiz('Fill the table', 'ways[i] = ways[i - 1] + ways[i - 2], with ways[0] = 1 and ways[1] = 1. What is ways[5]?', undefined, ['8', '5', '13', '10'], 0, '1, 1, 2, 3, 5, 8.'),
        quiz('Fewest coins', 'With coins 1, 3 and 4, what is the fewest number of coins that make 6?', undefined, ['2', '3', '1', '4'], 0, '3 + 3. (Grabbing the 4 first needs 4 + 1 + 1.)'),
        write('Best path', 'Finish bestPath(grid): start top-left and move only right or down to the bottom-right, collecting the numbers. Return the biggest possible total.', 'function bestPath(grid) {\n  return 0;\n}\n',
          'function bestPath(grid) {\n  const R = grid.length, C = grid[0].length;\n  const best = grid.map(row => row.map(() => 0));\n  for (let r = 0; r < R; r++) {\n    for (let c = 0; c < C; c++) {\n      const up = r > 0 ? best[r - 1][c] : -Infinity;\n      const left = c > 0 ? best[r][c - 1] : -Infinity;\n      best[r][c] = grid[r][c] + (r === 0 && c === 0 ? 0 : Math.max(up, left));\n    }\n  }\n  return best[R - 1][C - 1];\n}',
          [call('3 by 3', 'bestPath([[1, 3, 1], [1, 5, 1], [4, 2, 1]])', '12'), call('one cell', 'bestPath([[5]])', '5')], ['best[r][c] = grid[r][c] + the bigger of the cell above and the cell to the left.', 'Fill row by row.']),
      ],
    },
  },
  days: [
    // ───────────────────────── Two pointers ─────────────────────────
    {
      title: 'Two pointers and sliding windows', key: 8,
      lesson: [
        slide('Two pointers: on a sorted array, start one pointer at each end and move them towards each other. Many pair problems become a single pass.', undefined,
          'let i = 0, j = a.length - 1;\nwhile (i < j) {\n  const s = a[i] + a[j];\n  if (s === target) return [i, j];\n  if (s < target) i++;\n  else j--;\n}'),
        slide('A sliding window keeps a running total over a range. Moving the window adds the new item and subtracts the one that left.', {
          kind: 'trace', code: 'const a = [2, 1, 5, 1, 3];\nlet sum = a[0] + a[1] + a[2];\nsum += a[3] - a[0];\nsum += a[4] - a[1];',
          steps: [{ line: 2, vars: [['sum', '8']] }, { line: 3, vars: [['sum', '7']], note: 'Add 1, drop 2.' }, { line: 4, vars: [['sum', '9']], note: 'Add 3, drop 1.' }],
        }),
        slide('A window can also grow and shrink: grow on the right, and shrink from the left whenever a rule is broken.', undefined,
          '// longest stretch with no repeated letter\nfor (let right = 0; right < s.length; right++) {\n  while (seen.has(s[right])) seen.delete(s[left++]);\n  seen.add(s[right]);\n}'),
      ],
      tasks: [
        quiz('Why sorted?', 'Why must the array be sorted for the two-pointer pair search?', undefined, ['So moving i right makes the sum bigger and moving j left makes it smaller', 'So it works in place', 'So there are no duplicates', 'It doesn’t need to be'], 0,
          'Sorting is what tells you which pointer to move.', { teach: { text: 'Two pointers walk towards each other on a sorted array, so a pair search takes one pass instead of two nested loops.', code: 'if (s < target) i++;\nelse j--;' } }),
        quiz('Best pair in a row', 'What does this print?', 'const a = [4, 2, 7, 1];\nlet best = 0;\nfor (let i = 0; i + 2 <= a.length; i++) best = Math.max(best, a[i] + a[i + 1]);\nconsole.log(best);', ['9', '8', '14', '6'], 0, 'The neighbouring pairs sum to 6, 9 and 8.'),
        quiz('How many steps?', 'Two pointers on a sorted array of n items: about how many steps at most?', undefined, ['n', 'n × n', 'log n', '1'], 0, 'Each step moves one pointer, and they meet after at most n moves.'),
        quiz('Palindrome', 'What does this print?', 'const s = "racecar";\nlet i = 0, j = s.length - 1, ok = true;\nwhile (i < j) if (s[i++] !== s[j--]) ok = false;\nconsole.log(ok);', ['true', 'false', '7', 'An error'], 0, 'The letters match from both ends inwards.'),
        spot('Stuck pointers', 'When no pair adds up to t, this loop never ends. Tap the line.', 'let i = 0, j = a.length - 1;\nwhile (i < j) {\n  const s = a[i] + a[j];\n  if (s === t) break;\n  if (s < t) i++;\n}', 5,
          'When the sum is too big, neither pointer moves. Add else j--;'),
        lines('Biggest window', 'Find the biggest total of k items in a row, in one pass.', ['let sum = 0, best = -Infinity;', 'for (let i = 0; i < a.length; i++) {', '  sum += a[i];', '  if (i >= k) sum -= a[i - k];', '  if (i >= k - 1) best = Math.max(best, sum);', '}'], ['  sum = a[i] + a[i - 1];'],
          'Add the new item, drop the one that left, and only compare once the window is full.'),
        write('Pair sum', 'Finish pairSum(a, target): a is sorted. Return the positions [i, j] of two numbers that add up to target, or null. Use two pointers.', 'function pairSum(a, target) {\n  return null;\n}\n',
          'function pairSum(a, target) {\n  let i = 0, j = a.length - 1;\n  while (i < j) {\n    const s = a[i] + a[j];\n    if (s === target) return [i, j];\n    if (s < target) i++;\n    else j--;\n  }\n  return null;\n}',
          [json('found', 'pairSum([1, 3, 4, 6, 9], 10)', '[0,4]'), json('found inside', 'pairSum([1, 3, 4, 6, 9], 7)', '[0,3]'), json('none', 'pairSum([1, 2, 3], 10)', 'null')], ['Start at both ends.', 'Too small: i++. Too big: j--.']),
        write('Best window', 'Finish maxWindow(a, k): the biggest sum of k items in a row.', 'function maxWindow(a, k) {\n  return 0;\n}\n',
          'function maxWindow(a, k) {\n  let sum = 0, best = -Infinity;\n  for (let i = 0; i < a.length; i++) {\n    sum += a[i];\n    if (i >= k) sum -= a[i - k];\n    if (i >= k - 1) best = Math.max(best, sum);\n  }\n  return best;\n}',
          [call('k = 3', 'maxWindow([2, 1, 5, 1, 3, 2], 3)', '9'), call('one item', 'maxWindow([5], 1)', '5'), call('negatives', 'maxWindow([-1, -2, -3], 2)', '-3')], ['Keep a running sum.', 'Subtract a[i - k] once the window is longer than k.']),
        write('No repeats', 'Finish longestUnique(s): the length of the longest stretch of s with no repeated letter.', 'function longestUnique(s) {\n  return 0;\n}\n',
          'function longestUnique(s) {\n  const seen = new Set();\n  let left = 0, best = 0;\n  for (let right = 0; right < s.length; right++) {\n    while (seen.has(s[right])) seen.delete(s[left++]);\n    seen.add(s[right]);\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}',
          [call('abcabcbb', 'longestUnique("abcabcbb")', '3'), call('bbbb', 'longestUnique("bbbb")', '1'), call('pwwkew', 'longestUnique("pwwkew")', '3'), call('empty', 'longestUnique("")', '0')],
          ['Grow the window on the right.', 'While the new letter is already inside, shrink from the left.']),
        write('Shortest window', 'Finish minLen(a, target): the length of the shortest run of positive numbers whose sum is at least target, or 0 if there isn’t one.', 'function minLen(a, target) {\n  return 0;\n}\n',
          'function minLen(a, target) {\n  let left = 0, sum = 0, best = Infinity;\n  for (let right = 0; right < a.length; right++) {\n    sum += a[right];\n    while (sum >= target) {\n      best = Math.min(best, right - left + 1);\n      sum -= a[left++];\n    }\n  }\n  return best === Infinity ? 0 : best;\n}',
          [call('two', 'minLen([2, 3, 1, 2, 4, 3], 7)', '2'), call('none', 'minLen([1, 1, 1], 5)', '0'), call('one', 'minLen([1, 4, 4], 4)', '1')],
          ['Grow on the right until the sum is big enough.', 'Then shrink from the left as long as it stays big enough, noting the length.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Binary search ─────────────────────────
    {
      title: 'Binary search', key: 9,
      lesson: [
        slide('Binary search finds an item in a SORTED array by checking the middle and throwing away the half that can’t hold it. A million items need about 20 steps.', undefined,
          'let lo = 0, hi = a.length - 1;\nwhile (lo <= hi) {\n  const mid = Math.floor((lo + hi) / 2);\n  if (a[mid] === x) return mid;\n  if (a[mid] < x) lo = mid + 1;\n  else hi = mid - 1;\n}\nreturn -1;'),
        slide('The bounds are where the bugs hide. Decide what lo and hi mean, and keep that true every round.', { kind: 'boxes', boxes: [['left of lo', 'too small'], ['right of hi', 'too big'], ['lo > hi', 'not there']] }),
        slide('Binary search on the answer: if "can it be done with x?" is false and then true as x grows, binary search finds the smallest x that works.', undefined,
          'let lo = 1, hi = biggest;\nwhile (lo < hi) {\n  const mid = Math.floor((lo + hi) / 2);\n  if (canDo(mid)) hi = mid;\n  else lo = mid + 1;\n}\n// lo is the smallest x that works'),
      ],
      tasks: [
        quiz('Steps', 'About how many steps does binary search need for 1,000 sorted items?', undefined, ['10', '500', '1,000', '100'], 0, 'Halving 1,000 about 10 times reaches 1.',
          { teach: { text: 'Binary search halves the search range every step, so it needs about log₂(n) steps.', code: 'const mid = Math.floor((lo + hi) / 2);' } }),
        quiz('The first middle', 'What does this print?', 'const a = [1, 3, 5, 7, 9, 11];\nconsole.log(a[Math.floor((0 + a.length - 1) / 2)]);', ['5', '7', '3', '9'], 0, '(0 + 5) / 2 rounds down to 2, and a[2] is 5.'),
        quiz('Unsorted', 'Why can’t binary search work on [5, 1, 9, 3]?', undefined, ['The middle doesn’t tell you which half the item is in', 'It is too short', 'It has odd numbers', 'It can, it just takes longer'], 0, 'Without order, looking at one item says nothing about the others.'),
        quiz('Searching the answer', 'For binary search on the answer, canDo(x) must be…', undefined, ['false, false, …, then true, true as x grows', 'random', 'always true', 'true only once'], 0, 'Then there is one point where it switches, and binary search finds it.'),
        spot('Stuck forever', 'This search loops forever on some inputs. Tap the line.', 'let lo = 0, hi = a.length - 1;\nwhile (lo <= hi) {\n  const mid = Math.floor((lo + hi) / 2);\n  if (a[mid] === x) return mid;\n  if (a[mid] < x) lo = mid;\n  else hi = mid - 1;\n}', 5,
          'lo = mid can leave lo the same forever. It must be lo = mid + 1.'),
        tokens('The middle', 'Work out the middle position.', ['const mid', '=', 'Math.floor(', '(lo + hi) / 2', ')'], ['Math.round(', 'lo + hi / 2'], 'The brackets matter: (lo + hi) / 2.'),
        write('Binary search', 'Finish find(a, x): the position of x in the sorted array a, or -1.', 'function find(a, x) {\n  return a.indexOf(x) > 100 ? 0 : -1;\n}\n',
          'function find(a, x) {\n  let lo = 0, hi = a.length - 1;\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (a[mid] === x) return mid;\n    if (a[mid] < x) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}',
          [call('7', 'find([1, 3, 5, 7, 9], 7)', '3'), call('missing', 'find([1, 3, 5], 4)', '-1'), call('empty', 'find([], 1)', '-1'), call('one item', 'find([2], 2)', '0')], ['lo and hi start at the two ends.', 'Move lo = mid + 1 or hi = mid - 1.']),
        write('First at least', 'Finish lowerBound(a, x): the first position whose value is at least x, or a.length if there is none.', 'function lowerBound(a, x) {\n  return 0;\n}\n',
          'function lowerBound(a, x) {\n  let lo = 0, hi = a.length;\n  while (lo < hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (a[mid] < x) lo = mid + 1;\n    else hi = mid;\n  }\n  return lo;\n}',
          [call('first 2', 'lowerBound([1, 2, 2, 2, 5], 2)', '1'), call('between', 'lowerBound([1, 3, 5], 4)', '2'), call('past the end', 'lowerBound([1, 3, 5], 9)', '3'), call('before all', 'lowerBound([1, 3], 0)', '0')],
          ['hi starts at a.length.', 'a[mid] < x: lo = mid + 1. Otherwise hi = mid.']),
        write('Square root', 'Finish isqrt(n): the biggest whole number r with r * r <= n, using binary search (no Math.sqrt).', 'function isqrt(n) {\n  return 0;\n}\n',
          'function isqrt(n) {\n  let lo = 0, hi = n;\n  while (lo < hi) {\n    const mid = Math.ceil((lo + hi) / 2);\n    if (mid * mid <= n) lo = mid;\n    else hi = mid - 1;\n  }\n  return lo;\n}',
          [call('16', 'isqrt(16)', '4'), call('15', 'isqrt(15)', '3'), call('0', 'isqrt(0)', '0'), call('a million', 'isqrt(1000000)', '1000')], ['Search between 0 and n.', 'Round mid UP so lo = mid always makes progress.']),
        write('Eating speed', 'Finish minSpeed(piles, hours): a koala eats from one pile per hour, at most k bananas (less if the pile is smaller). Find the smallest k that finishes every pile within hours.', 'function minSpeed(piles, hours) {\n  return Math.max(...piles);\n}\n',
          'function minSpeed(piles, hours) {\n  const need = k => piles.reduce((h, p) => h + Math.ceil(p / k), 0);\n  let lo = 1, hi = Math.max(...piles);\n  while (lo < hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (need(mid) <= hours) hi = mid;\n    else lo = mid + 1;\n  }\n  return lo;\n}',
          [call('8 hours', 'minSpeed([3, 6, 7, 11], 8)', '4'), call('5 hours', 'minSpeed([30, 11, 23, 4, 20], 5)', '30'), call('6 hours', 'minSpeed([30, 11, 23, 4, 20], 6)', '23')],
          ['Hours needed at speed k: add up Math.ceil(p / k).', 'Binary search k between 1 and the biggest pile.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Stacks and queues ─────────────────────────
    {
      title: 'Stacks and queues', key: 10,
      lesson: [
        slide('A stack is last in, first out, like a pile of plates. Arrays do it with push and pop.', { kind: 'list', name: 'a stack', items: ['push(1) → [1]', 'push(2) → [1, 2]', 'pop() → 2, leaving [1]'] }),
        slide('Stacks match things up: every opening bracket waits on the stack for its partner, and a closing bracket must match the top.', {
          kind: 'list', name: 'checking "([])"', items: ['( → push', '[ → push', '] matches [ → pop', ') matches ( → pop', 'stack empty: balanced'],
        }),
        slide('A queue is first in, first out, like a line at a shop. shift() works but is slow on big arrays; a head index is faster.', undefined, 'const q = [];\nlet head = 0;\nq.push("Ada");\nq.push("Max");\nconst next = q[head++]; // "Ada"'),
        slide('A stack that keeps its items in order answers "what is the next bigger number?" for every item in one pass.', undefined,
          'for (let i = 0; i < a.length; i++) {\n  while (stack.length && a[stack[stack.length - 1]] < a[i]) result[stack.pop()] = a[i];\n  stack.push(i);\n}'),
      ],
      tasks: [
        quiz('Last in, first out', 'What does this print?', 'const s = [];\ns.push(1);\ns.push(2);\ns.push(3);\ns.pop();\nconsole.log(s.pop());', ['2', '3', '1', 'undefined'], 0, 'The first pop takes 3, the second takes 2.',
          { teach: { text: 'Stack: push and pop at the same end. Queue: add at one end, take from the other.', code: 'stack.push(x); stack.pop();\nqueue.push(x); queue.shift();' } }),
        quiz('First in, first out', 'What does this print?', 'const q = ["a", "b"];\nq.push("c");\nq.shift();\nconsole.log(q.join(""));', ['bc', 'ab', 'ac', 'abc'], 0, 'shift removes "a" from the front.'),
        quiz('Balanced?', 'Which of these is balanced?', undefined, ['"([)]"', '"(()"', '"{[]}"', '")("'], 2, 'Every bracket in "{[]}" closes in the right order.'),
        quiz('Undo', 'Why is an undo history a stack?', undefined, ['The last change made is the first one undone', 'It is the fastest structure', 'Undo needs sorting', 'Queues can’t hold objects'], 0, 'Undo always takes back the most recent thing.'),
        spot('Any partner will do', 'This says "(]" is balanced. Tap the line.', 'function ok(s) {\n  const st = [];\n  for (const ch of s) {\n    if ("([{".includes(ch)) st.push(ch);\n    else st.pop();\n  }\n  return st.length === 0;\n}', 5,
          'It pops without checking that the closing bracket matches the opening one.'),
        lines('Reverse with a stack', 'Reverse a word using a stack.', ['const st = [...word];', 'let reversed = "";', 'while (st.length) reversed += st.pop();'], ['while (st.length) reversed += st.shift();'], 'pop takes from the end, so the letters come out backwards.'),
        write('Balanced brackets', 'Finish balanced(s): true if every (, [ and { is closed by the right partner in the right order. Ignore every other character.', 'function balanced(s) {\n  return true;\n}\n',
          'function balanced(s) {\n  const pairs = { ")": "(", "]": "[", "}": "{" };\n  const st = [];\n  for (const ch of s) {\n    if ("([{".includes(ch)) st.push(ch);\n    else if (ch in pairs && st.pop() !== pairs[ch]) return false;\n  }\n  return st.length === 0;\n}',
          [call('good', 'balanced("([]{})")', 'true'), call('crossed', 'balanced("([)]")', 'false'), call('unclosed', 'balanced("((")', 'false'), call('with letters', 'balanced("a(b)c")', 'true'), call('closing first', 'balanced(")")', 'false')],
          ['Push openers.', 'For a closer, pop and check it is the matching opener.', 'At the end the stack must be empty.']),
        write('Undo typing', 'Finish edit(commands): commands look like "type:abc" or "undo". Return the final text; undo takes back the last typing.', 'function edit(commands) {\n  return "";\n}\n',
          'function edit(commands) {\n  const history = [];\n  let text = "";\n  for (const cmd of commands) {\n    if (cmd === "undo") {\n      if (history.length) text = history.pop();\n    } else {\n      history.push(text);\n      text += cmd.slice(5);\n    }\n  }\n  return text;\n}',
          [call('type, undo, type', 'edit(["type:ab", "type:cd", "undo", "type:x"])', 'abx'), call('nothing to undo', 'edit(["undo", "type:hi"])', 'hi')], ['Before typing, push the old text.', 'undo pops it back.']),
        write('Next bigger', 'Finish nextBigger(a): for every number, the next number to its right that is bigger, or -1. Use a stack.', 'function nextBigger(a) {\n  return a.map(() => -1);\n}\n',
          'function nextBigger(a) {\n  const result = a.map(() => -1);\n  const stack = [];\n  for (let i = 0; i < a.length; i++) {\n    while (stack.length && a[stack[stack.length - 1]] < a[i]) result[stack.pop()] = a[i];\n    stack.push(i);\n  }\n  return result;\n}',
          [json('five', 'nextBigger([2, 1, 3, 2, 5])', '[3,3,5,5,-1]'), json('going down', 'nextBigger([5, 4])', '[-1,-1]')], ['The stack holds positions still waiting for a bigger number.', 'Each new number answers everyone smaller on the stack.']),
        write('Queue from two stacks', 'Finish class Queue using only two arrays used as stacks (push and pop only): enqueue(x), dequeue() (undefined when empty) and a size getter.', 'class Queue {\n}\n',
          'class Queue {\n  constructor() {\n    this.inbox = [];\n    this.outbox = [];\n  }\n  enqueue(x) {\n    this.inbox.push(x);\n  }\n  dequeue() {\n    if (!this.outbox.length) {\n      while (this.inbox.length) this.outbox.push(this.inbox.pop());\n    }\n    return this.outbox.pop();\n  }\n  get size() {\n    return this.inbox.length + this.outbox.length;\n  }\n}',
          [out('mixed', '1\n2\n3\n0', undefined, 'const q = new Queue();\nq.enqueue(1);\nq.enqueue(2);\nconsole.log(q.dequeue());\nq.enqueue(3);\nconsole.log(q.dequeue());\nconsole.log(q.dequeue());\nconsole.log(q.size);')],
          ['New items go on the inbox.', 'When the outbox is empty, pour the whole inbox into it: that reverses the order.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Heaps ─────────────────────────
    {
      title: 'Heaps and priority queues', key: 11,
      lesson: [
        slide('A priority queue always hands out the most urgent item first: the smallest number, the earliest time, the cheapest route.', undefined, 'push(h, 5); push(h, 1); push(h, 3);\npop(h); // 1\npop(h); // 3'),
        slide('A binary heap keeps it in an array. The children of position i are at 2i + 1 and 2i + 2, and every parent is smaller than its children, so the smallest is always at 0.', {
          kind: 'boxes', boxes: [['parent of i', 'Math.floor((i - 1) / 2)'], ['children of i', '2i + 1 and 2i + 2'], ['smallest', 'always at [0]']],
        }),
        slide('push adds at the end and swaps upwards while smaller than its parent. pop takes [0], moves the last item to the top and swaps it down with its smaller child.', undefined, PUSH),
        slide('Both take about log n swaps, so even a heap of a million items needs only about 20 per push or pop.'),
      ],
      tasks: [
        quiz('The top', 'In a min-heap, where is the smallest item?', undefined, ['At position 0', 'At the end', 'In the middle', 'Anywhere'], 0, 'Every parent is smaller than its children, so the root is the smallest.',
          { teach: { text: 'A min-heap is an array where h[i] <= h[2i + 1] and h[i] <= h[2i + 2].', code: 'const smallest = h[0];' } }),
        quiz('Children', 'In a heap array, which positions are the children of position 2?', undefined, ['5 and 6', '3 and 4', '4 and 5', '1 and 3'], 0, '2 × 2 + 1 = 5 and 2 × 2 + 2 = 6.'),
        quiz('Parent', 'What does this print?', 'const i = 9;\nconsole.log(Math.floor((i - 1) / 2));', ['4', '5', '3', '8'], 0, '(9 - 1) / 2 is 4.'),
        quiz('Valid heap?', 'Which array is a valid min-heap?', undefined, ['[1, 3, 2, 7, 4]', '[3, 1, 2]', '[1, 5, 2, 4, 6]', '[2, 1]'], 0, 'In [1, 5, 2, 4, 6] the 5 has a smaller child, 4.'),
        quiz('Cost', 'About how many swaps can one push need in a heap of 1,000,000 items?', undefined, ['About 20', 'About 1,000', 'About 500,000', 'Always 1'], 0, 'It only climbs one level per swap, and there are about 20 levels.'),
        spot('Wrong child', 'pop sometimes leaves a bigger number on top. Tap the line.', 'let c = 2 * i + 1;\nif (c + 1 < h.length && h[c + 1] > h[c]) c++;\nif (h[c] < h[i]) swap(i, c);', 2,
          'It picks the BIGGER child. Sifting down must swap with the smaller one: h[c + 1] < h[c].'),
        write('Push', 'Finish push(h, x) for a min-heap stored in the array h: add x, then swap it up while it is smaller than its parent.', 'function push(h, x) {\n  h.push(x);\n}\n', PUSH,
          [out('four pushes', '[1,2,4,5]', undefined, 'const h = [];\nfor (const x of [5, 4, 2, 1]) push(h, x);\nconsole.log(h);')], ['Start at i = h.length - 1.', 'Parent: Math.floor((i - 1) / 2). Swap while the parent is bigger.']),
        write('Pop', 'Finish pop(h): remove and return the smallest item, then move the last item to the top and swap it down with its smaller child until the heap is valid again.', PUSH + '\nfunction pop(h) {\n  return h.shift();\n}\n', PUSH + '\n' + POP,
          [out('everything in order', '1 2 4 5 7', undefined, 'const h = [];\nfor (const x of [5, 1, 7, 4, 2]) push(h, x);\nconst got = [];\nwhile (h.length) got.push(pop(h));\nconsole.log(got.join(" "));')],
          ['Keep top = h[0]; put the last item at 0.', 'Swap down with the smaller child while it is bigger than that child.']),
        write('K smallest', 'Finish kSmallest(a, k): the k smallest numbers in order, using the heap (push them all, then pop k times).', PUSH + POP + '\nfunction kSmallest(a, k) {\n  return [];\n}\n',
          PUSH + POP + '\nfunction kSmallest(a, k) {\n  const h = [];\n  for (const x of a) push(h, x);\n  const smallest = [];\n  for (let i = 0; i < k && h.length; i++) smallest.push(pop(h));\n  return smallest;\n}',
          [json('two', 'kSmallest([9, 4, 7, 1, 8], 2)', '[1,4]'), json('more than there are', 'kSmallest([3], 5)', '[3]')], ['Push everything.', 'Pop k times (or until it is empty).']),
        write('Last stone', 'Finish lastStone(stones): each turn, smash the two heaviest stones; if they differ, the difference goes back in. Return the last stone’s weight, or 0. Use the min-heap with negative numbers as a max-heap.',
          PUSH + POP + '\nfunction lastStone(stones) {\n  return 0;\n}\n',
          PUSH + POP + '\nfunction lastStone(stones) {\n  const h = [];\n  for (const s of stones) push(h, -s);\n  while (h.length > 1) {\n    const a = -pop(h), b = -pop(h);\n    if (a !== b) push(h, -(a - b));\n  }\n  return h.length ? -h[0] : 0;\n}',
          [call('six stones', 'lastStone([2, 7, 4, 1, 8, 1])', '1'), call('one', 'lastStone([1])', '1'), call('equal pair', 'lastStone([3, 3])', '0')],
          ['Push -s so the heaviest comes out first.', 'Pop two, push back the difference if there is one.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Greedy ─────────────────────────
    {
      title: 'Greedy choices', key: 12,
      lesson: [
        slide('A greedy algorithm takes the best-looking choice at every step and never goes back. When it works, it is simple and fast.', undefined,
          '// change with coins 25, 10, 5, 1\nfor (const c of [25, 10, 5, 1]) {\n  while (amount >= c) {\n    amount -= c;\n    count++;\n  }\n}'),
        slide('Greedy doesn’t always work. With coins 1, 3 and 4, greedy pays 6 as 4 + 1 + 1 (three coins), but 3 + 3 needs only two. Always check with a counter-example.', { kind: 'boxes', boxes: [['greedy: 4 + 1 + 1', '3 coins'], ['best: 3 + 3', '2 coins']] }),
        slide('A greedy rule that does work: to fit the most activities into a day, always pick the one that ends earliest.', undefined,
          'acts.sort((a, b) => a[1] - b[1]);\nlet end = -Infinity, count = 0;\nfor (const [s, e] of acts) {\n  if (s >= end) {\n    count++;\n    end = e;\n  }\n}'),
      ],
      tasks: [
        quiz('Change', 'Greedy with coins 25, 10, 5 and 1: how many coins make 41?', undefined, ['4', '5', '3', '41'], 0, '25 + 10 + 5 + 1.', { teach: 'Greedy: take the best-looking option now and never reconsider it.' }),
        quiz('Greedy fails', 'Coins 1, 3 and 4. How many coins does greedy (biggest first) use for 6?', undefined, ['3', '2', '1', '6'], 0, '4 + 1 + 1, although 3 + 3 uses only two.'),
        quiz('Earliest end', 'Activities (start–end): 1–4, 3–5, 0–6, 5–7, 8–9. Picking by earliest end, how many fit?', undefined, ['3', '2', '4', '5'], 0, '1–4, then 5–7, then 8–9.'),
        quiz('Parts allowed', 'You can take parts of items (like sacks of rice) in a bag with a weight limit. Which should you take first?', undefined, ['The most value per kilo', 'The heaviest', 'The most valuable', 'The lightest'], 0,
          'When parts are allowed, value per kilo is the greedy rule that works.'),
        quiz('Meeting rooms', 'Meetings 1–3, 2–4 and 3–5. A room is free again the moment a meeting ends. How many rooms are needed?', undefined, ['2', '1', '3', '0'], 0, '1–3 and 2–4 overlap; 3–5 can use the room 1–3 just left.'),
        spot('Wrong sort', 'This should fit the most activities, but picks too few. Tap the line.', 'acts.sort((a, b) => a[0] - b[0]);\nlet end = -Infinity, count = 0;\nfor (const [s, e] of acts) {\n  if (s >= end) {\n    count++;\n    end = e;\n  }\n}', 1,
          'Sort by END time. An early start can be a very long activity that blocks everything else.'),
        write('Make change', 'Finish change(amount): the fewest coins from 25, 10, 5 and 1 (greedy works for these coins).', 'function change(amount) {\n  return amount;\n}\n',
          'function change(amount) {\n  let count = 0;\n  for (const c of [25, 10, 5, 1]) {\n    while (amount >= c) {\n      amount -= c;\n      count++;\n    }\n  }\n  return count;\n}',
          [call('41', 'change(41)', '4'), call('30', 'change(30)', '2'), call('0', 'change(0)', '0'), call('99', 'change(99)', '9')], ['Biggest coin first.', 'Keep taking it while it fits.']),
        write('Most activities', 'Finish most(acts): the largest number of activities [start, end] that don’t overlap (one may start exactly when another ends).', 'function most(acts) {\n  return acts.length;\n}\n',
          'function most(acts) {\n  const sorted = [...acts].sort((a, b) => a[1] - b[1]);\n  let end = -Infinity, count = 0;\n  for (const [s, e] of sorted) {\n    if (s >= end) {\n      count++;\n      end = e;\n    }\n  }\n  return count;\n}',
          [call('five', 'most([[1, 4], [3, 5], [0, 6], [5, 7], [8, 9]])', '3'), call('back to back', 'most([[1, 2], [2, 3], [3, 4]])', '3')], ['Sort a copy by end time.', 'Take an activity if it starts after the last one ended.']),
        write('Jump game', 'Finish canReach(jumps): you start at position 0, and jumps[i] is the furthest you can jump from i. Can you reach the last position?', 'function canReach(jumps) {\n  return true;\n}\n',
          'function canReach(jumps) {\n  let far = 0;\n  for (let i = 0; i < jumps.length; i++) {\n    if (i > far) return false;\n    far = Math.max(far, i + jumps[i]);\n  }\n  return true;\n}',
          [call('yes', 'canReach([2, 3, 1, 1, 4])', 'true'), call('stuck on 0', 'canReach([3, 2, 1, 0, 4])', 'false'), call('already there', 'canReach([0])', 'true')], ['Track the furthest reachable position.', 'If you ever stand beyond it, you are stuck.']),
        write('Rooms needed', 'Finish rooms(meetings): meetings are [start, end]. The fewest rooms so overlapping meetings never share one (a room is free the moment its meeting ends).', 'function rooms(meetings) {\n  return 1;\n}\n',
          'function rooms(meetings) {\n  const starts = meetings.map(m => m[0]).sort((a, b) => a - b);\n  const ends = meetings.map(m => m[1]).sort((a, b) => a - b);\n  let open = 0, best = 0, j = 0;\n  for (const s of starts) {\n    while (j < ends.length && ends[j] <= s) {\n      j++;\n      open--;\n    }\n    open++;\n    best = Math.max(best, open);\n  }\n  return best;\n}',
          [call('three', 'rooms([[1, 3], [2, 4], [3, 5]])', '2'), call('one long', 'rooms([[0, 30], [5, 10], [15, 20]])', '2'), call('all overlap', 'rooms([[1, 5], [2, 6], [3, 7]])', '3')],
          ['Sort the start times and the end times separately.', 'Walk the starts; free a room for every end that came at or before this start.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Backtracking ─────────────────────────
    {
      title: 'Backtracking', key: 13,
      lesson: [
        slide('Backtracking tries every choice, one step at a time. When a path can’t work it undoes the last step and tries the next choice.', undefined,
          'function explore(path) {\n  if (finished(path)) {\n    record([...path]);\n    return;\n  }\n  for (const choice of choices) {\n    path.push(choice);  // choose\n    explore(path);      // explore\n    path.pop();         // un-choose\n  }\n}'),
        slide('Subsets: for each item, either leave it out or take it. n items give 2ⁿ subsets.', { kind: 'list', name: 'subsets of [a, b]', items: ['[]', '[b]', '[a]', '[a, b]'] }),
        slide('Prune early: if a half-built answer already breaks a rule, stop exploring it. That is what makes backtracking fast enough.', undefined, 'if (sum > target) return; // no point going deeper'),
      ],
      tasks: [
        quiz('How many subsets?', 'How many subsets does a set of 4 items have, counting the empty one?', undefined, ['16', '8', '4', '24'], 0, 'Two choices per item: 2 × 2 × 2 × 2.',
          { teach: { text: 'Backtracking: choose, explore, un-choose.', code: 'path.push(x);\nexplore(path);\npath.pop();' } }),
        quiz('Orders', 'How many orders can 4 different books stand in on a shelf?', undefined, ['24', '16', '12', '4'], 0, '4 × 3 × 2 × 1.'),
        quiz('Why pop?', 'Why does backtracking call path.pop() after exploring?', undefined, ['To undo the choice before trying the next one', 'To save memory', 'To sort the path', 'It isn’t needed'], 0, 'The same path array is reused for every branch.'),
        quiz('Subset order', 'What does this print?', 'const found = [];\nfunction go(i, cur) {\n  if (i === 2) {\n    found.push(cur.join("") || "-");\n    return;\n  }\n  go(i + 1, cur);\n  cur.push("ab"[i]);\n  go(i + 1, cur);\n  cur.pop();\n}\ngo(0, []);\nconsole.log(found.join(","));',
          ['-,b,a,ab', 'ab,a,b,-', '-,a,b,ab', 'a,b,ab,-'], 0, 'Leaving out comes first at every level, so b’s choice changes fastest.'),
        spot('Saved too early', 'Every saved answer ends up empty. Tap the line.', 'function go(i, cur) {\n  if (i === n) { found.push(cur); return; }\n  go(i + 1, cur);\n  cur.push(items[i]);\n  go(i + 1, cur);\n  cur.pop();\n}', 2,
          'It saves the very array that pop later empties. Save a copy: found.push([...cur]).'),
        lines('The heart of it', 'Choose, explore, un-choose.', ['path.push(choice);', 'explore(path);', 'path.pop();'], ['path = [];'], 'Undoing the choice leaves the path ready for the next one.'),
        write('All subsets', 'Finish subsets(items): every subset as a string of its items joined together, leaving an item out before taking it.', 'function subsets(items) {\n  return [];\n}\n',
          'function subsets(items) {\n  const found = [];\n  function go(i, cur) {\n    if (i === items.length) {\n      found.push(cur.join(""));\n      return;\n    }\n    go(i + 1, cur);\n    cur.push(items[i]);\n    go(i + 1, cur);\n    cur.pop();\n  }\n  go(0, []);\n  return found;\n}',
          [json('a and b', 'subsets(["a", "b"])', '["","b","a","ab"]'), call('three items', 'subsets(["x", "y", "z"]).length', '8')], ['At item i: first skip it, then take it.', 'When i reaches the end, save cur joined.']),
        write('Permutations', 'Finish perms(s): every ordering of the (all different) letters of s, picking unused letters from left to right.', 'function perms(s) {\n  return [s];\n}\n',
          'function perms(s) {\n  const found = [];\n  const used = new Array(s.length).fill(false);\n  function go(cur) {\n    if (cur.length === s.length) {\n      found.push(cur);\n      return;\n    }\n    for (let i = 0; i < s.length; i++) {\n      if (used[i]) continue;\n      used[i] = true;\n      go(cur + s[i]);\n      used[i] = false;\n    }\n  }\n  go("");\n  return found;\n}',
          [json('abc', 'perms("abc")', '["abc","acb","bac","bca","cab","cba"]'), call('four letters', 'perms("abcd").length', '24')], ['Mark letters as used.', 'Try every unused letter, then unmark it.']),
        write('Target sum', 'Finish countSums(nums, target): how many subsets of these positive numbers add up exactly to target? Stop exploring when the sum is already big enough.', 'function countSums(nums, target) {\n  return 0;\n}\n',
          'function countSums(nums, target) {\n  let count = 0;\n  function go(i, sum) {\n    if (sum === target) count++;\n    if (sum >= target) return;\n    for (let j = i; j < nums.length; j++) go(j + 1, sum + nums[j]);\n  }\n  go(0, 0);\n  return count;\n}',
          [call('two ways', 'countSums([2, 4, 6, 10], 16)', '2'), call('pairs of ones', 'countSums([1, 1, 1], 2)', '3'), call('none', 'countSums([5], 3)', '0')], ['Try adding each later number.', 'Count when the sum hits the target; stop when it reaches or passes it.']),
        write('N queens', 'Finish queens(n): the number of ways to place n queens on an n × n board so no two attack each other (same column or same diagonal).', 'function queens(n) {\n  return 0;\n}\n',
          'function queens(n) {\n  const cols = new Set(), d1 = new Set(), d2 = new Set();\n  let count = 0;\n  function place(r) {\n    if (r === n) {\n      count++;\n      return;\n    }\n    for (let c = 0; c < n; c++) {\n      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;\n      cols.add(c);\n      d1.add(r - c);\n      d2.add(r + c);\n      place(r + 1);\n      cols.delete(c);\n      d1.delete(r - c);\n      d2.delete(r + c);\n    }\n  }\n  place(0);\n  return count;\n}',
          [call('4', 'queens(4)', '2'), call('6', 'queens(6)', '4'), call('8', 'queens(8)', '92')], ['One queen per row.', 'Cells on one diagonal share r - c; on the other, r + c.', 'Remember used columns and diagonals in Sets.'], { kind: 'challenge' }),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: a maze solver', key: 14,
      lesson: [
        slide('Project: a maze solver. It finds the shortest way out and draws it, using breadth-first search: the idea behind sat-navs, game characters and network routing.'),
        slide('BFS explores in rings: every cell 1 step away, then every cell 2 steps away, and so on. So the first time it reaches the exit, that is the shortest way.', {
          kind: 'list', name: 'the plan', items: ['find(maze, ch)', 'moves(maze, r, c)', 'dist(maze)', 'path(maze)', 'solve(maze)'],
        }),
        slide('The maze: S is the start, E the exit and # a wall.', undefined, MAZE),
      ],
      tasks: [
        quiz('Which search?', 'Which search finds the SHORTEST path in a maze where every step costs the same?', undefined, ['Breadth-first search', 'Depth-first search', 'Binary search', 'Greedy'], 0, 'BFS reaches every cell by the fewest steps first.',
          { teach: 'BFS uses a queue: first in, first out. That is what makes it explore ring by ring.' }),
        write('Step 1: find', 'Finish find(maze, ch): the [row, col] of the first cell holding ch.', MAZE + '\nfunction find(maze, ch) {\n  return [0, 0];\n}\n', MAZE + FIND,
          [json('S', 'find(MAZE, "S")', '[0,0]'), json('E', 'find(MAZE, "E")', '[4,6]')], ['Loop over the rows.', 'indexOf(ch) gives the column, or -1.']),
        write('Step 2: moves', 'Finish moves(maze, r, c): the open cells (inside the maze and not #) next to [r, c], in the order up, down, left, right.', MAZE + '\nfunction moves(maze, r, c) {\n  return [];\n}\n', MAZE + MOVES,
          [json('from the start', 'moves(MAZE, 0, 0)', '[[1,0],[0,1]]'), json('a crossing', 'moves(MAZE, 2, 1)', '[[3,1],[2,0],[2,2]]')], ['Try the four directions [-1, 0], [1, 0], [0, -1], [0, 1].', 'Check the row and column are inside, and the cell isn’t #.']),
        quiz('Mark when queued', 'Why does BFS mark a cell as seen when it ADDS it to the queue, not when it takes it out?', undefined, ['So the same cell is never queued twice', 'So it runs backwards', 'To find longer paths', 'It makes no difference'], 0,
          'Otherwise a cell reachable from several neighbours would be queued again and again.'),
        write('Step 3: distance', 'Finish dist(maze): the fewest steps from S to E, or -1 if there is no way. Use BFS with a queue.', MAZE + FIND + MOVES + '\nfunction dist(maze) {\n  return -1;\n}\n', MAZE + FIND + MOVES + DIST,
          [call('the maze', 'dist(MAZE)', '10'), call('walled in', 'dist(["S#E"])', '-1')], ['Queue [r, c, steps] entries, starting from S with 0.', 'Mark cells as seen when you queue them.', 'Return the steps when you take E out of the queue.']),
        quiz('Walking back', 'BFS stores from[cell] = the cell it came from. How do you get the route from S to E?', undefined, ['Start at E, follow from back to S, then reverse', 'Start at S and follow from forwards', 'Sort the cells', 'Run BFS again'], 0,
          'Each cell knows only where it came from, so you walk backwards from the exit.'),
        write('Step 4: the route', 'Finish path(maze): the shortest route as "r,c" strings from S to E, or [] if there is none.', MAZE + FIND + MOVES + '\nfunction path(maze) {\n  return [];\n}\n', MAZE + FIND + MOVES + PATH,
          [json('the maze', 'path(MAZE)', ROUTE), json('walled in', 'path(["S#E"])', '[]')], ['Keep a Map from each cell to the cell it came from.', 'Walk back from E with from.get, adding to the front.']),
        lines('Draw the route', 'Mark the route on the maze with *, keeping S and E.', ['const grid = maze.map(row => [...row]);', 'for (const key of route) {', '  const [r, c] = key.split(",").map(Number);', '  if (grid[r][c] === ".") grid[r][c] = "*";', '}'], ['  grid[r][c] = "*";'],
          'Only open cells get a *, so S and E stay visible.'),
        quiz('Cost of BFS', 'For a maze with R rows and C columns, about how much work does BFS do?', undefined, ['About R × C', 'About R + C', 'About (R × C)²', 'About 2 to the power R × C'], 0, 'Each cell is queued at most once and looks at 4 neighbours.'),
        write('The solver', 'Finish solve(maze): print the maze with the shortest route marked by *, then "Steps: N". If there is no way out, print "No way out".', MAZE + FIND + MOVES + PATH + '\nfunction solve(maze) {\n}\n', MAZE + FIND + MOVES + PATH + SOLVE,
          [out('the maze', 'S.#....\n*##.##.\n**.#...\n#*#..#.\n.*****E\nSteps: 10', undefined, 'solve(MAZE);'), out('walled in', 'No way out', undefined, 'solve(["S#E"]);')],
          ['Get the route with path.', 'Copy the maze into a grid of characters and mark the route.', 'Steps are route.length - 1.'], { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 8, 3, 9, 2, 10, 4, 11, 12, 5, 13, 6, 14, 7],
};
