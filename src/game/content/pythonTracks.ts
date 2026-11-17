import { defineRoadmap } from './types.ts';

// ─────────────────────── Intermediate: algorithms & syntax ───────────────────────

export const pythonIntermediate = defineRoadmap(
  'python', 'intermediate', 'Python Problem Solving',
  'Functions, strings, dictionaries and your first classic algorithms.',
  [
    {
      title: 'Strings and slices',
      tasks: [
        {
          title: 'Slicing',
          teach: { text: 'text[a:b] takes a piece from position a up to (not including) b. text[::-1] walks backwards, which reverses it.', code: 'word = "python"\nword[0:2]   # "py"\nword[::-1]  # "nohtyp"' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 's = "bitborne"\nprint(s[3:6])',
            options: ['tbo', 'bor', 'bor n', 'itb'], answer: 1,
            explain: 'Positions 3, 4 and 5 are b, o, r. The end position 6 is not included.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'count_vowels should count a, e, i, o, u. Tap the broken line.',
            code: 'def count_vowels(text):\n    count = 0\n    for ch in text:\n        if ch in "aeiou":\n            count = 1\n    return count',
            bugLine: 5, explain: 'count = 1 resets the counter every time instead of adding to it. It needs count += 1.',
          },
        },
        {
          title: 'Palindromes',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Write is_palindrome(text). It returns True when the text reads the same forwards and backwards, ignoring upper/lower case and spaces.',
            starter: 'def is_palindrome(text):\n    pass\n',
            solution: 'def is_palindrome(text):\n    clean = text.lower().replace(" ", "")\n    return clean == clean[::-1]',
            tests: [
              { label: 'level', append: 'print(is_palindrome("level"))', expect: 'True' },
              { label: 'Never odd or even', append: 'print(is_palindrome("Never odd or even"))', expect: 'True' },
              { label: 'python', append: 'print(is_palindrome("python"))', expect: 'False' },
              { label: 'empty text', append: 'print(is_palindrome(""))', expect: 'True' },
            ],
            hints: ['Clean the text first: .lower() and .replace(" ", "").', 'Compare the cleaned text with its reverse, clean[::-1].'],
          },
        },
      ],
    },
    {
      title: 'Dictionaries',
      tasks: [
        {
          title: 'Keys and values',
          teach: { text: 'A dictionary maps keys to values. d.get(key, default) reads a key without crashing when it is missing.', code: 'stock = {"apple": 3}\nstock.get("pear", 0)  # 0' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'seen = {}\nfor ch in "aba":\n    seen[ch] = seen.get(ch, 0) + 1\nprint(seen["a"])',
            options: ['1', '2', '3', 'KeyError'], answer: 1,
            explain: '"a" appears twice. get(ch, 0) starts each new letter at 0, then 1 is added per sighting.',
          },
        },
        {
          title: 'Build a counter',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Count how many times each word appears in words.',
            tiles: ['counts = {}', 'for w in words:', '    counts[w] = counts.get(w, 0) + 1', '    counts[w] = 1', 'counts = []'],
            solution: ['counts = {}', 'for w in words:', '    counts[w] = counts.get(w, 0) + 1'],
            explain: 'Start with an empty dictionary, then add one to each word’s count as you meet it.',
          },
        },
        {
          title: 'Most common word',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Write most_common(text). It returns the word that appears most often (lower-cased). If there is a tie, return the one that appears first.',
            starter: 'def most_common(text):\n    words = text.lower().split()\n    pass\n',
            solution: 'def most_common(text):\n    words = text.lower().split()\n    counts = {}\n    for w in words:\n        counts[w] = counts.get(w, 0) + 1\n    best = words[0]\n    for w in words:\n        if counts[w] > counts[best]:\n            best = w\n    return best',
            tests: [
              { label: 'simple', append: 'print(most_common("the cat and the hat"))', expect: 'the' },
              { label: 'case-insensitive', append: 'print(most_common("Go go STOP go stop"))', expect: 'go' },
              { label: 'tie goes to the first', append: 'print(most_common("red blue blue red"))', expect: 'red' },
            ],
            hints: ['Count every word into a dictionary first.', 'Then walk the words in order, keeping the one with the highest count. Use > (not >=) so ties keep the earlier word.'],
          },
        },
      ],
    },
    {
      title: 'Searching',
      tasks: [
        {
          title: 'Halving the problem',
          teach: { text: 'Binary search finds a value in a SORTED list by checking the middle and throwing away the half that cannot contain it. Each step halves the work.' },
          content: {
            type: 'quiz', prompt: 'A sorted list has 1,000,000 items. Roughly how many checks does binary search need at most?',
            options: ['About 20', 'About 1,000', 'About 500,000', '1,000,000'], answer: 0,
            explain: 'Halving 1,000,000 twenty times gets down to 1 (2 to the power 20 is about a million).',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This binary search loops forever on some inputs. Tap the broken line.',
            code: 'def search(nums, target):\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            lo = mid\n        else:\n            hi = mid - 1\n    return -1',
            bugLine: 8, explain: 'lo = mid never moves past mid, so the range can stop shrinking. It must be lo = mid + 1.',
          },
        },
        {
          title: 'Write binary search',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Write search(nums, target) for a sorted list. Return the position of target, or -1 when it is not there.',
            starter: 'def search(nums, target):\n    lo, hi = 0, len(nums) - 1\n    pass\n',
            solution: 'def search(nums, target):\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1',
            tests: [
              { label: 'found in the middle', append: 'print(search([1, 3, 5, 7, 9], 7))', expect: '3' },
              { label: 'first item', append: 'print(search([1, 3, 5, 7, 9], 1))', expect: '0' },
              { label: 'missing', append: 'print(search([1, 3, 5, 7, 9], 4))', expect: '-1' },
              { label: 'empty list', append: 'print(search([], 4))', expect: '-1' },
              { label: 'big list', heavy: true, append: 'print(search(list(range(0, 200000, 2)), 123456))', expect: '61728' },
            ],
            hints: ['Loop while lo <= hi and look at the middle position.', 'Move lo to mid + 1 or hi to mid - 1, never to mid itself.'],
          },
        },
      ],
    },
    {
      title: 'Boss: the Bracket Beast',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'code',
            prompt: 'balanced(text) should return True when every bracket ( [ { is closed by the right partner in the right order. The beast broke it in three places.',
            starter: 'def balanced(text):\n    pairs = {")": "(", "]": "[", "}": "{"}\n    stack = []\n    for ch in text:\n        if ch in "([{":\n            stack.append(ch)\n        elif ch in pairs:\n            if stack.pop() != pairs[ch]:\n                return False\n    return True\n',
            solution: 'def balanced(text):\n    pairs = {")": "(", "]": "[", "}": "{"}\n    stack = []\n    for ch in text:\n        if ch in "([{":\n            stack.append(ch)\n        elif ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n    return not stack',
            tests: [
              { label: 'nested brackets', append: 'print(balanced("{[()]}"))', expect: 'True' },
              { label: 'wrong partner', append: 'print(balanced("(]"))', expect: 'False' },
              { label: 'closing with nothing open', append: 'print(balanced("())"))', expect: 'False' },
              { label: 'left open', append: 'print(balanced("(("))', expect: 'False' },
              { label: 'other characters are ignored', append: 'print(balanced("print(a[0])"))', expect: 'True' },
            ],
            hints: ['What happens on ")" when the stack is empty?', 'At the end, anything still on the stack was never closed.'],
          },
        },
      ],
    },
  ],
);

