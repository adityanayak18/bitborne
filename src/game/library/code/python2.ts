import type { Example } from '../types.ts';

/** Python examples for the topics in topics2.ts. Outputs are checked by `npm test`. */
export const PYTHON2: Record<string, Example> = {
  constants: {
    code: 'MAX_LIVES = 3          # CAPITALS mean: don\'t change me\nPI = 3.14159\n\nlives = MAX_LIVES\nlives -= 1\nprint("Lives:", lives, "of", MAX_LIVES)\nprint("Circle area:", round(PI * 2 ** 2, 2))',
    output: "Lives: 2 of 3\nCircle area: 12.57",
  },
  random: {
    code: 'import random\n\nrandom.seed(7)                  # same seed, same numbers every run\nprint(random.randint(1, 6))     # a dice roll: 1 to 6\nprint(random.choice(["rock", "paper", "scissors"]))\ncards = ["A", "K", "Q", "J"]\nrandom.shuffle(cards)\nprint(cards)\nprint(round(random.random(), 3))  # a decimal from 0 up to 1',
    output: "3\nrock\n['K', 'A', 'Q', 'J']\n0.072",
    note: 'Without random.seed, you get different numbers on every run.',
  },
  stringtools: {
    code: 'line = "Sam,12,London"\nparts = line.split(",")          # cut at each comma\nprint(parts)\nprint(" | ".join(parts))         # glue back with a new separator\n\nsentence = "the cat sat on the mat"\nprint(sentence.find("cat"))      # position of "cat"\nprint(sentence.count("the"))\nprint(sentence.replace("cat", "dog"))\nprint("  hello  ".strip() + "!")\nprint("hello".startswith("he"), "42".isdigit())',
    output: "['Sam', '12', 'London']\nSam | 12 | London\n4\n2\nthe dog sat on the mat\nhello!\nTrue True",
  },
  formatting: {
    code: 'price = 3.5\nprint(f"Price: £{price:.2f}")            # two decimal places\nprint(f"{\'Name\':<8}{\'Score\':>6}")      # < left, > right, in 8 and 6 spaces\nfor name, score in [("Sam", 95), ("Riya", 120)]:\n    print(f"{name:<8}{score:>6}")\nprint(f"{7:03d}")                        # pad with zeros\nprint(f"{0.256:.0%}")                    # as a percentage\nprint(f"{1234567:,}")                    # thousands separators',
    output: "Price: £3.50\nName     Score\nSam         95\nRiya       120\n007\n26%\n1,234,567",
  },
  regex: {
    code: 'import re\n\ntext = "Call 555-1234 or 555-9876 before 6pm"\nprint(re.findall(r"\\d{3}-\\d{4}", text))   # every phone number\nprint(re.sub(r"\\d", "#", "PIN 4821"))    # hide the digits\n\nemail = re.compile(r"^[\\w.]+@[\\w]+\\.[a-z]+$")\nfor e in ["sam@mail.com", "not an email"]:\n    print(e, "->", bool(email.match(e)))',
    output: "['555-1234', '555-9876']\nPIN ####\nsam@mail.com -> True\nnot an email -> False",
  },
  json: {
    code: 'import json\n\nplayer = {"name": "Sam", "level": 4, "items": ["map", "sword"]}\ntext = json.dumps(player)            # data -> JSON text\nprint(text)\n\nback = json.loads(text)               # JSON text -> data\nprint(back["items"][1])\nprint(json.dumps({"ok": True, "score": None}))',
    output: "{\"name\": \"Sam\", \"level\": 4, \"items\": [\"map\", \"sword\"]}\nsword\n{\"ok\": true, \"score\": null}",
  },
  sets: {
    code: 'seen = {"apple", "kiwi"}\nseen.add("apple")              # already there: nothing happens\nseen.add("mango")\nprint(len(seen), "kiwi" in seen)\n\nprint(sorted(set([3, 1, 3, 2, 1])))   # remove duplicates\n\nsam = {"chess", "football", "art"}\nriya = {"art", "chess", "music"}\nprint(sorted(sam & riya))   # in both\nprint(sorted(sam | riya))   # in either\nprint(sorted(sam - riya))   # only Sam',
    output: "3 True\n[1, 2, 3]\n['art', 'chess']\n['art', 'chess', 'football', 'music']\n['football']",
  },
  tuples: {
    code: 'point = (3, 4)\nx, y = point                 # unpack\nprint(x, y)\n\ndef min_max(nums):\n    return min(nums), max(nums)    # return two values as a tuple\n\nlow, high = min_max([5, 2, 9])\nprint(low, high)\n\nscores = [("Sam", 95), ("Riya", 120), ("Leo", 80)]\nfor name, score in scores:\n    print(name, score)\n# point[0] = 10 would be an error: tuples can\'t change',
    output: "3 4\n2 9\nSam 95\nRiya 120\nLeo 80",
  },
  grids: {
    code: 'grid = [[0] * 4 for _ in range(3)]   # 3 rows, 4 columns\ngrid[1][2] = 5                        # row 1, column 2\ngrid[2][0] = 7\n\nfor row in grid:\n    print(" ".join(str(cell) for cell in row))\n\ntotal = sum(sum(row) for row in grid)\nprint("Rows:", len(grid), "Columns:", len(grid[0]), "Total:", total)',
    output: "0 0 0 0\n0 0 5 0\n7 0 0 0\nRows: 3 Columns: 4 Total: 12",
  },
  nesteddata: {
    code: 'school = {\n    "7A": [{"name": "Sam", "scores": [8, 9]}, {"name": "Riya", "scores": [10, 7]}],\n    "7B": [{"name": "Leo", "scores": [6, 9]}],\n}\nprint(school["7A"][1]["name"])          # class 7A, 2nd student, name\n\nfor cls, students in school.items():\n    for s in students:\n        print(cls, s["name"], sum(s["scores"]))',
    output: "Riya\n7A Sam 17\n7A Riya 17\n7B Leo 15",
  },
  stacks: {
    code: 'from collections import deque\n\nstack = []\nstack.append("page 1")\nstack.append("page 2")\nstack.append("page 3")\nprint("Back to:", stack.pop())   # last in, first out\nprint("Stack:", stack)\n\nqueue = deque()\nqueue.append("Sam")\nqueue.append("Riya")\nqueue.append("Leo")\nprint("Serving:", queue.popleft())  # first in, first out\nprint("Queue:", list(queue))\n\ndef balanced(text):\n    pairs = {")": "(", "]": "["}\n    s = []\n    for ch in text:\n        if ch in "([":\n            s.append(ch)\n        elif ch in ")]":\n            if not s or s.pop() != pairs[ch]:\n                return False\n    return not s\n\nprint(balanced("(a[1])"), balanced("(]"))',
    output: "Back to: page 3\nStack: ['page 1', 'page 2']\nServing: Sam\nQueue: ['Riya', 'Leo']\nTrue False",
  },
  linkedlists: {
    code: 'class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\n# 1 -> 2 -> 3\nhead = Node(1, Node(2, Node(3)))\nhead = Node(0, head)          # add to the front: instant\n\nnode = head\nwhile node:                   # follow the links\n    print(node.value, end=" -> ")\n    node = node.next\nprint("None")',
    output: "0 -> 1 -> 2 -> 3 -> None",
  },
  trees: {
    code: 'class Node:\n    def __init__(self, value):\n        self.value = value\n        self.left = None\n        self.right = None\n\ndef insert(node, value):\n    if node is None:\n        return Node(value)\n    if value < node.value:\n        node.left = insert(node.left, value)    # smaller: go left\n    else:\n        node.right = insert(node.right, value)  # bigger: go right\n    return node\n\ndef in_order(node):\n    if node is None:\n        return []\n    return in_order(node.left) + [node.value] + in_order(node.right)\n\ndef contains(node, value):\n    while node:\n        if value == node.value:\n            return True\n        node = node.left if value < node.value else node.right\n    return False\n\nroot = None\nfor v in [50, 30, 70, 20, 40, 60]:\n    root = insert(root, v)\nprint(in_order(root))          # comes out sorted!\nprint(contains(root, 60), contains(root, 65))',
    output: "[20, 30, 40, 50, 60, 70]\nTrue False",
  },
  graphs: {
    code: 'from collections import deque\n\nroads = {\n    "Harbour": ["Mill", "Market"],\n    "Mill": ["Harbour", "Farm"],\n    "Market": ["Harbour", "Castle"],\n    "Farm": ["Mill", "Castle"],\n    "Castle": ["Market", "Farm"],\n}\n\ndef fewest_steps(start, goal):\n    queue = deque([(start, 0)])\n    visited = {start}\n    while queue:\n        place, steps = queue.popleft()\n        if place == goal:\n            return steps\n        for nxt in roads[place]:\n            if nxt not in visited:\n                visited.add(nxt)\n                queue.append((nxt, steps + 1))\n    return -1\n\nprint(fewest_steps("Harbour", "Castle"))\nprint(fewest_steps("Mill", "Market"))',
    output: "2\n2",
  },
  heaps: {
    code: 'import heapq\n\ntasks = []\nheapq.heappush(tasks, (3, "tidy room"))\nheapq.heappush(tasks, (1, "fight the dragon"))\nheapq.heappush(tasks, (2, "feed the cat"))\n\nwhile tasks:\n    priority, job = heapq.heappop(tasks)   # smallest first\n    print(priority, job)\n\nprint(heapq.nlargest(2, [40, 95, 70, 120]))',
    output: "1 fight the dragon\n2 feed the cat\n3 tidy room\n[120, 95]",
  },
  tries: {
    code: 'class Trie:\n    def __init__(self):\n        self.root = {}\n\n    def add(self, word):\n        node = self.root\n        for ch in word:\n            node = node.setdefault(ch, {})\n        node["$"] = True                 # a word ends here\n\n    def starting_with(self, prefix):\n        node = self.root\n        for ch in prefix:\n            if ch not in node:\n                return []\n            node = node[ch]\n        found = []\n        def walk(n, sofar):\n            if "$" in n:\n                found.append(sofar)\n            for ch in sorted(k for k in n if k != "$"):\n                walk(n[ch], sofar + ch)\n        walk(node, prefix)\n        return found\n\nt = Trie()\nfor w in ["cat", "car", "card", "dog"]:\n    t.add(w)\nprint(t.starting_with("car"))\nprint(t.starting_with("ca"))\nprint(t.starting_with("z"))',
    output: "['car', 'card']\n['car', 'card', 'cat']\n[]",
  },
  moresorting: {
    code: 'def insertion_sort(items):\n    for i in range(1, len(items)):\n        current = items[i]\n        j = i - 1\n        while j >= 0 and items[j] > current:\n            items[j + 1] = items[j]     # slide bigger items right\n            j -= 1\n        items[j + 1] = current\n    return items\n\ndef merge_sort(items):\n    if len(items) <= 1:\n        return items\n    mid = len(items) // 2\n    left, right = merge_sort(items[:mid]), merge_sort(items[mid:])\n    merged = []\n    i = j = 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            merged.append(left[i]); i += 1\n        else:\n            merged.append(right[j]); j += 1\n    return merged + left[i:] + right[j:]\n\nprint(insertion_sort([5, 2, 9, 1, 7]))\nprint(merge_sort([38, 27, 43, 3, 9, 82, 10]))',
    output: "[1, 2, 5, 7, 9]\n[3, 9, 10, 27, 38, 43, 82]",
  },
  prefixsums: {
    code: 'steps = [3, 8, 2, 7, 5, 4]       # steps walked each day\nprefix = [0]\nfor s in steps:\n    prefix.append(prefix[-1] + s)  # running totals\nprint(prefix)\n\ndef total(a, b):                 # days a to b, counting from 0\n    return prefix[b + 1] - prefix[a]\n\nprint(total(1, 3))   # 8 + 2 + 7\nprint(total(0, 5))',
    output: "[0, 3, 11, 13, 20, 25, 29]\n17\n29",
  },
  twopointers: {
    code: 'def pair_with_sum(nums, target):     # nums must be sorted\n    left, right = 0, len(nums) - 1\n    while left < right:\n        s = nums[left] + nums[right]\n        if s == target:\n            return nums[left], nums[right]\n        if s < target:\n            left += 1\n        else:\n            right -= 1\n    return None\n\ndef best_window(nums, k):            # biggest total of k in a row\n    window = sum(nums[:k])\n    best = window\n    for i in range(k, len(nums)):\n        window += nums[i] - nums[i - k]  # add new, drop old\n        best = max(best, window)\n    return best\n\nprint(pair_with_sum([1, 3, 4, 6, 9], 10))\nprint(best_window([2, 1, 5, 1, 3, 2], 3))',
    output: "(1, 9)\n9",
  },
  greedy: {
    code: 'def make_change(amount, coins):\n    used = []\n    for coin in sorted(coins, reverse=True):   # biggest first\n        while amount >= coin:\n            amount -= coin\n            used.append(coin)\n    return used\n\nprint(make_change(63, [1, 2, 5, 10, 20, 50]))\nprint(make_change(6, [1, 3, 4]))   # greedy gives 3 coins, but 3+3 needs only 2!',
    output: "[50, 10, 2, 1]\n[4, 1, 1]",
  },
  backtracking: {
    code: 'def subsets(items):\n    result = []\n    chosen = []\n    def explore(i):\n        if i == len(items):\n            result.append(chosen.copy())\n            return\n        chosen.append(items[i])    # choose\n        explore(i + 1)             # explore\n        chosen.pop()               # un-choose\n        explore(i + 1)\n    explore(0)\n    return result\n\ndef permutations(items, sofar=""):\n    if not items:\n        print(sofar)\n        return\n    for i in range(len(items)):\n        permutations(items[:i] + items[i + 1:], sofar + items[i])\n\nprint(subsets(["a", "b", "c"]))\npermutations("abc")',
    output: "[['a', 'b', 'c'], ['a', 'b'], ['a', 'c'], ['a'], ['b', 'c'], ['b'], ['c'], []]\nabc\nacb\nbac\nbca\ncab\ncba",
  },
  dp: {
    code: 'from functools import lru_cache\n\n@lru_cache(maxsize=None)        # memoise: remember every answer\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n\ndef fewest_coins(amount, coins):\n    best = [0] + [float("inf")] * amount   # best[x] = fewest coins for x\n    for x in range(1, amount + 1):\n        for c in coins:\n            if c <= x:\n                best[x] = min(best[x], best[x - c] + 1)\n    return best[amount]\n\nprint(fib(50))                      # instant, thanks to the memo\nprint(fewest_coins(6, [1, 3, 4]))   # 3 + 3\nprint(fewest_coins(63, [1, 2, 5, 10, 20, 50]))',
    output: "12586269025\n2\n4",
  },
  bits: {
    code: 'n = 13\nprint(bin(n))              # 0b1101\nprint(n & 1)               # 1: odd\nprint(n << 1, n >> 1)      # double, halve\nprint(5 & 3, 5 | 3, 5 ^ 3)\nprint(bin(n).count("1"))   # how many 1 bits\n\nREAD, WRITE, RUN = 1, 2, 4  # one bit each\nperms = READ | RUN\nprint(bool(perms & WRITE), bool(perms & RUN))',
    output: "0b1101\n1\n26 6\n1 7 6\n3\nFalse True",
  },
  lambdas: {
    code: 'def apply_twice(f, x):\n    return f(f(x))\n\ndef add_three(x):\n    return x + 3\n\nprint(apply_twice(add_three, 10))     # pass the function itself\nprint(apply_twice(lambda x: x * 2, 5))\n\nplayers = [("Sam", 95), ("Riya", 120), ("Leo", 80)]\nplayers.sort(key=lambda p: p[1], reverse=True)   # sort by score\nprint(players)\n\nactions = {"double": lambda x: x * 2, "square": lambda x: x * x}\nprint(actions["square"](7))',
    output: "16\n20\n[('Riya', 120), ('Sam', 95), ('Leo', 80)]\n49",
  },
  mapfilter: {
    code: 'from functools import reduce\n\nnums = [1, 2, 3, 4, 5, 6]\ndoubled = list(map(lambda x: x * 2, nums))\nevens = list(filter(lambda x: x % 2 == 0, nums))\ntotal = reduce(lambda a, b: a + b, nums, 0)\nprint(doubled)\nprint(evens)\nprint(total)\n\nprices = [2.5, 4.0, 1.25]\nprint([round(p * 1.2, 2) for p in prices])   # the comprehension way',
    output: "[2, 4, 6, 8, 10, 12]\n[2, 4, 6]\n21\n[3.0, 4.8, 1.5]",
  },
  comprehensions: {
    code: 'nums = [3, -1, 4, -5, 9]\nprint([n * 2 for n in nums])              # change each\nprint([n for n in nums if n > 0])         # keep some\nprint([n if n > 0 else 0 for n in nums])  # choose per item\n\nwords = ["sun", "moon", "star"]\nprint({w: len(w) for w in words})         # a dict\nprint({len(w) for w in words})            # a set\nprint([(x, y) for x in range(2) for y in range(3)])',
    output: "[6, -2, 8, -10, 18]\n[3, 4, 9]\n[3, 0, 4, 0, 9]\n{'sun': 3, 'moon': 4, 'star': 4}\n{3, 4}\n[(0, 0), (0, 1), (0, 2), (1, 0), (1, 1), (1, 2)]",
  },
  closures: {
    code: 'def make_counter():\n    count = 0\n    def counter():\n        nonlocal count          # use the outer variable\n        count += 1\n        return count\n    return counter\n\na = make_counter()\nb = make_counter()          # its own, separate count\nprint(a(), a(), a())\nprint(b())\n\ndef multiplier(n):\n    return lambda x: x * n  # remembers n\n\ntriple = multiplier(3)\nprint(triple(7))',
    output: "1 2 3\n1\n21",
  },
  iterators: {
    code: 'def countdown(n):\n    while n > 0:\n        yield n          # hand out one value, then pause\n        n -= 1\n\nfor x in countdown(3):\n    print(x)\n\ndef evens():\n    n = 0\n    while True:          # endless, but only makes what is asked for\n        yield n\n        n += 2\n\ngen = evens()\nprint([next(gen) for _ in range(5)])\n\nit = iter(["a", "b"])\nprint(next(it), next(it))',
    output: "3\n2\n1\n[0, 2, 4, 6, 8]\na b",
  },
  decorators: {
    code: 'def shout(func):\n    def wrapper(*args):\n        result = func(*args)\n        return result.upper() + "!"\n    return wrapper\n\n@shout                     # greet = shout(greet)\ndef greet(name):\n    return "hello " + name\n\nprint(greet("sam"))\n\nclass Door:\n    def __enter__(self):\n        print("Door opens")\n        return self\n    def __exit__(self, *details):\n        print("Door closes")    # always runs\n\nwith Door():\n    print("Walking through")',
    output: "HELLO SAM!\nDoor opens\nWalking through\nDoor closes",
  },
  encapsulation: {
    code: 'class BankAccount:\n    def __init__(self, owner):\n        self.owner = owner\n        self._balance = 0          # _ means "private, please"\n\n    @property\n    def balance(self):             # read it like a field\n        return self._balance\n\n    def deposit(self, amount):\n        if amount <= 0:\n            print("Deposit must be positive")\n            return\n        self._balance += amount\n\nacc = BankAccount("Sam")\nacc.deposit(50)\nacc.deposit(-20)\nprint(acc.owner, acc.balance)',
    output: "Deposit must be positive\nSam 50",
  },
  objectmethods: {
    code: 'class Point:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\n\n    def __str__(self):              # how it prints\n        return f"({self.x}, {self.y})"\n\n    def __eq__(self, other):        # what == means\n        return self.x == other.x and self.y == other.y\n\n    def __add__(self, other):       # what + means\n        return Point(self.x + other.x, self.y + other.y)\n\na = Point(1, 2)\nb = Point(3, 4)\nprint(a)\nprint(a + b)\nprint(a == Point(1, 2), a == b)',
    output: "(1, 2)\n(4, 6)\nTrue False",
  },
  statics: {
    code: 'class Dog:\n    count = 0                  # class attribute: shared by all dogs\n\n    def __init__(self, name):\n        self.name = name       # instance attribute: each dog\'s own\n        Dog.count += 1\n\n    @staticmethod\n    def dog_years(years):      # needs no dog at all\n        return years * 7\n\nDog("Rex")\nDog("Buddy")\nprint(Dog.count)\nprint(Dog.dog_years(3))',
    output: "2\n21",
  },
  interfaces: {
    code: 'from abc import ABC, abstractmethod\n\nclass Shape(ABC):\n    @abstractmethod\n    def area(self):            # every shape MUST write this\n        ...\n\n    def describe(self):\n        return f"{type(self).__name__} with area {self.area()}"\n\nclass Square(Shape):\n    def __init__(self, side):\n        self.side = side\n    def area(self):\n        return self.side ** 2\n\nclass Rectangle(Shape):\n    def __init__(self, w, h):\n        self.w, self.h = w, h\n    def area(self):\n        return self.w * self.h\n\nfor s in [Square(3), Rectangle(2, 5)]:\n    print(s.describe())\n\ntry:\n    Shape()\nexcept TypeError:\n    print("Can\'t make a plain Shape")',
    output: "Square with area 9\nRectangle with area 10\nCan't make a plain Shape",
  },
  composition: {
    code: 'class Sword:\n    def attack(self):\n        return "slashes for 5"\n\nclass Bow:\n    def attack(self):\n        return "shoots for 3"\n\nclass Hero:\n    def __init__(self, name, weapon):\n        self.name = name\n        self.weapon = weapon        # a Hero HAS a weapon\n\n    def fight(self):\n        return self.name + " " + self.weapon.attack()\n\nhero = Hero("Sam", Sword())\nprint(hero.fight())\nhero.weapon = Bow()                # swap the part any time\nprint(hero.fight())',
    output: "Sam slashes for 5\nSam shoots for 3",
  },
  enums: {
    code: 'from enum import Enum\n\nclass Light(Enum):\n    RED = 1\n    AMBER = 2\n    GREEN = 3\n\nnow = Light.RED\nprint(now, now.name, now.value)\nif now == Light.RED:\n    print("Stop!")\nprint([l.name for l in Light])',
    output: "Light.RED RED 1\nStop!\n['RED', 'AMBER', 'GREEN']",
  },
  files: {
    code: 'with open("scores.txt", "w") as f:      # "w" replaces the file\n    f.write("Sam 95\\n")\n    f.write("Riya 120\\n")\n\nwith open("scores.txt", "a") as f:      # "a" adds to the end\n    f.write("Leo 80\\n")\n\nwith open("scores.txt") as f:           # read, line by line\n    for line in f:\n        name, score = line.split()\n        print(name, "scored", score)',
    output: "Sam scored 95\nRiya scored 120\nLeo scored 80",
  },
  modules: {
    code: 'import math                      # a whole module\nfrom random import randint       # one thing from a module\nimport statistics as stats       # a module with a nickname\n\nprint(math.sqrt(81), math.pi > 3)\nprint(stats.mean([2, 4, 9]))\nprint(1 <= randint(1, 6) <= 6)\n\n# Your own file works the same: save helpers.py, then write\n# import helpers   and use   helpers.some_function()',
    output: "9.0 True\n5\nTrue",
  },
  cmdargs: {
    code: 'import sys\n\n# Run as:  python greet.py Sam\nargs = sys.argv[1:]          # sys.argv[0] is the program itself\nif len(args) == 0:\n    print("Usage: python greet.py NAME")\nelse:\n    print("Hello,", args[0])',
    output: "Usage: python greet.py NAME",
    note: 'Here it was run with no arguments, so it shows how to use it.',
  },
  debugging: {
    code: 'def average(nums):\n    total = 0\n    for i in range(len(nums)):\n        total += nums[i]\n        print("debug: i =", i, "total =", total)   # watch it work\n    return total / len(nums)\n\nprint(average([4, 8, 6]))\n\n# The bug that was here: range(1, len(nums)) skipped the first number.\n# The debug line showed i starting at 1. Fixed, then the print can go.',
    output: "debug: i = 0 total = 4\ndebug: i = 1 total = 12\ndebug: i = 2 total = 18\n6.0",
  },
  testing: {
    code: 'def is_leap(year):\n    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)\n\ndef test_is_leap():\n    assert is_leap(2024)\n    assert not is_leap(2023)\n    assert not is_leap(1900)     # edge case: every 100 years\n    assert is_leap(2000)         # edge case: every 400 years\n    print("All tests passed")\n\ntest_is_leap()',
    output: "All tests passed",
  },
  customerrors: {
    code: 'class NotEnoughCoins(Exception):\n    pass\n\ndef buy(coins, price):\n    if price < 0:\n        raise ValueError("price can\'t be negative")\n    if coins < price:\n        raise NotEnoughCoins(f"need {price - coins} more coins")\n    return coins - price\n\nfor price in [30, 80, -5]:\n    try:\n        print("Left:", buy(50, price))\n    except NotEnoughCoins as e:\n        print("Can\'t buy:", e)\n    except ValueError as e:\n        print("Bad price:", e)',
    output: "Left: 20\nCan't buy: need 30 more coins\nBad price: price can't be negative",
  },
  async: {
    code: 'import asyncio\n\nasync def download(name, seconds):\n    print("start", name)\n    await asyncio.sleep(seconds)   # wait without blocking the others\n    print("done", name)\n    return name.upper()\n\nasync def main():\n    results = await asyncio.gather(\n        download("map", 0.2), download("music", 0.1), download("photo", 0.3)\n    )\n    print(results)\n\nasyncio.run(main())',
    output: "start map\nstart music\nstart photo\ndone music\ndone map\ndone photo\n['MAP', 'MUSIC', 'PHOTO']",
    note: 'All three wait at the same time, so this takes about 0.3 seconds, not 0.6.',
  },
  threads: {
    code: 'import threading\n\ntotal = 0\nlock = threading.Lock()\n\ndef add_many(n):\n    global total\n    for _ in range(n):\n        with lock:              # one thread at a time\n            total += 1\n\nworkers = [threading.Thread(target=add_many, args=(10000,)) for _ in range(4)]\nfor w in workers:\n    w.start()\nfor w in workers:\n    w.join()                    # wait for every thread\nprint(total)',
    output: "40000",
  },
  references: {
    code: 'a = [1, 2, 3]\nb = a                 # b is the SAME list\nb.append(4)\nprint(a)              # a changed too!\n\nc = a.copy()          # a real, separate copy\nc.append(5)\nprint(a, c)\n\ndef add_bonus(scores):\n    scores.append(100)    # changes the caller\'s list\n\nmine = [10]\nadd_bonus(mine)\nprint(mine)\nprint(a is b, a is c)',
    output: "[1, 2, 3, 4]\n[1, 2, 3, 4] [1, 2, 3, 4, 5]\n[10, 100]\nTrue False",
  },
};
