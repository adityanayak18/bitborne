import type { Growth } from '../kit.ts';
import { lines, out, quiz, slide, spot, write } from '../kit.ts';

const call = (label: string, expr: string, expect: string) => out(label, expect, undefined, `print(${expr})`);
const heavy = (label: string, expr: string, expect: string) => ({ ...call(label, expr, expect), heavy: true });

export const pyMaster: Growth = {
  days: [
    // Complexity
    {
      lesson: [
        slide('Fast code is about how the work GROWS as the input grows. We write it with Big O: O(n) grows in step with n; O(n²) grows with n times n.', { kind: 'boxes', boxes: [['O(1)', 'same time always'], ['O(n)', 'one pass'], ['O(n²)', 'loop in a loop'], ['O(log n)', 'halving']] }),
        slide('A loop inside a loop over the same list is O(n²): 100,000 items means 10 billion steps. Too slow!', { kind: 'loop', counter: 'n', values: ['10', '100', '1,000', '100,000'], body: 'n² = lots' }),
        slide('Sets and dicts find things in about one step, so "x in some_set" is O(1) while "x in some_list" is O(n).', undefined, 'seen = set(big_list)\nif x in seen:   # fast\n    ...'),
      ],
      more: [
        quiz('One pass', 'What is the Big O of one loop over n items?', undefined, ['O(1)', 'O(n)', 'O(n²)', 'O(log n)'], 1, 'Work grows in step with n.'),
        quiz('Nested', 'Two nested loops over the same n items are…', undefined, ['O(n)', 'O(2n)', 'O(n²)', 'O(log n)'], 2, 'n times n.'),
        quiz('Set lookup', 'Which is fastest for checking membership in 1,000,000 items?', undefined, ['x in a_list', 'x in a_set', 'a_list.index(x)', 'sorted(a_list)'], 1, 'Sets use hashing: about O(1).'),
        quiz('Halving', 'Binary search is…', undefined, ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], 1, 'Each step halves the work.'),
        spot('Hidden loop', 'This looks like one loop but is O(n²). Tap the slow line.', 'for x in nums:\n    if x in other_list:\n        count += 1', 2, '"in" on a list scans it, a hidden second loop. Make other_list a set.'),
        write('Has duplicate', 'Finish has_dup(nums) in O(n): True if any number appears twice.', 'def has_dup(nums):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] == nums[j]:\n                return True\n    return False\n',
          'def has_dup(nums):\n    seen = set()\n    for x in nums:\n        if x in seen:\n            return True\n        seen.add(x)\n    return False',
          [call('dup', 'has_dup([3, 1, 3])', 'True'), call('no dup', 'has_dup([1, 2, 3])', 'False'), heavy('100,000 unique', 'has_dup(list(range(100000)))', 'False')], ['Keep a set of numbers seen so far.']),
        write('Common items', 'Finish common(a, b) in O(n): how many numbers of a are also in b?', 'def common(a, b):\n    return sum(1 for x in a if x in b)\n',
          'def common(a, b):\n    bs = set(b)\n    return sum(1 for x in a if x in bs)', [call('two', 'common([1, 2, 3], [2, 3, 4])', '2'), heavy('big', 'common(list(range(100000)), list(range(50000, 150000)))', '50000')], ['Turn b into a set first.']),
      ],
    },
    // Dynamic programming
    {
      lesson: [
        slide('Dynamic programming means: solve each small sub-problem ONCE, store the answer, and build bigger answers from it.', undefined, 'from functools import lru_cache\n\n@lru_cache(None)\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)'),
        slide('Bottom-up: fill a table from the smallest case upwards. Each entry uses ones already filled.', { kind: 'list', name: 'ways to climb n stairs', items: ['1', '1', '2', '3', '5', '8'], highlight: 5 }),
        slide('Ask: what is the last step? For coins: the last coin used was one of the coins, so best[a] = 1 + min(best[a - c]).', {
          kind: 'trace', code: 'best = [0, INF, INF, INF]\n# coins 1 and 2\nbest[1] = best[0] + 1\nbest[2] = best[0] + 1\nbest[3] = best[1] + 1',
          steps: [{ line: 1, vars: [['best', '[0, ∞, ∞, ∞]']] }, { line: 3, vars: [['best', '[0, 1, ∞, ∞]']] }, { line: 4, vars: [['best', '[0, 1, 1, ∞]']], note: 'One 2-coin.' }, { line: 5, vars: [['best', '[0, 1, 1, 2]']], note: '3 = 2 + 1.' }],
        }),
      ],
      more: [
        quiz('Why it is fast', 'Plain recursive fib(40) is slow because…', undefined, ['Python is slow', 'It recomputes the same values again and again', 'Numbers are big', 'It uses a loop'], 1, 'fib(38) alone is computed millions of times.'),
        quiz('Stairs', 'You climb 1 or 2 steps at a time. Ways to climb 4 stairs?', undefined, ['4', '5', '6', '8'], 1, 'ways(4) = ways(3) + ways(2) = 3 + 2.'),
        quiz('Table size', 'To answer for amount 10 bottom-up, the table needs entries for…', undefined, ['only 10', '0 to 10', '1 to 9', '10 to 20'], 1, 'Every amount from 0 up.'),
        spot('Wrong start', 'The stairs table gives 0 for everything. Tap the line.', 'ways = [0] * (n + 1)\nways[0] = 0\nfor i in range(1, n + 1):\n    ways[i] = ways[i - 1] + (ways[i - 2] if i >= 2 else 0)', 2, 'There is one way to climb 0 stairs (do nothing): ways[0] = 1.'),
        lines('Memo', 'Make fib remember its answers.', ['from functools import lru_cache', '@lru_cache(None)', 'def fib(n):', '    return n if n < 2 else fib(n - 1) + fib(n - 2)'], ['@cache_forever'], 'lru_cache(None) stores every result.'),
        write('Climb', 'Finish climb(n): ways to climb n stairs taking 1 or 2 steps. Must handle n = 80 quickly.', 'def climb(n):\n    if n <= 1:\n        return 1\n    return climb(n - 1) + climb(n - 2)\n',
          'def climb(n):\n    a, b = 1, 1\n    for _ in range(n - 1):\n        a, b = b, a + b\n    return b if n > 0 else 1',
          [call('4 stairs', 'climb(4)', '5'), call('1 stair', 'climb(1)', '1'), heavy('80 stairs', 'climb(80)', '37889062373143906')], ['Keep only the last two answers.']),
        write('Max path', 'Finish best_sum(nums): the largest sum of numbers you can pick with no two neighbours.', 'def best_sum(nums):\n    return sum(nums)\n',
          'def best_sum(nums):\n    take, skip = 0, 0\n    for x in nums:\n        take, skip = skip + x, max(take, skip)\n    return max(take, skip)',
          [call('classic', 'best_sum([2, 7, 9, 3, 1])', '12'), call('two', 'best_sum([5, 1])', '5'), call('empty', 'best_sum([])', '0')], ['For each number: take it (plus the best that skipped the last) or skip it.']),
      ],
    },
    // Sliding windows
    {
      lesson: [
        slide('A sliding window looks at a run of neighbouring items. When it moves one step, you add the new item and remove the old one instead of starting over.', { kind: 'list', name: 'window of 3', items: ['4', '[2', '7', '1]', '8', '3'] }),
        slide('That turns O(n × k) into O(n): each item enters once and leaves once.', {
          kind: 'trace', code: 'window = 4 + 2 + 7\nbest = window\nwindow += 1 - 4\nwindow += 8 - 2\nbest = max(best, window)',
          steps: [{ line: 1, vars: [['window', '13']] }, { line: 2, vars: [['window', '13'], ['best', '13']] }, { line: 3, vars: [['window', '10']], note: 'Add 1, remove 4.' }, { line: 4, vars: [['window', '16']], note: 'Add 8, remove 2.' }, { line: 5, vars: [['window', '16'], ['best', '16']] }],
        }),
        slide('Some windows grow and shrink: move the right edge out, and pull the left edge in whenever the window breaks a rule.'),
      ],
      more: [
        quiz('Moving the window', 'The window sum is 10. 4 leaves and 6 enters. New sum?', undefined, ['10', '12', '14', '20'], 1, '10 - 4 + 6.'),
        quiz('Cost', 'How many times is each item added in a sliding window sum?', undefined, ['Once', 'k times', 'n times', 'Never'], 0, 'Once in, once out.'),
        quiz('Windows count', 'How many windows of size 3 in 8 items?', undefined, ['3', '5', '6', '8'], 2, 'n - k + 1 = 6.'),
        spot('Wrong item out', 'This window sum drifts. Tap the line.', 'window = sum(nums[:k])\nfor i in range(k, len(nums)):\n    window += nums[i] - nums[i - 1]', 3, 'The item leaving is nums[i - k], not nums[i - 1].'),
        lines('Slide', 'Move a size-k window one step.', ['for i in range(k, len(nums)):', '    window += nums[i] - nums[i - k]', '    best = max(best, window)'], ['    window = sum(nums[i - k:i])'], 'Re-summing each time would be O(n × k).'),
        write('Best window', 'Finish best_window(nums, k): the largest sum of any k neighbours, in O(n).', 'def best_window(nums, k):\n    return max(sum(nums[i:i + k]) for i in range(len(nums) - k + 1))\n',
          'def best_window(nums, k):\n    window = sum(nums[:k])\n    best = window\n    for i in range(k, len(nums)):\n        window += nums[i] - nums[i - k]\n        best = max(best, window)\n    return best',
          [call('small', 'best_window([4, 2, 7, 1, 8, 3], 3)', '16'), heavy('big', 'best_window(list(range(200000)), 50000)', '8749975000')], ['Start with the first window.', 'Add the new item, subtract nums[i - k].']),
        write('Average streak', 'Finish count_hot(temps, k, limit): how many windows of size k have a sum above limit?', 'def count_hot(temps, k, limit):\n    return 0\n',
          'def count_hot(temps, k, limit):\n    window = sum(temps[:k])\n    count = 1 if window > limit else 0\n    for i in range(k, len(temps)):\n        window += temps[i] - temps[i - k]\n        if window > limit:\n            count += 1\n    return count',
          [call('two hot', 'count_hot([5, 9, 1, 8, 7], 2, 13)', '2'), call('none', 'count_hot([1, 1, 1], 2, 5)', '0')], ['Slide the window and count.']),
      ],
    },
  ],
  added: [
    {
      title: 'Heaps',
      lesson: [
        slide('A heap always gives you the SMALLEST item in about log n steps. Python’s heapq turns a list into one.', undefined, 'import heapq\nh = []\nheapq.heappush(h, 5)\nheapq.heappush(h, 2)\nheapq.heappop(h)  # 2'),
        slide('Perfect for "the next most urgent thing": shortest paths, schedules, the k largest numbers.', { kind: 'boxes', boxes: [['heappush', 'O(log n)'], ['heappop', 'O(log n)'], ['h[0]', 'smallest, O(1)']] }),
        slide('For the k LARGEST items, keep a heap of size k and pop the smallest whenever it grows too big.'),
      ],
      tasks: [
        quiz('Smallest first', 'What does this print?', 'import heapq\nh = [7, 3, 9]\nheapq.heapify(h)\nprint(heapq.heappop(h))', ['7', '3', '9', '[3, 7, 9]'], 1, 'A heap pops the smallest.'),
        quiz('Peek', 'Where is the smallest item in a heap list h?', undefined, ['h[-1]', 'h[0]', 'h[len(h) // 2]', 'Anywhere'], 1, 'Always at position 0.'),
        quiz('Cost', 'How long does heappush take?', undefined, ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 1, 'It bubbles up one level at a time.'),
        quiz('Max heap trick', 'heapq only does smallest-first. How do you get the largest first?', undefined, ['sort it', 'push negative numbers', 'use reverse=True', 'it is impossible'], 1, 'Push -x; the smallest -x is the largest x.'),
        spot('Not a heap', 'Tap the line that breaks the heap.', 'import heapq\nh = []\nheapq.heappush(h, 4)\nh.append(1)\nprint(heapq.heappop(h))', 4, 'append skips the heap ordering; use heappush.'),
        lines('k largest', 'Keep the k largest numbers in a heap.', ['for x in nums:', '    heapq.heappush(h, x)', '    if len(h) > k:', '        heapq.heappop(h)'], ['        h.pop()'], 'heappop removes the smallest, leaving the k largest.'),
        write('Kth largest', 'Finish kth_largest(nums, k) using a heap.', 'def kth_largest(nums, k):\n    return nums[0]\n',
          'import heapq\n\ndef kth_largest(nums, k):\n    h = []\n    for x in nums:\n        heapq.heappush(h, x)\n        if len(h) > k:\n            heapq.heappop(h)\n    return h[0]',
          [call('2nd largest', 'kth_largest([3, 9, 1, 7], 2)', '7'), call('largest', 'kth_largest([5, 2], 1)', '5')], ['Keep a heap of size k.', 'The answer is h[0].']),
        write('Merge sorted', 'Finish merge(lists): merge several sorted lists into one sorted list.', 'def merge(lists):\n    return []\n', 'import heapq\n\ndef merge(lists):\n    return list(heapq.merge(*lists))',
          [call('three lists', 'merge([[1, 4], [2, 5], [3]])', '[1, 2, 3, 4, 5]')], ['heapq.merge does it lazily.']),
        write('Running smallest', 'Finish smallest_so_far(nums): after each number, record the smallest seen. Return the list.', 'def smallest_so_far(nums):\n    return nums\n',
          'def smallest_so_far(nums):\n    out, best = [], None\n    for x in nums:\n        best = x if best is None or x < best else best\n        out.append(best)\n    return out', [call('drops', 'smallest_so_far([5, 3, 4, 1])', '[5, 3, 3, 1]')], ['Track the best so far.']),
        write('Cheapest k', 'Finish cheapest(prices, k): the sum of the k smallest prices.', 'def cheapest(prices, k):\n    return 0\n', 'import heapq\n\ndef cheapest(prices, k):\n    return sum(heapq.nsmallest(k, prices))',
          [call('two cheapest', 'cheapest([9, 2, 7, 3], 2)', '5')], ['heapq.nsmallest(k, prices)']),
      ],
    },
    {
      title: 'Two pointers',
      lesson: [
        slide('Two pointers walk through a list from both ends (or at two speeds). On a sorted list they find pairs in O(n) instead of O(n²).', { kind: 'list', name: 'left → … ← right', items: ['1', '3', '4', '6', '8', '11'], highlight: 0 }),
        slide('Looking for two numbers that add to a target: if the sum is too small, move left right; too big, move right left.', {
          kind: 'trace', code: 'nums = [1, 3, 4, 6, 8]\nl, r = 0, 4\n# 1 + 8 = 9 < 10\nl += 1\n# 3 + 8 = 11 > 10\nr -= 1',
          steps: [{ line: 2, vars: [['l', '0'], ['r', '4']] }, { line: 4, vars: [['l', '1'], ['r', '4']], note: 'Too small: move left.' }, { line: 6, vars: [['l', '1'], ['r', '3']], note: 'Too big: move right. 3 + 6 = 9…' }],
        }),
        slide('Each step throws away one item for good, so the whole thing takes at most n steps.'),
      ],
      tasks: [
        quiz('Too small', 'Sorted list, sum is below the target. Which pointer moves?', undefined, ['left moves right', 'right moves left', 'both', 'neither'], 0, 'A bigger left value raises the sum.'),
        quiz('Needs sorting', 'The pair-sum trick needs the list to be…', undefined, ['sorted', 'short', 'unique', 'reversed'], 0, 'Moving a pointer must change the sum in a known direction.'),
        quiz('Palindrome', 'Checking a palindrome with two pointers compares…', undefined, ['neighbours', 'the ends, moving inwards', 'every pair', 'only the middle'], 1, 'First with last, second with second-last…'),
        spot('Pointers cross', 'This loop can read the same item twice. Tap the line.', 'l, r = 0, len(nums) - 1\nwhile l <= r:\n    s = nums[l] + nums[r]', 2, 'For a pair you need two different items: while l < r.'),
        lines('Pair sum', 'Move the right pointer.', ['if s == target:', '    return True', 'elif s < target:', '    l += 1', 'else:', '    r -= 1'], ['    r += 1'], 'Too big: bring r down.'),
        write('Pair sum', 'Finish has_pair(nums, target) for a SORTED list in O(n).', 'def has_pair(nums, target):\n    return False\n',
          'def has_pair(nums, target):\n    l, r = 0, len(nums) - 1\n    while l < r:\n        s = nums[l] + nums[r]\n        if s == target:\n            return True\n        if s < target:\n            l += 1\n        else:\n            r -= 1\n    return False',
          [call('found', 'has_pair([1, 3, 4, 6, 8], 10)', 'True'), call('missing', 'has_pair([1, 2, 5], 10)', 'False'), heavy('big', 'has_pair(list(range(0, 400000, 2)), 3)', 'False')], ['l < r, move by comparing.']),
        write('Is palindrome', 'Finish is_pal(s) with two pointers.', 'def is_pal(s):\n    return False\n',
          'def is_pal(s):\n    l, r = 0, len(s) - 1\n    while l < r:\n        if s[l] != s[r]:\n            return False\n        l += 1\n        r -= 1\n    return True', [call('racecar', 'is_pal("racecar")', 'True'), call('abca', 'is_pal("abca")', 'False'), call('empty', 'is_pal("")', 'True')], ['Compare ends, move inwards.']),
        write('Remove duplicates', 'Finish dedupe(nums) for a sorted list: return a new list with each value once.', 'def dedupe(nums):\n    return nums\n',
          'def dedupe(nums):\n    out = []\n    for x in nums:\n        if not out or out[-1] != x:\n            out.append(x)\n    return out', [call('repeats', 'dedupe([1, 1, 2, 3, 3])', '[1, 2, 3]'), call('empty', 'dedupe([])', '[]')], ['Compare with the last kept value.']),
        write('Squares sorted', 'Finish sorted_squares(nums): nums is sorted (may include negatives); return the squares sorted, in O(n).', 'def sorted_squares(nums):\n    return [x * x for x in nums]\n',
          'def sorted_squares(nums):\n    out = [0] * len(nums)\n    l, r = 0, len(nums) - 1\n    for i in range(len(nums) - 1, -1, -1):\n        if abs(nums[l]) > abs(nums[r]):\n            out[i] = nums[l] * nums[l]\n            l += 1\n        else:\n            out[i] = nums[r] * nums[r]\n            r -= 1\n    return out',
          [call('negatives', 'sorted_squares([-4, -1, 0, 3])', '[0, 1, 9, 16]')], ['The biggest square is at one of the ends.', 'Fill the answer from the back.']),
        write('Container', 'Finish most_water(h): pick two walls; water = min height × distance. Return the most, in O(n).', 'def most_water(h):\n    return 0\n',
          'def most_water(h):\n    l, r, best = 0, len(h) - 1, 0\n    while l < r:\n        best = max(best, min(h[l], h[r]) * (r - l))\n        if h[l] < h[r]:\n            l += 1\n        else:\n            r -= 1\n    return best',
          [call('classic', 'most_water([1, 8, 6, 2, 5, 4, 8, 3, 7])', '49')], ['Move the shorter wall inwards.']),
      ],
    },
    {
      title: 'Graph shortcuts',
      lesson: [
        slide('When roads have different lengths, the fewest steps is not always the shortest route. Dijkstra’s algorithm uses a heap to always grow the closest node next.', { kind: 'boxes', boxes: [['A→B', '4'], ['A→C', '1'], ['C→B', '2']] }),
        slide('Here A→C→B costs 3, cheaper than A→B at 4, even though it has more steps.', { kind: 'branch', test: 'dist[C] + 2 < dist[B]', yes: 'update B to 3', no: 'keep B at 4', result: true }),
        slide('Union-find quickly answers "are these two in the same group?" by pointing every member at a leader.'),
      ],
      tasks: [
        quiz('Weighted', 'Breadth-first search finds the shortest route when…', undefined, ['all edges have the same length', 'edges have different lengths', 'the graph is a tree only', 'never'], 0, 'With different lengths you need Dijkstra.'),
        quiz('Dijkstra picks', 'Dijkstra always expands…', undefined, ['the newest node', 'the closest unfinished node', 'a random node', 'the furthest node'], 1, 'That is why it uses a heap.'),
        quiz('Negative', 'Dijkstra can give wrong answers when…', undefined, ['there are loops', 'an edge has negative length', 'the graph is big', 'there is one node'], 1, 'It assumes paths only get longer.'),
        quiz('Union-find', 'What does find(x) return in union-find?', undefined, ['x’s neighbours', 'the leader of x’s group', 'the size of the graph', 'True or False'], 1, 'Two items are in the same group when they share a leader.'),
        spot('Stale entries', 'This Dijkstra does extra work on old heap entries. Tap where to skip them.', 'while heap:\n    d, node = heapq.heappop(heap)\n    for nxt, w in graph[node]:\n        relax(nxt, d + w)', 3, 'Skip when d > dist[node]: that entry is out of date.'),
        lines('Relax', 'Update a neighbour if this route is shorter.', ['nd = d + w', 'if nd < dist[nxt]:', '    dist[nxt] = nd', '    heapq.heappush(heap, (nd, nxt))'], ['    dist[nxt] = d'], 'Push the new distance so it is explored.'),
        write('Shortest', 'Finish shortest(graph, a, b): graph maps node → list of (neighbour, length). Return the shortest distance.', 'def shortest(graph, a, b):\n    return 0\n',
          'import heapq\n\ndef shortest(graph, a, b):\n    dist = {a: 0}\n    heap = [(0, a)]\n    while heap:\n        d, node = heapq.heappop(heap)\n        if node == b:\n            return d\n        if d > dist.get(node, float("inf")):\n            continue\n        for nxt, w in graph[node]:\n            nd = d + w\n            if nd < dist.get(nxt, float("inf")):\n                dist[nxt] = nd\n                heapq.heappush(heap, (nd, nxt))\n    return -1',
          [call('detour wins', 'shortest({"A": [("B", 4), ("C", 1)], "C": [("B", 2)], "B": []}, "A", "B")', '3'), call('unreachable', 'shortest({"A": [], "B": []}, "A", "B")', '-1')], ['Heap of (distance, node).', 'Skip out-of-date entries.']),
        write('Groups', 'Finish groups(n, pairs): n people, pairs are friendships. How many separate friend groups?', 'def groups(n, pairs):\n    return n\n',
          'def groups(n, pairs):\n    parent = list(range(n))\n    def find(x):\n        while parent[x] != x:\n            parent[x] = parent[parent[x]]\n            x = parent[x]\n        return x\n    for a, b in pairs:\n        parent[find(a)] = find(b)\n    return len({find(i) for i in range(n)})',
          [call('two groups', 'groups(5, [(0, 1), (1, 2), (3, 4)])', '2'), call('alone', 'groups(3, [])', '3')], ['Union-find: join the leaders.', 'Count distinct leaders.']),
        write('Grid steps', 'Finish steps(grid): fewest moves from top-left to bottom-right through "." cells ("#" is a wall). -1 if impossible.', 'def steps(grid):\n    return 0\n',
          'from collections import deque\n\ndef steps(grid):\n    h, w = len(grid), len(grid[0])\n    q = deque([(0, 0, 0)])\n    seen = {(0, 0)}\n    while q:\n        r, c, d = q.popleft()\n        if (r, c) == (h - 1, w - 1):\n            return d\n        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < h and 0 <= nc < w and grid[nr][nc] == "." and (nr, nc) not in seen:\n                seen.add((nr, nc))\n                q.append((nr, nc, d + 1))\n    return -1',
          [call('open', 'steps(["...", "...", "..."])', '4'), call('wall', 'steps([".#", "#."])', '-1')], ['Breadth-first search over cells.']),
        write('Cheapest flight', 'Finish cheapest_cost(edges, n, src, dst): edges are (from, to, price) for nodes 0..n-1. Return the cheapest total or -1.', 'def cheapest_cost(edges, n, src, dst):\n    return -1\n',
          'import heapq\n\ndef cheapest_cost(edges, n, src, dst):\n    graph = [[] for _ in range(n)]\n    for a, b, w in edges:\n        graph[a].append((b, w))\n    dist = [float("inf")] * n\n    dist[src] = 0\n    heap = [(0, src)]\n    while heap:\n        d, u = heapq.heappop(heap)\n        if d > dist[u]:\n            continue\n        for v, w in graph[u]:\n            if d + w < dist[v]:\n                dist[v] = d + w\n                heapq.heappush(heap, (dist[v], v))\n    return dist[dst] if dist[dst] != float("inf") else -1',
          [call('via 1', 'cheapest_cost([(0, 1, 100), (1, 2, 100), (0, 2, 500)], 3, 0, 2)', '200')], ['Dijkstra over a list of lists.']),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Time-Limit Titan only falls to fast code: the last test has 150,000 numbers.'),
      slide('Only remainders matter. (a + b) is divisible by k exactly when the remainders add up to 0 or to k.', { kind: 'boxes', boxes: [['7 % 3', '1'], ['5 % 3', '2'], ['1 + 2', '3 → divisible']] }),
      slide('Count each remainder as you go. A new number with remainder r pairs with every earlier one with remainder (k - r) % k. One pass: O(n).'),
    ],
    warmups: [
      quiz('Warm-up: remainder', 'What is 14 % 5?', undefined, ['2', '4', '9', '0'], 1, '14 = 2 × 5 + 4.'),
      quiz('Warm-up: partner', 'k = 5, r = 2. Which remainder makes a divisible pair?', undefined, ['2', '3', '5', '0'], 1, '(5 - 2) % 5 = 3.'),
      quiz('Warm-up: zero partner', 'k = 5, r = 0. Which remainder pairs with it?', undefined, ['5', '0', '1', 'none'], 1, '(5 - 0) % 5 = 0.'),
      quiz('Warm-up: pairs', 'How many pairs can 4 items make?', undefined, ['4', '6', '8', '16'], 1, '4 × 3 / 2.'),
      quiz('Warm-up: too slow', '150,000 numbers with two nested loops is about…', undefined, ['150 thousand steps', '11 billion steps', '22 steps', '1 million steps'], 1, 'n²/2 ≈ 11.25 billion.'),
      spot('Warm-up: counted too early', 'This counts a number with itself. Tap the line in the wrong place.', 'for x in nums:\n    r = x % k\n    seen[r] += 1\n    total += seen[(k - r) % k]', 3, 'Count the partners first, then add this number to seen.'),
      lines('Warm-up: remainders', 'Count how many numbers have each remainder.', ['seen = [0] * k', 'for x in nums:', '    seen[x % k] += 1'], ['seen = [0] * len(nums)'], 'One bucket per remainder.'),
      write('Warm-up: divisible pairs (small)', 'Finish pairs_div(nums, k): count pairs i < j with (nums[i] + nums[j]) % k == 0. Lists are tiny here.', 'def pairs_div(nums, k):\n    return 0\n',
        'def pairs_div(nums, k):\n    total = 0\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if (nums[i] + nums[j]) % k == 0:\n                total += 1\n    return total', [call('small', 'pairs_div([1, 2, 3, 4, 5], 3)', '4')], ['Two loops are fine for tiny lists.']),
      write('Warm-up: remainder counts', 'Finish rem_counts(nums, k): return the list of counts per remainder.', 'def rem_counts(nums, k):\n    return []\n', 'def rem_counts(nums, k):\n    seen = [0] * k\n    for x in nums:\n        seen[x % k] += 1\n    return seen',
        [call('k = 3', 'rem_counts([1, 2, 3, 4, 5], 3)', '[1, 2, 2]')], ['[0] * k, then add one per number.']),
    ],
  },
};