// ─────────────────────── Advanced: data structures & OOP ───────────────────────

export const pythonAdvanced = defineRoadmap(
  'python', 'advanced', 'Python Data Structures & OOP',
  'Design classes, build stacks, queues and linked lists, and walk graphs.',
  [
    {
      title: 'Classes',
      tasks: [
        {
          title: 'State and behaviour',
          teach: { text: 'A class bundles data (attributes) with the functions that work on it (methods). __init__ sets up each new object; self is the object itself.', code: 'class Counter:\n    def __init__(self):\n        self.n = 0\n    def tick(self):\n        self.n += 1' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'class Dog:\n    tricks = []\n    def learn(self, t):\n        self.tricks.append(t)\n\na, b = Dog(), Dog()\na.learn("sit")\nprint(len(b.tricks))',
            options: ['0', '1', '2', 'An error'], answer: 1,
            explain: 'tricks is defined on the class, so every Dog shares ONE list. Create it in __init__ (self.tricks = []) to give each dog its own.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'Each account should keep its own balance. Tap the broken line.',
            code: 'class Account:\n    def __init__(self, owner):\n        self.owner = owner\n        balance = 0\n\n    def deposit(self, amount):\n        self.balance += amount',
            bugLine: 4, explain: 'balance = 0 creates a local variable that vanishes when __init__ ends. It must be self.balance = 0.',
          },
        },
        {
          title: 'A stack class',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Write a Stack class with push(x), pop() (returns the top item, or None when empty), peek() (same, without removing) and __len__.',
            starter: 'class Stack:\n    def __init__(self):\n        self.items = []\n',
            solution: 'class Stack:\n    def __init__(self):\n        self.items = []\n\n    def push(self, x):\n        self.items.append(x)\n\n    def pop(self):\n        return self.items.pop() if self.items else None\n\n    def peek(self):\n        return self.items[-1] if self.items else None\n\n    def __len__(self):\n        return len(self.items)',
            tests: [
              { label: 'last in, first out', append: 's = Stack()\ns.push(1); s.push(2); s.push(3)\nprint(s.pop(), s.pop(), len(s))', expect: '3 2 1' },
              { label: 'peek does not remove', append: 's = Stack()\ns.push("a")\nprint(s.peek(), len(s))', expect: 'a 1' },
              { label: 'empty stack', append: 's = Stack()\nprint(s.pop(), s.peek(), len(s))', expect: 'None None 0' },
            ],
            hints: ['A list already works as a stack: append() and pop().', 'Guard pop and peek with "if self.items".'],
          },
        },
      ],
    },
    {
      title: 'Linked lists',
      tasks: [
        {
          title: 'Nodes and pointers',
          teach: { text: 'A linked list is a chain of nodes. Each node holds a value and a reference to the next node; the last one points to None.', code: 'class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next' },
          content: {
            type: 'quiz', prompt: 'Which operation is faster on a linked list than on a Python list (array)?',
            options: ['Reading item number 500', 'Inserting at the front', 'Sorting', 'Finding the length'], answer: 1,
            explain: 'Inserting at the front only re-points one reference. An array has to shift every item along.',
          },
        },
        {
          title: 'Walk the chain',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Count the nodes in a linked list starting at head.',
            tiles: ['count = 0', 'node = head', 'while node:', '    count += 1', '    node = node.next', '    node = head'],
            solution: ['count = 0', 'node = head', 'while node:', '    count += 1', '    node = node.next'],
            alt: [['node = head', 'count = 0', 'while node:', '    count += 1', '    node = node.next'], ['count = 0', 'node = head', 'while node:', '    node = node.next', '    count += 1'], ['node = head', 'count = 0', 'while node:', '    node = node.next', '    count += 1']],
            explain: 'Follow .next until you fall off the end (None), counting each stop.',
          },
        },
        {
          title: 'Reverse a linked list',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Write reverse(head). It reverses the list in place and returns the new head.',
            starter: 'class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\ndef reverse(head):\n    pass\n',
            solution: 'class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\ndef reverse(head):\n    prev = None\n    while head:\n        head.next, prev, head = prev, head, head.next\n    return prev',
            tests: [
              { label: 'three nodes', append: 'h = reverse(Node(1, Node(2, Node(3))))\nout = []\nwhile h:\n    out.append(h.value)\n    h = h.next\nprint(out)', expect: '[3, 2, 1]' },
              { label: 'one node', append: 'h = reverse(Node(7))\nprint(h.value, h.next)', expect: '7 None' },
              { label: 'empty list', append: 'print(reverse(None))', expect: 'None' },
            ],
            hints: ['Keep three things: the previous node, the current node and the next one.', 'For each node, point its .next back at the previous node, then step forward.'],
          },
        },
      ],
    },
    {
      title: 'Graphs',
      tasks: [
        {
          title: 'Breadth first',
          teach: { text: 'Breadth-first search explores a graph level by level using a queue. Because it reaches near nodes first, it finds the fewest-steps path.', code: 'from collections import deque\nq = deque([start])\nq.popleft()  # take from the front' },
          content: {
            type: 'quiz', prompt: 'BFS uses a queue. What happens if you swap it for a stack?',
            options: ['Nothing changes', 'It becomes depth-first search', 'It visits nodes twice', 'It stops working'], answer: 1,
            explain: 'A stack hands back the newest node first, so the search dives deep before going wide. That is DFS.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This BFS never finishes on a graph with a cycle. Tap the broken line.',
            code: 'def reachable(graph, start):\n    seen = {start}\n    queue = [start]\n    while queue:\n        node = queue.pop(0)\n        for nxt in graph[node]:\n            queue.append(nxt)\n    return seen',
            bugLine: 7, explain: 'Neighbours are queued without checking or updating seen, so a cycle queues the same nodes forever. Only append when nxt is not in seen, and add it to seen.',
          },
        },
        {
          title: 'Shortest path length',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Write steps(graph, start, goal). graph maps each node to a list of neighbours. Return the fewest edges from start to goal, or -1 if there is no path.',
            starter: 'from collections import deque\n\ndef steps(graph, start, goal):\n    pass\n',
            solution: 'from collections import deque\n\ndef steps(graph, start, goal):\n    seen = {start}\n    queue = deque([(start, 0)])\n    while queue:\n        node, dist = queue.popleft()\n        if node == goal:\n            return dist\n        for nxt in graph.get(node, []):\n            if nxt not in seen:\n                seen.add(nxt)\n                queue.append((nxt, dist + 1))\n    return -1',
            tests: [
              { label: 'two hops', append: 'g = {"a": ["b", "c"], "b": ["d"], "c": ["d"], "d": []}\nprint(steps(g, "a", "d"))', expect: '2' },
              { label: 'start is the goal', append: 'g = {"a": ["b"], "b": []}\nprint(steps(g, "a", "a"))', expect: '0' },
              { label: 'no path', append: 'g = {"a": ["b"], "b": [], "z": []}\nprint(steps(g, "a", "z"))', expect: '-1' },
              { label: 'cycle', append: 'g = {1: [2], 2: [3], 3: [1, 4], 4: []}\nprint(steps(g, 1, 4))', expect: '3' },
            ],
            hints: ['Queue pairs of (node, distance).', 'Mark a node as seen when you queue it, not when you take it out.'],
          },
        },
      ],
    },
    {
      title: 'Boss: the Cache Crawler',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'code',
            prompt: 'LRUCache(capacity) keeps the most recently USED items. get(key) returns the value or -1 and counts as a use. put(key, value) adds or updates, evicting the least recently used item when full. The crawler left three bugs.',
            starter: 'from collections import OrderedDict\n\nclass LRUCache:\n    def __init__(self, capacity):\n        self.capacity = capacity\n        self.data = OrderedDict()\n\n    def get(self, key):\n        if key not in self.data:\n            return -1\n        return self.data[key]\n\n    def put(self, key, value):\n        self.data[key] = value\n        if len(self.data) >= self.capacity:\n            self.data.popitem(last=True)\n',
            solution: 'from collections import OrderedDict\n\nclass LRUCache:\n    def __init__(self, capacity):\n        self.capacity = capacity\n        self.data = OrderedDict()\n\n    def get(self, key):\n        if key not in self.data:\n            return -1\n        self.data.move_to_end(key)\n        return self.data[key]\n\n    def put(self, key, value):\n        self.data[key] = value\n        self.data.move_to_end(key)\n        if len(self.data) > self.capacity:\n            self.data.popitem(last=False)',
            tests: [
              { label: 'stores up to capacity', append: 'c = LRUCache(2)\nc.put("a", 1); c.put("b", 2)\nprint(c.get("a"), c.get("b"))', expect: '1 2' },
              { label: 'evicts the oldest', append: 'c = LRUCache(2)\nc.put("a", 1); c.put("b", 2); c.put("c", 3)\nprint(c.get("a"), c.get("b"), c.get("c"))', expect: '-1 2 3' },
              { label: 'get counts as a use', append: 'c = LRUCache(2)\nc.put("a", 1); c.put("b", 2)\nc.get("a")\nc.put("c", 3)\nprint(c.get("a"), c.get("b"), c.get("c"))', expect: '1 -1 3' },
              { label: 'updating counts as a use', append: 'c = LRUCache(2)\nc.put("a", 1); c.put("b", 2)\nc.put("a", 9)\nc.put("c", 3)\nprint(c.get("a"), c.get("b"))', expect: '9 -1' },
            ],
            hints: ['The cache may hold exactly `capacity` items. Check the comparison.', 'popitem(last=True) removes the NEWEST item.', 'A get must move the key to the "recent" end: move_to_end(key).'],
          },
        },
      ],
    },
  ],
);

