import type { Growth } from '../kit.ts';
import { lines, out, quiz, slide, spot, write } from '../kit.ts';

const call = (label: string, expr: string, expect: string) => out(label, expect, undefined, `console.log(${expr});`);
const heavy = (label: string, expr: string, expect: string) => ({ ...call(label, expr, expect), heavy: true });

export const jsMasterGrowth: Growth = {
  days: [
    // Maps and sets
    {
      lesson: [
        slide('A Set holds each value once. A Map holds key → value pairs, and keys can be anything, even objects.', { kind: 'boxes', boxes: [['new Set([1, 1, 2])', '{1, 2}'], ['map.get(key)', 'the value'], ['set.has(x)', 'about one step']] }),
        slide('has, get and set on Maps and Sets take about one step however big they are. Array.includes walks the whole array.', { kind: 'loop', counter: 'items', values: ['10', '1,000', '1,000,000'], body: 'Set.has: 1 step' }),
        slide('A Map remembers the order keys were added, which makes it handy for caches.', undefined, 'const seen = new Map();\nseen.set("a", 1);\nseen.set("b", 2);\n[...seen.keys()]  // ["a", "b"]'),
      ],
      more: [
        quiz('has', 'What does this print?', 'const s = new Set(["x", "y"]);\nconsole.log(s.has("y"));', ['true', 'false', '1', 'y'], 0, 'y is in the set.'),
        quiz('Map size', 'What does this print?', 'const m = new Map();\nm.set("a", 1).set("b", 2).set("a", 3);\nconsole.log(m.size);', ['3', '2', '1', '6'], 1, 'Setting "a" again updates it.'),
        quiz('Set from string', 'What does this print?', 'console.log(new Set("banana").size);', ['6', '3', '2', '1'], 1, 'b, a, n.'),
        spot('Slow lookup', 'This is O(n²) for big lists. Tap the slow line.', 'const out = [];\nfor (const x of a) {\n  if (b.includes(x)) out.push(x);\n}', 3, 'includes scans b each time. Make b a Set and use has.'),
        lines('Count with a Map', 'Count each word.', ['const counts = new Map();', 'for (const w of words) {', '  counts.set(w, (counts.get(w) ?? 0) + 1);', '}'], ['  counts[w]++;'], 'get with a ?? 0 default, then set.'),
        write('Intersect', 'Finish intersect(a, b): values in both arrays, in a’s order, in O(n).', 'function intersect(a, b) {\n  return a.filter(x => b.includes(x));\n}\n',
          'function intersect(a, b) {\n  const bs = new Set(b);\n  return a.filter(x => bs.has(x));\n}', [call('two', 'intersect([1, 2, 3], [3, 1, 9])', '[1,3]'), heavy('big', 'intersect([...Array(100000).keys()], [...Array(100000).keys()]).length', '100000')], ['Make b a Set.']),
        write('Most common', 'Finish mostCommon(items): the value that appears most (first one on a tie).', 'function mostCommon(items) {\n  return items[0];\n}\n',
          'function mostCommon(items) {\n  const counts = new Map();\n  let best = items[0], bestN = 0;\n  for (const x of items) {\n    const n = (counts.get(x) ?? 0) + 1;\n    counts.set(x, n);\n    if (n > bestN) { best = x; bestN = n; }\n  }\n  return best;\n}',
          [call('b wins', 'mostCommon(["a", "b", "b", "c"])', 'b'), call('tie keeps first', 'mostCommon([1, 2])', '1')], ['Count in a Map, track the best as you go.']),
      ],
    },
    // Recursion and memos
    {
      lesson: [
        slide('A recursive function solves a problem by solving smaller copies of it, down to a base case.', {
          kind: 'trace', code: 'function sum(n) {\n  if (n === 0) return 0;\n  return n + sum(n - 1);\n}\nconsole.log(sum(3));',
          steps: [{ line: 5, note: 'sum(3) → 3 + sum(2)' }, { line: 3, note: 'sum(2) → 2 + sum(1) → 1 + sum(0)' }, { line: 2, note: 'sum(0) is 0: the base case.' }, { line: 5, out: '6' }],
        }),
        slide('Plain recursion can redo the same work many times. A memo (a Map of answers) makes each value get computed once.', { kind: 'boxes', boxes: [['fib(40), plain', 'over 300 million calls'], ['fib(40), memo', '41 calls']] }),
        slide('Deep recursion can overflow the stack; a loop or a memo-filled table avoids that.'),
      ],
      more: [
        quiz('Base case', 'What does this print?', 'function f(n) { return n <= 1 ? n : f(n - 1) + f(n - 2); }\nconsole.log(f(6));', ['5', '8', '13', '6'], 1, '0,1,1,2,3,5,8.'),
        quiz('Power', 'What does pow(2, 5) return?', 'const pow = (b, e) => e === 0 ? 1 : b * pow(b, e - 1);', ['10', '25', '32', '64'], 2, '2⁵.'),
        quiz('Stack overflow', 'What happens with this?', 'function f(n) { return f(n + 1); }\nf(0);', ['Returns 0', 'RangeError: too much recursion', 'Returns Infinity', 'Nothing'], 1, 'No base case: the call stack overflows.'),
        spot('Memo never used', 'This is still slow. Tap the line.', 'const memo = new Map();\nfunction fib(n) {\n  if (n < 2) return n;\n  const v = fib(n - 1) + fib(n - 2);\n  memo.set(n, v);\n  return v;\n}', 3, 'It never checks the memo first: if (memo.has(n)) return memo.get(n);'),
        lines('Flatten', 'Flatten nested arrays recursively.', ['function flat(a) {', '  return a.flatMap(x =>', '    Array.isArray(x) ? flat(x) : [x]', '  );', '}'], ['    Array.isArray(x) ? x : flat(x)'], 'Recurse into arrays, wrap other values.'),
        write('Flatten', 'Finish flat(a): flatten any depth of nested arrays.', 'function flat(a) {\n  return a;\n}\n', 'function flat(a) {\n  return a.flatMap(x => Array.isArray(x) ? flat(x) : [x]);\n}',
          [call('nested', 'flat([1, [2, [3, [4]]]])', '[1,2,3,4]'), call('flat already', 'flat([1, 2])', '[1,2]')], ['flatMap with recursion.']),
        write('Grid paths', 'Finish paths(r, c): ways to walk from top-left to bottom-right of an r×c grid moving only right or down. Must be fast for 16×16.', 'function paths(r, c) {\n  if (r === 1 || c === 1) return 1;\n  return paths(r - 1, c) + paths(r, c - 1);\n}\n',
          'function paths(r, c, memo = new Map()) {\n  if (r === 1 || c === 1) return 1;\n  const key = r + "," + c;\n  if (!memo.has(key)) memo.set(key, paths(r - 1, c, memo) + paths(r, c - 1, memo));\n  return memo.get(key);\n}',
          [call('3×3', 'paths(3, 3)', '6'), heavy('16×16', 'paths(16, 16)', '155117520')], ['Memoise on "r,c".']),
      ],
    },
    // Speed
    {
      lesson: [
        slide('Big O tells you how work grows. Two loops over n items are O(n²); a single pass with a Map is O(n).', { kind: 'boxes', boxes: [['n = 100,000, O(n²)', '10 billion steps'], ['n = 100,000, O(n)', '100,000 steps']] }),
        slide('The two-sum trick: as you walk, remember what you have seen. For each number, check if its partner was already seen.', {
          kind: 'trace', code: 'const seen = new Map();\n// target 9, nums [2, 7]\nseen.set(2, 0);\n// 9 - 7 = 2 is seen!\nreturn [seen.get(2), 1];',
          steps: [{ line: 1, vars: [['seen', '{}']] }, { line: 3, vars: [['seen', '{2 → 0}']] }, { line: 5, vars: [['seen', '{2 → 0}']], note: 'Answer [0, 1] in one pass.' }],
        }),
        slide('Sorting costs O(n log n), which is often fine; repeated searching inside loops usually is not.'),
      ],
      more: [
        quiz('Which is O(n)?', 'Which runs in O(n)?', undefined, ['Two nested loops over n', 'One loop with a Set lookup inside', 'Sorting', 'Checking every pair'], 1, 'Set.has is about O(1).'),
        quiz('Sort cost', 'Array.prototype.sort is about…', undefined, ['O(n)', 'O(n log n)', 'O(n²) always', 'O(1)'], 1, 'Good sorts are n log n.'),
        quiz('indexOf in a loop', 'A loop over n items calling indexOf on an n-item array is…', undefined, ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'], 1, 'indexOf is itself a loop.'),
        spot('Hidden quadratic', 'Tap the line that makes this O(n²).', 'const unique = [];\nfor (const x of items) {\n  if (!unique.includes(x)) unique.push(x);\n}', 3, 'includes walks unique every time. Use a Set.'),
        lines('Unique fast', 'Keep the first copy of each item in O(n).', ['const seen = new Set();', 'const out = items.filter(x => {', '  if (seen.has(x)) return false;', '  seen.add(x);', '  return true;', '});'], ['  return !out.includes(x);'], 'One Set lookup per item.'),
        write('Pair difference', 'Finish hasDiff(nums, k): is there a pair whose difference is exactly k (k > 0)? O(n).', 'function hasDiff(nums, k) {\n  for (const a of nums) for (const b of nums) if (a - b === k) return true;\n  return false;\n}\n',
          'function hasDiff(nums, k) {\n  const s = new Set(nums);\n  for (const a of nums) if (s.has(a + k)) return true;\n  return false;\n}', [call('yes', 'hasDiff([1, 5, 9], 4)', 'true'), call('no', 'hasDiff([1, 2], 5)', 'false'), heavy('big', 'hasDiff([...Array(100000).keys()].map(i => i * 3), 2)', 'false')], ['Put everything in a Set.', 'For each a, look for a + k.']),
        write('Prefix sums', 'Finish rangeSums(nums, queries): each query [i, j] asks for nums[i] + … + nums[j]. Answer all in O(n + q).', 'function rangeSums(nums, queries) {\n  return queries.map(([i, j]) => nums.slice(i, j + 1).reduce((a, b) => a + b, 0));\n}\n',
          'function rangeSums(nums, queries) {\n  const pre = [0];\n  for (const x of nums) pre.push(pre[pre.length - 1] + x);\n  return queries.map(([i, j]) => pre[j + 1] - pre[i]);\n}',
          [call('two queries', 'rangeSums([3, 1, 4, 1, 5], [[0, 2], [1, 4]])', '[8,11]'), heavy('many', 'rangeSums(Array(50000).fill(1), Array(50000).fill([0, 49999])).length', '50000')], ['pre[k] = sum of the first k numbers.', 'Sum i..j = pre[j + 1] - pre[i].']),
      ],
    },
  ],
  added: [
    {
      title: 'Sorting algorithms',
      lesson: [
        slide('Merge sort splits the list in half, sorts each half, then merges the two sorted halves. It is always O(n log n).', { kind: 'list', name: 'merge [1,4] + [2,3]', items: ['1', '2', '3', '4'] }),
        slide('Merging walks two sorted lists with two pointers, always taking the smaller front item.', {
          kind: 'trace', code: 'a = [1, 4]; b = [2, 3]\nout.push(1)\nout.push(2)\nout.push(3)\nout.push(4)',
          steps: [{ line: 1 }, { line: 2, vars: [['out', '[1]']] }, { line: 3, vars: [['out', '[1,2]']] }, { line: 4, vars: [['out', '[1,2,3]']] }, { line: 5, vars: [['out', '[1,2,3,4]']] }],
        }),
        slide('Quick sort picks a pivot and splits into smaller and bigger. Fast on average, slow on unlucky pivots.'),
      ],
      tasks: [
        quiz('Merge cost', 'Merge sort is…', undefined, ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], 1, 'log n levels, n work per level.'),
        quiz('Bubble cost', 'Bubble sort is…', undefined, ['O(n)', 'O(n log n)', 'O(n²)', 'O(1)'], 2, 'It compares neighbours again and again.'),
        quiz('Stable', 'A stable sort keeps…', undefined, ['the list the same length', 'equal items in their original order', 'only unique items', 'numbers before text'], 1, 'Ties keep their order.'),
        quiz('Pivot', 'Quick sort is slowest when the pivot is…', undefined, ['the median', 'always the smallest or largest', 'random', 'the middle position'], 1, 'Then it splits n into 0 and n-1.'),
        spot('Lost items', 'The merge drops the leftovers. Tap the line to fix.', 'while (i < a.length && j < b.length) {\n  out.push(a[i] < b[j] ? a[i++] : b[j++]);\n}\nreturn out;', 4, 'Add the rest: return out.concat(a.slice(i), b.slice(j)).'),
        lines('Split', 'Split for merge sort.', ['if (a.length <= 1) return a;', 'const mid = a.length >> 1;', 'return merge(sort(a.slice(0, mid)), sort(a.slice(mid)));'], ['return merge(a, a);'], 'Base case, then sort both halves.'),
        write('Merge', 'Finish merge(a, b): merge two sorted arrays into one sorted array.', 'function merge(a, b) {\n  return a.concat(b);\n}\n',
          'function merge(a, b) {\n  const out = [];\n  let i = 0, j = 0;\n  while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);\n  return out.concat(a.slice(i), b.slice(j));\n}',
          [call('interleave', 'merge([1, 4, 7], [2, 3, 9])', '[1,2,3,4,7,9]'), call('one empty', 'merge([], [5])', '[5]')], ['Two pointers.', 'Add leftovers at the end.']),
        write('Merge sort', 'Finish mergeSort(a) without using .sort().', 'function mergeSort(a) {\n  return a;\n}\n',
          'function mergeSort(a) {\n  if (a.length <= 1) return a;\n  const mid = a.length >> 1;\n  const l = mergeSort(a.slice(0, mid)), r = mergeSort(a.slice(mid));\n  const out = [];\n  let i = 0, j = 0;\n  while (i < l.length && j < r.length) out.push(l[i] <= r[j] ? l[i++] : r[j++]);\n  return out.concat(l.slice(i), r.slice(j));\n}',
          [call('small', 'mergeSort([5, 2, 9, 1])', '[1,2,5,9]'), heavy('big', 'mergeSort([...Array(100000).keys()].reverse())[99999]', '99999')], ['Split, sort halves, merge.']),
        write('Sort by two keys', 'Finish rank(players): highest score first; ties by name A to Z.', 'function rank(players) {\n  return players;\n}\n',
          'function rank(players) {\n  return [...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));\n}',
          [call('tie', 'rank([{ name: "Zed", score: 5 }, { name: "Ada", score: 5 }, { name: "Max", score: 9 }]).map(p => p.name)', '["Max","Ada","Zed"]')], ['Compare score; if 0, compare names.']),
        write('Kth smallest', 'Finish kth(a, k): the k-th smallest value (k starts at 1).', 'function kth(a, k) {\n  return a[k];\n}\n', 'function kth(a, k) {\n  return [...a].sort((x, y) => x - y)[k - 1];\n}',
          [call('2nd', 'kth([7, 3, 9, 1], 2)', '3')], ['Sort numerically, then index k - 1.']),
      ],
    },
    {
      title: 'Graphs',
      lesson: [
        slide('A graph is nodes joined by edges. In JavaScript, a Map from each node to its neighbours works well.', { kind: 'boxes', boxes: [['"home"', '["park", "shop"]'], ['"park"', '["school"]']] }),
        slide('Breadth-first search uses a queue and finds the fewest steps. Depth-first search uses recursion or a stack and explores one path deeply.', { kind: 'branch', test: 'need fewest steps?', yes: 'breadth-first', no: 'depth-first is fine', result: true }),
        slide('Always keep a "seen" set so cycles cannot trap the search.'),
      ],
      tasks: [
        quiz('Queue', 'Breadth-first search takes the next node from the…', undefined, ['end of the queue', 'front of the queue', 'middle', 'top of the stack'], 1, 'First in, first out.'),
        quiz('Cycles', 'Why keep a seen set?', undefined, ['To sort nodes', 'So cycles do not loop forever', 'To count edges', 'It is optional always'], 1, 'Without it, A → B → A repeats forever.'),
        quiz('Fewest steps', 'Which finds the fewest steps on an unweighted graph?', undefined, ['Depth-first search', 'Breadth-first search', 'Sorting', 'Binary search'], 1, 'It explores level by level.'),
        quiz('Degree', 'Node A has neighbours [B, C, D]. Its degree is…', undefined, ['1', '2', '3', '4'], 2, 'Three edges.'),
        spot('Mark too late', 'Nodes get queued many times. Tap the line.', 'while (queue.length) {\n  const n = queue.shift();\n  seen.add(n);\n  for (const m of g.get(n)) if (!seen.has(m)) queue.push(m);\n}', 3, 'Mark nodes seen when you queue them, not when you take them out.'),
        lines('Depth-first', 'Visit every node reachable from n.', ['function dfs(n) {', '  if (seen.has(n)) return;', '  seen.add(n);', '  for (const m of g.get(n)) dfs(m);', '}'], ['  seen.delete(n);'], 'Check, mark, recurse.'),
        write('Reachable', 'Finish reach(edges, start): edges is a list of [a, b] (one-way). Return the sorted list of nodes reachable from start, including start.', 'function reach(edges, start) {\n  return [start];\n}\n',
          'function reach(edges, start) {\n  const g = new Map();\n  for (const [a, b] of edges) {\n    if (!g.has(a)) g.set(a, []);\n    g.get(a).push(b);\n  }\n  const seen = new Set([start]);\n  const queue = [start];\n  while (queue.length) {\n    const n = queue.shift();\n    for (const m of g.get(n) ?? []) if (!seen.has(m)) { seen.add(m); queue.push(m); }\n  }\n  return [...seen].sort();\n}',
          [call('chain', 'reach([["a", "b"], ["b", "c"], ["x", "y"]], "a")', '["a","b","c"]'), call('cycle', 'reach([["a", "b"], ["b", "a"]], "a")', '["a","b"]')], ['Build a Map of neighbours.', 'Breadth-first with a seen Set.']),
        write('Steps between', 'Finish steps(edges, a, b): fewest one-way edges from a to b, or -1.', 'function steps(edges, a, b) {\n  return -1;\n}\n',
          'function steps(edges, a, b) {\n  const g = new Map();\n  for (const [x, y] of edges) {\n    if (!g.has(x)) g.set(x, []);\n    g.get(x).push(y);\n  }\n  const dist = new Map([[a, 0]]);\n  const queue = [a];\n  while (queue.length) {\n    const n = queue.shift();\n    if (n === b) return dist.get(n);\n    for (const m of g.get(n) ?? []) if (!dist.has(m)) { dist.set(m, dist.get(n) + 1); queue.push(m); }\n  }\n  return -1;\n}',
          [call('two steps', 'steps([["a", "b"], ["b", "c"], ["a", "x"]], "a", "c")', '2'), call('no way', 'steps([["a", "b"]], "b", "a")', '-1')], ['Store each node’s distance when first seen.']),
        write('Has cycle', 'Finish hasCycle(edges): does the one-way graph contain a cycle?', 'function hasCycle(edges) {\n  return false;\n}\n',
          'function hasCycle(edges) {\n  const g = new Map();\n  for (const [a, b] of edges) {\n    if (!g.has(a)) g.set(a, []);\n    g.get(a).push(b);\n  }\n  const state = new Map();\n  const visit = n => {\n    if (state.get(n) === 1) return true;\n    if (state.get(n) === 2) return false;\n    state.set(n, 1);\n    for (const m of g.get(n) ?? []) if (visit(m)) return true;\n    state.set(n, 2);\n    return false;\n  };\n  return [...g.keys()].some(visit);\n}',
          [call('loop', 'hasCycle([["a", "b"], ["b", "c"], ["c", "a"]])', 'true'), call('tree', 'hasCycle([["a", "b"], ["a", "c"]])', 'false')], ['Depth-first, marking nodes "in progress".', 'Meeting an in-progress node means a cycle.']),
        write('Islands', 'Finish islands(grid): count groups of "#" connected up/down/left/right.', 'function islands(grid) {\n  return 0;\n}\n',
          'function islands(grid) {\n  const g = grid.map(r => r.split(""));\n  let count = 0;\n  const sink = (r, c) => {\n    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] !== "#") return;\n    g[r][c] = ".";\n    sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);\n  };\n  for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) if (g[r][c] === "#") { count++; sink(r, c); }\n  return count;\n}',
          [call('three', 'islands(["#..#", "#...", "..##"])', '3')], ['When you find #, count it and flood-fill it away.']),
      ],
    },
    {
      title: 'Dynamic programming',
      lesson: [
        slide('Dynamic programming builds a table of answers to small problems and uses them for bigger ones.', { kind: 'list', name: 'ways[i] to make amount i with coins 1, 2', items: ['1', '1', '2', '2', '3'] }),
        slide('Ask what the last decision was. For the fewest coins: the last coin was one of the coins, so best[a] = 1 + the best of best[a - coin].', {
          kind: 'trace', code: 'best[0] = 0\nbest[1] = best[0] + 1\nbest[2] = best[0] + 1\nbest[3] = best[1] + 1',
          steps: [{ line: 1, vars: [['best', '[0]']] }, { line: 2, vars: [['best', '[0,1]']] }, { line: 3, vars: [['best', '[0,1,1]']], note: 'one 2-coin' }, { line: 4, vars: [['best', '[0,1,1,2]']] }],
        }),
        slide('Many problems on strings, like edit distance, use a 2D table: rows for one string, columns for the other.'),
      ],
      tasks: [
        quiz('Table', 'Bottom-up dynamic programming fills the table…', undefined, ['from the biggest case down', 'from the smallest case up', 'randomly', 'only once at the end'], 1, 'Small answers first.'),
        quiz('Coins', 'Coins 1 and 3. Fewest coins for 4?', undefined, ['1', '2', '3', '4'], 1, '3 + 1.'),
        quiz('Stairs', 'Climbing 1 or 2 steps, ways to climb 5?', undefined, ['5', '8', '13', '10'], 1, '1,1,2,3,5,8.'),
        quiz('LCS', 'Longest common subsequence of "abc" and "ac"?', undefined, ['1', '2', '3', '0'], 1, '"ac".'),
        spot('Wrong start', 'Every answer comes out Infinity. Tap the line.', 'const best = Array(amount + 1).fill(Infinity);\nfor (let a = 1; a <= amount; a++)\n  for (const c of coins)\n    if (c <= a) best[a] = Math.min(best[a], best[a - c] + 1);', 1, 'best[0] must be 0 (no coins needed for 0).'),
        lines('Fill', 'Fewest coins table.', ['best[0] = 0;', 'for (let a = 1; a <= amount; a++)', '  for (const c of coins)', '    if (c <= a) best[a] = Math.min(best[a], best[a - c] + 1);'], ['    best[a] = best[a - c];'], 'Try every coin as the last one.'),
        write('Fewest coins', 'Finish fewest(coins, amount): fewest coins to make amount, or -1.', 'function fewest(coins, amount) {\n  return -1;\n}\n',
          'function fewest(coins, amount) {\n  const best = Array(amount + 1).fill(Infinity);\n  best[0] = 0;\n  for (let a = 1; a <= amount; a++)\n    for (const c of coins)\n      if (c <= a) best[a] = Math.min(best[a], best[a - c] + 1);\n  return best[amount] === Infinity ? -1 : best[amount];\n}',
          [call('11 from 1,2,5', 'fewest([1, 2, 5], 11)', '3'), call('impossible', 'fewest([2], 3)', '-1'), heavy('big', 'fewest([1, 7, 19, 31], 50000)', '1616')], ['best[0] = 0, rest Infinity.']),
        write('LCS', 'Finish lcs(a, b): length of the longest common subsequence.', 'function lcs(a, b) {\n  return 0;\n}\n',
          'function lcs(a, b) {\n  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));\n  for (let i = 1; i <= a.length; i++)\n    for (let j = 1; j <= b.length; j++)\n      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);\n  return dp[a.length][b.length];\n}',
          [call('classic', 'lcs("abcde", "ace")', '3'), call('none', 'lcs("abc", "xyz")', '0')], ['2D table of size (a+1)×(b+1).']),
        write('Edit distance', 'Finish edits(a, b): fewest single-letter inserts, deletes or changes to turn a into b.', 'function edits(a, b) {\n  return 0;\n}\n',
          'function edits(a, b) {\n  const dp = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));\n  for (let i = 1; i <= a.length; i++)\n    for (let j = 1; j <= b.length; j++)\n      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);\n  return dp[a.length][b.length];\n}',
          [call('kitten → sitting', 'edits("kitten", "sitting")', '3'), call('same', 'edits("abc", "abc")', '0')], ['First row and column count up from 0.']),
        write('Max subarray', 'Finish maxRun(nums): the largest sum of a run of neighbours (at least one number).', 'function maxRun(nums) {\n  return 0;\n}\n',
          'function maxRun(nums) {\n  let best = nums[0], cur = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    cur = Math.max(nums[i], cur + nums[i]);\n    best = Math.max(best, cur);\n  }\n  return best;\n}',
          [call('classic', 'maxRun([-2, 1, -3, 4, -1, 2, 1, -5, 4])', '6'), call('all negative', 'maxRun([-3, -1, -2])', '-1')], ['Either extend the run or start again here.']),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Memory Hoarder broke an LRU cache: it keeps the most recently used items and drops the oldest when over capacity.'),
      slide('A Map keeps insertion order, so the FIRST key is the oldest. To mark a key as recently used, delete it and set it again.', { kind: 'list', name: 'Map order: oldest → newest', items: ['"a"', '"b"', '"c"'], highlight: 0 }),
      slide('map.keys().next().value is the oldest key. Only evict when size is OVER the capacity.'),
    ],
    warmups: [
      quiz('Warm-up: order', 'What does this print?', 'const m = new Map([["a", 1], ["b", 2]]);\nconsole.log([...m.keys()][0]);', ['a', 'b', '1', 'undefined'], 0, 'The first key added.'),
      quiz('Warm-up: refresh', 'What does this print?', 'const m = new Map([["a", 1], ["b", 2]]);\nm.delete("a");\nm.set("a", 1);\nconsole.log([...m.keys()]);', ['["a","b"]', '["b","a"]', '["a"]', '["b"]'], 1, 'a moved to the end: newest.'),
      quiz('Warm-up: oldest key', 'What does m.keys().next().value give?', undefined, ['the newest key', 'the oldest key', 'the size', 'undefined always'], 1, 'The iterator starts at the first key.'),
      quiz('Warm-up: capacity', 'Capacity 2, size becomes 3. How many to evict?', undefined, ['0', '1', '2', '3'], 1, 'Back down to 2.'),
      spot('Warm-up: evicts too early', 'Tap the line.', 'put(k, v) {\n  this.map.set(k, v);\n  if (this.map.size >= this.capacity) this.map.delete(this.map.keys().next().value);\n}', 3, 'Use > capacity.'),
      lines('Warm-up: get', 'Return the value and mark it as used.', ['if (!this.map.has(key)) return -1;', 'const v = this.map.get(key);', 'this.map.delete(key);', 'this.map.set(key, v);', 'return v;'], ['this.map.set(v, key);'], 'Delete then set moves it to the end.'),
      write('Warm-up: oldest', 'Finish oldest(m): the first key of a Map.', 'function oldest(m) {\n  return undefined;\n}\n', 'function oldest(m) {\n  return m.keys().next().value;\n}',
        [call('a', 'oldest(new Map([["a", 1], ["b", 2]]))', 'a')], ['m.keys().next().value']),
      write('Warm-up: touch', 'Finish touch(m, k): move key k to the newest position and return the keys.', 'function touch(m, k) {\n  return [...m.keys()];\n}\n',
        'function touch(m, k) {\n  const v = m.get(k);\n  m.delete(k);\n  m.set(k, v);\n  return [...m.keys()];\n}', [call('a to the end', 'touch(new Map([["a", 1], ["b", 2]]), "a")', '["b","a"]')], ['delete, then set.']),
      quiz('Warm-up: missing', 'What should get return for a key that is not stored?', undefined, ['undefined', 'null', '-1', '0'], 2, 'The task asks for -1.'),
    ],
  },
};