// ─────────────────────── Master: optimisation & competitive programming ───────────────────────

export const pythonMaster = defineRoadmap(
  'python', 'master', 'Python Optimisation Arena',
  'Think in complexity. Turn slow brute force into fast solutions that survive big inputs.',
  [
    {
      title: 'Complexity',
      tasks: [
        {
          title: 'Count the work',
          teach: { text: 'Big-O describes how the work grows as the input grows. Two nested loops over n items do about n × n steps: O(n²). A dictionary or set lookup is O(1) on average.' },
          content: {
            type: 'quiz', prompt: 'n is 100,000. Which approach finishes in well under a second?', code: '# A\nfor x in nums:\n    if x in other_list: ...\n\n# B\nlookup = set(other_list)\nfor x in nums:\n    if x in lookup: ...',
            options: ['A only', 'B only', 'Both', 'Neither'], answer: 1,
            explain: '"in" on a list scans it: A is O(n²), about 10 billion steps. A set lookup is O(1), so B is O(n).',
          },
        },
        {
          title: 'Spot the slow line',
          content: {
            type: 'spot', prompt: 'This runs in O(n²) for no reason. Tap the line that causes it.',
            code: 'def unique_in_order(items):\n    seen = []\n    out = []\n    for x in items:\n        if x not in seen:\n            seen.append(x)\n            out.append(x)\n    return out',
            bugLine: 2, explain: 'seen is a list, so "x not in seen" scans it every time. Making it a set (seen = set(), seen.add(x)) turns the whole function into O(n).',
          },
        },
        {
          title: 'Two sum, fast',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Write two_sum(nums, target). Return the positions [i, j] (i < j) of the two numbers that add up to target. The tests include 200,000 numbers, so the obvious double loop will time out.',
            starter: 'def two_sum(nums, target):\n    pass\n',
            solution: 'def two_sum(nums, target):\n    seen = {}\n    for j, x in enumerate(nums):\n        if target - x in seen:\n            return [seen[target - x], j]\n        seen[x] = j\n    return []',
            tests: [
              { label: 'small', append: 'print(two_sum([2, 7, 11, 15], 9))', expect: '[0, 1]' },
              { label: 'same value twice', append: 'print(two_sum([3, 3], 6))', expect: '[0, 1]' },
              { label: '200,000 numbers', heavy: true, append: 'big = list(range(200000))\nprint(two_sum(big, 399997))', expect: '[199998, 199999]' },
            ],
            hints: ['For each number x, you need to know whether target - x was seen earlier.', 'Store number → position in a dictionary as you go.'],
          },
        },
      ],
    },
    {
      title: 'Dynamic programming',
      tasks: [
        {
          title: 'Do not repeat work',
          teach: { text: 'When a problem breaks into overlapping sub-problems, solve each one once and remember the answer. That turns exponential time into linear time.', code: 'from functools import lru_cache\n\n@lru_cache(None)\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)' },
          content: {
            type: 'quiz', prompt: 'Plain recursive fib(n) calls itself twice per step. Roughly how does its running time grow?',
            options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'], answer: 3,
            explain: 'Each call branches into two more, so the call tree roughly doubles at every level. Memoising brings it down to O(n).',
          },
        },
        {
          title: 'Bottom-up',
          content: {
            type: 'blocks', mode: 'line', prompt: 'Count the ways to climb n stairs taking 1 or 2 steps at a time, using O(1) memory.',
            tiles: ['a, b = 1, 1', 'for _ in range(n):', '    a, b = b, a + b', 'return a', '    a, b = a + b, b', 'return b'],
            solution: ['a, b = 1, 1', 'for _ in range(n):', '    a, b = b, a + b', 'return a'],
            explain: 'ways(n) = ways(n-1) + ways(n-2). You only ever need the last two answers, so two variables are enough.',
          },
        },
        {
          title: 'Fewest coins',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Write min_coins(coins, amount): the fewest coins needed to make amount (each coin can be used any number of times), or -1 if it cannot be made. Greedy "biggest coin first" gives wrong answers here.',
            starter: 'def min_coins(coins, amount):\n    pass\n',
            solution: 'def min_coins(coins, amount):\n    INF = float("inf")\n    best = [0] + [INF] * amount\n    for a in range(1, amount + 1):\n        for c in coins:\n            if c <= a and best[a - c] + 1 < best[a]:\n                best[a] = best[a - c] + 1\n    return best[amount] if best[amount] != INF else -1',
            tests: [
              { label: 'classic', append: 'print(min_coins([1, 2, 5], 11))', expect: '3' },
              { label: 'greedy fails here', append: 'print(min_coins([1, 3, 4], 6))', expect: '2' },
              { label: 'impossible', append: 'print(min_coins([2], 3))', expect: '-1' },
              { label: 'zero', append: 'print(min_coins([1], 0))', expect: '0' },
              { label: 'large amount', heavy: true, append: 'print(min_coins([1, 7, 13, 29], 9999))', expect: '347' },
            ],
            hints: ['Let best[a] be the fewest coins for amount a. best[0] is 0.', 'best[a] = 1 + the smallest best[a - c] over every coin c that fits.'],
          },
        },
      ],
    },
    {
      title: 'Sliding windows',
      tasks: [
        {
          title: 'Reuse the previous answer',
          teach: { text: 'For "best stretch of k items" problems, do not re-add every window. Slide it: add the item entering on the right and subtract the one leaving on the left.' },
          content: {
            type: 'quiz', prompt: 'You need the largest sum of any k consecutive items in a list of n. What is the best achievable running time?',
            options: ['O(n × k)', 'O(n)', 'O(n log n)', 'O(k)'], answer: 1,
            explain: 'Each slide is one addition and one subtraction, so the whole pass is O(n) regardless of k.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This sliding window gives wrong sums. Tap the broken line.',
            code: 'def best_window(nums, k):\n    window = sum(nums[:k])\n    best = window\n    for i in range(k, len(nums)):\n        window += nums[i] - nums[i - 1]\n        best = max(best, window)\n    return best',
            bugLine: 5, explain: 'The item leaving the window is k positions back, nums[i - k], not the neighbour nums[i - 1].',
          },
        },
        {
          title: 'Longest run without repeats',
          kind: 'challenge',
          content: {
            type: 'code', prompt: 'Write longest_unique(s): the length of the longest stretch of s with no repeated character. The tests include a 300,000-character string.',
            starter: 'def longest_unique(s):\n    pass\n',
            solution: 'def longest_unique(s):\n    last = {}\n    start = best = 0\n    for i, ch in enumerate(s):\n        if ch in last and last[ch] >= start:\n            start = last[ch] + 1\n        last[ch] = i\n        best = max(best, i - start + 1)\n    return best',
            tests: [
              { label: 'abcabcbb', append: 'print(longest_unique("abcabcbb"))', expect: '3' },
              { label: 'all the same', append: 'print(longest_unique("bbbbb"))', expect: '1' },
              { label: 'pwwkew', append: 'print(longest_unique("pwwkew"))', expect: '3' },
              { label: 'empty', append: 'print(longest_unique(""))', expect: '0' },
              { label: '300,000 characters', heavy: true, append: 'print(longest_unique("abcdefghij" * 30000))', expect: '10' },
            ],
            hints: ['Keep the start of the current window and the last position of each character.', 'When a character repeats inside the window, jump the start to just after its previous position.'],
          },
        },
      ],
    },
    {
      title: 'Boss: the Time-Limit Titan',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'code',
            prompt: 'count_pairs(nums, k) counts pairs i < j where nums[i] + nums[j] is divisible by k. It is correct but far too slow: the last test has 150,000 numbers. Rewrite it to run in O(n).',
            starter: 'def count_pairs(nums, k):\n    total = 0\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if (nums[i] + nums[j]) % k == 0:\n                total += 1\n    return total\n',
            solution: 'def count_pairs(nums, k):\n    seen = [0] * k\n    total = 0\n    for x in nums:\n        r = x % k\n        total += seen[(k - r) % k]\n        seen[r] += 1\n    return total',
            tests: [
              { label: 'small', append: 'print(count_pairs([1, 2, 3, 4, 5], 3))', expect: '4' },
              { label: 'all multiples', append: 'print(count_pairs([4, 8, 12], 4))', expect: '3' },
              { label: 'none', append: 'print(count_pairs([1, 1, 1], 5))', expect: '0' },
              { label: '150,000 numbers', heavy: true, append: 'print(count_pairs(list(range(150000)), 7))', expect: '1607132142' },
            ],
            hints: ['Only the remainders matter: (a + b) % k == 0 exactly when the remainders add up to 0 or k.', 'Keep a count of each remainder seen so far. For a new number with remainder r, it pairs with every earlier number whose remainder is (k - r) % k.'],
          },
        },
      ],
    },
  ],
  900,
);
