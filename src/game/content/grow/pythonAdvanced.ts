import type { Growth } from '../kit.ts';
import { lines, out, quiz, slide, spot, write } from '../kit.ts';

const call = (label: string, expr: string, expect: string) => out(label, expect, undefined, `print(${expr})`);
const run = (label: string, code: string, expect: string) => out(label, expect, undefined, code);

export const pyAdvanced: Growth = {
  days: [
    // Classes
    {
      lesson: [
        slide('A class is a blueprint. Each object made from it has its own data (attributes) and can do things (methods).', undefined, 'class Counter:\n    def __init__(self):\n        self.count = 0\n    def tick(self):\n        self.count += 1'),
        slide('__init__ runs when an object is created. self is the object itself, so self.count belongs to THAT object.', {
          kind: 'trace', code: 'a = Counter()\nb = Counter()\na.tick()\na.tick()\nprint(a.count, b.count)',
          steps: [{ line: 1, vars: [['a.count', '0']] }, { line: 2, vars: [['a.count', '0'], ['b.count', '0']] }, { line: 3, vars: [['a.count', '1'], ['b.count', '0']] }, { line: 4, vars: [['a.count', '2'], ['b.count', '0']] }, { line: 5, vars: [['a.count', '2'], ['b.count', '0']], out: '2 0' }],
        }),
        slide('Special "dunder" methods hook into Python: __len__ makes len() work, __str__ controls print, __eq__ controls ==.', { kind: 'boxes', boxes: [['len(s)', 's.__len__()'], ['print(s)', 's.__str__()'], ['a == b', 'a.__eq__(b)']] }),
      ],
      more: [
        quiz('Separate objects', 'What does this print?', 'class Box:\n    def __init__(self):\n        self.items = []\na, b = Box(), Box()\na.items.append(1)\nprint(len(b.items))', ['0', '1', '2', 'An error'], 0, 'Each Box made its own list in __init__.'),
        quiz('self', 'What is self inside a method?', undefined, ['The class', 'The object the method was called on', 'A copy', 'Nothing'], 1, 'a.tick() passes a as self.'),
        quiz('__str__', 'What does this print?', 'class P:\n    def __str__(self):\n        return "a point"\nprint(P())', ['P()', 'a point', '<P object>', 'None'], 1, 'print uses __str__.'),
        spot('Forgot self', 'Tap the line that will raise an error when called.', 'class Dog:\n    def __init__(self, name):\n        self.name = name\n    def speak():\n        return self.name + " says woof"', 4, 'Methods need self as their first parameter.'),
        lines('A point class', 'Make a Point with x and y, and a method that moves it right by 1.', ['class Point:', '    def __init__(self, x, y):', '        self.x = x', '        self.y = y', '    def right(self):', '        self.x += 1'], ['    def right():', '        x += 1'], 'Every method takes self, and attributes are self.something.'),
        write('Rectangle', 'Write class Rect with __init__(self, w, h) and area(self).', 'class Rect:\n    pass\n', 'class Rect:\n    def __init__(self, w, h):\n        self.w = w\n        self.h = h\n\n    def area(self):\n        return self.w * self.h',
          [run('area', 'print(Rect(3, 4).area())', '12')], ['Store w and h on self.', 'area returns self.w * self.h.']),
        write('Equal points', 'Give Point an __eq__ so two points with the same x and y are equal.', 'class Point:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\n',
          'class Point:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\n\n    def __eq__(self, other):\n        return self.x == other.x and self.y == other.y',
          [run('same', 'print(Point(1, 2) == Point(1, 2))', 'True'), run('different', 'print(Point(1, 2) == Point(2, 1))', 'False')], ['def __eq__(self, other):', 'Compare both x and y.']),
      ],
    },
    // Linked lists
    {
      lesson: [
        slide('A linked list is a chain of nodes. Each node holds a value and a pointer to the next node; the last one points to None.', { kind: 'list', name: 'head → … → None', items: ['3', '→', '7', '→', '9', '→', 'None'] }),
        slide('To visit every node, start at head and keep following .next until you reach None.', {
          kind: 'trace', code: 'node = head\nwhile node:\n    print(node.value)\n    node = node.next',
          steps: [{ line: 1, vars: [['node', '3']] }, { line: 3, vars: [['node', '3']], out: '3' }, { line: 3, vars: [['node', '7']], out: '7' }, { line: 3, vars: [['node', '9']], out: '9' }, { line: 2, vars: [['node', 'None']], note: 'None ends the loop.' }],
        }),
        slide('Adding at the front is instant: make a new node whose next is the old head. Finding the 1000th item means walking 1000 steps.'),
      ],
      more: [
        quiz('The end', 'What does the last node’s next point to?', undefined, ['The head', 'None', 'Itself', '0'], 1, 'None marks the end.'),
        quiz('Fast at the front', 'Which is fast on a linked list?', undefined, ['Adding at the front', 'Reading item 1000', 'Sorting', 'Finding the middle'], 0, 'Just one new node pointing at the old head.'),
        quiz('Walk', 'Values 1 → 2 → 3. What does this print?', 'node = head\nnode = node.next\nprint(node.value)', ['1', '2', '3', 'None'], 1, 'One step from the head.'),
        spot('Lost forever', 'This loop never ends. Tap the line.', 'node = head\nwhile node:\n    print(node.value)\n    head = node.next', 4, 'It moves head, not node, so node never changes. It should be node = node.next.'),
        lines('Push to the front', 'Add a new value at the front of the list.', ['new = Node(value)', 'new.next = head', 'head = new'], ['head.next = new', 'new = head'], 'Point the new node at the old head, then make it the head.'),
        write('Length', 'Finish length(head): count the nodes.', 'class Node:\n    def __init__(self, value, next=None):\n        self.value, self.next = value, next\n\ndef length(head):\n    return 0\n',
          'class Node:\n    def __init__(self, value, next=None):\n        self.value, self.next = value, next\n\ndef length(head):\n    n = 0\n    while head:\n        n += 1\n        head = head.next\n    return n',
          [run('three nodes', 'print(length(Node(1, Node(2, Node(3)))))', '3'), run('empty', 'print(length(None))', '0')], ['Walk until None, counting.']),
        write('To a list', 'Finish to_list(head): return the values as a Python list.', 'class Node:\n    def __init__(self, value, next=None):\n        self.value, self.next = value, next\n\ndef to_list(head):\n    return []\n',
          'class Node:\n    def __init__(self, value, next=None):\n        self.value, self.next = value, next\n\ndef to_list(head):\n    out = []\n    while head:\n        out.append(head.value)\n        head = head.next\n    return out',
          [run('values', 'print(to_list(Node("a", Node("b"))))', "['a', 'b']")], ['Append each value while walking.']),
      ],
    },
    // Graphs
    {
      lesson: [
        slide('A graph is a set of points (nodes) joined by lines (edges): cities and roads, friends and friendships.', { kind: 'boxes', boxes: [['A', '→ B, C'], ['B', '→ D'], ['C', '→ D']] }, 'graph = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}'),
        slide('Breadth-first search explores nearest nodes first, using a queue. It finds the fewest steps between two nodes.', { kind: 'list', name: 'queue', items: ['A', 'B', 'C', 'D'], highlight: 0 }),
        slide('Remember which nodes you have already seen, or a loop in the graph would trap you forever.'),
      ],
      more: [
        quiz('Neighbours', 'In graph = {"A": ["B", "C"]}, what are A’s neighbours?', undefined, ['A', 'B and C', 'Only B', 'None'], 1, 'The list stored under "A".'),
        quiz('Queue', 'Breadth-first search takes nodes from the…', undefined, ['back of the queue (newest)', 'front of the queue (oldest)', 'middle', 'top of a stack'], 1, 'First in, first out: oldest first.'),
        quiz('deque', 'Why use collections.deque for the queue?', undefined, ['It sorts items', 'popleft() is fast', 'It is the only list type', 'It removes duplicates'], 1, 'list.pop(0) shifts every item; deque.popleft() does not.'),
        spot('No memory', 'This search can loop forever on A ↔ B. Tap the missing step.', 'queue = deque(["A"])\nwhile queue:\n    node = queue.popleft()\n    for nxt in graph[node]:\n        queue.append(nxt)', 5, 'It must skip nodes it has already seen (keep a seen set).'),
        lines('Visit once', 'Only queue new nodes.', ['for nxt in graph[node]:', '    if nxt not in seen:', '        seen.add(nxt)', '        queue.append(nxt)'], ['    seen.remove(nxt)'], 'Mark it seen when you queue it.'),
        write('Count neighbours', 'Finish degree(graph, node): how many edges leave node?', 'def degree(graph, node):\n    return 0\n', 'def degree(graph, node):\n    return len(graph[node])',
          [call('A has 2', 'degree({"A": ["B", "C"], "B": []}, "A")', '2'), call('B has 0', 'degree({"A": ["B"], "B": []}, "B")', '0')], ['len of its list.']),
        write('Reachable', 'Finish reachable(graph, start): return a sorted list of every node you can reach (including start).', 'def reachable(graph, start):\n    return [start]\n',
          'from collections import deque\n\ndef reachable(graph, start):\n    seen = {start}\n    queue = deque([start])\n    while queue:\n        node = queue.popleft()\n        for nxt in graph[node]:\n            if nxt not in seen:\n                seen.add(nxt)\n                queue.append(nxt)\n    return sorted(seen)',
          [call('chain', 'reachable({"A": ["B"], "B": ["C"], "C": [], "D": []}, "A")', "['A', 'B', 'C']"), call('loop', 'reachable({"A": ["B"], "B": ["A"]}, "A")', "['A', 'B']")], ['Breadth-first search with a seen set.', 'Return sorted(seen).']),
      ],
    },
  ],
  added: [
    {
      title: 'Recursion',
      lesson: [
        slide('A recursive function calls itself on a smaller problem, until it reaches a case so small it knows the answer (the base case).', undefined, 'def countdown(n):\n    if n == 0:\n        return\n    print(n)\n    countdown(n - 1)'),
        slide('Each call waits for the smaller one to finish, then uses its answer.', {
          kind: 'trace', code: 'def fact(n):\n    if n == 1:\n        return 1\n    return n * fact(n - 1)\nprint(fact(3))',
          steps: [{ line: 5, note: 'fact(3) needs fact(2).' }, { line: 4, vars: [['n', '3']], note: 'fact(2) needs fact(1).' }, { line: 3, vars: [['n', '1']], note: 'Base case: 1.' }, { line: 4, vars: [['n', '2']], note: '2 × 1 = 2' }, { line: 5, out: '6', note: '3 × 2 = 6' }],
        }),
        slide('Without a base case the calls never stop, and Python raises RecursionError.'),
      ],
      tasks: [
        quiz('Base case', 'What is the base case for?', undefined, ['To make it faster', 'To stop the recursion', 'To print results', 'Nothing'], 1, 'It is the smallest case, answered directly.'),
        quiz('fact', 'What does fact(4) return?', 'def fact(n):\n    return 1 if n == 1 else n * fact(n - 1)', ['4', '10', '24', '16'], 2, '4 × 3 × 2 × 1.'),
        quiz('Sum down', 'What does s(3) return?', 'def s(n):\n    if n == 0:\n        return 0\n    return n + s(n - 1)', ['3', '6', '0', '9'], 1, '3 + 2 + 1 + 0.'),
        quiz('Forever', 'What happens with this?', 'def f(n):\n    return f(n - 1)', ['Returns 0', 'RecursionError', 'Returns None', 'Prints n'], 1, 'No base case.'),
        spot('Wrong direction', 'This never reaches the base case. Tap the line.', 'def down(n):\n    if n == 0:\n        return "done"\n    return down(n + 1)', 4, 'n grows away from 0. It should be n - 1.'),
        lines('Power', 'Write power(b, e) recursively.', ['def power(b, e):', '    if e == 0:', '        return 1', '    return b * power(b, e - 1)'], ['    return power(b, e)'], 'e shrinks to 0.'),
        write('Sum a list', 'Finish total(nums) recursively (no loops, no sum()).', 'def total(nums):\n    return 0\n', 'def total(nums):\n    if not nums:\n        return 0\n    return nums[0] + total(nums[1:])',
          [call('three', 'total([1, 2, 3])', '6'), call('empty', 'total([])', '0')], ['Base case: empty list is 0.', 'First item + total of the rest.']),
        write('Reverse text', 'Finish rev(s) recursively.', 'def rev(s):\n    return s\n', 'def rev(s):\n    if len(s) <= 1:\n        return s\n    return rev(s[1:]) + s[0]',
          [call('abc', 'rev("abc")', 'cba'), call('single', 'rev("x")', 'x')], ['The reverse of the rest, then the first letter.']),
        write('Fibonacci', 'Finish fib(n): fib(0) is 0, fib(1) is 1, then each is the sum of the two before.', 'def fib(n):\n    return n\n', 'def fib(n):\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)',
          [call('fib(7)', 'fib(7)', '13'), call('fib(0)', 'fib(0)', '0'), call('fib(10)', 'fib(10)', '55')], ['Base case n < 2.', 'fib(n - 1) + fib(n - 2)']),
        write('Count digits', 'Finish digits(n) recursively for a positive whole number.', 'def digits(n):\n    return 1\n', 'def digits(n):\n    if n < 10:\n        return 1\n    return 1 + digits(n // 10)',
          [call('one digit', 'digits(7)', '1'), call('four digits', 'digits(2026)', '4')], ['n // 10 removes the last digit.']),
      ],
    },
    {
      title: 'Trees',
      lesson: [
        slide('A tree is like a linked list where each node can have several children. A binary tree has at most two: left and right.', { kind: 'boxes', boxes: [['root', '8'], ['left', '3'], ['right', '10']] }),
        slide('In a binary SEARCH tree, everything on the left is smaller and everything on the right is bigger. That makes searching fast.', { kind: 'branch', test: 'target < node.value', yes: 'go left', no: 'go right', result: true }),
        slide('Trees love recursion: the size of a tree is 1 + size(left) + size(right).', undefined, 'def size(node):\n    if node is None:\n        return 0\n    return 1 + size(node.left) + size(node.right)'),
      ],
      tasks: [
        quiz('Children', 'How many children can a binary tree node have?', undefined, ['Exactly 2', 'At most 2', 'Any number', 'Exactly 1'], 1, '0, 1 or 2.'),
        quiz('Search tree', 'In a binary search tree, where are the smaller values?', undefined, ['On the right', 'On the left', 'At the root', 'Anywhere'], 1, 'Left is smaller.'),
        quiz('Leaf', 'What is a leaf?', undefined, ['The root', 'A node with no children', 'The biggest value', 'A broken node'], 1, 'Leaves are at the bottom.'),
        quiz('Height', 'A root with one child, which has one child. How many levels?', undefined, ['1', '2', '3', '4'], 2, 'Root, child, grandchild.'),
        spot('Missing base case', 'Tap the line that crashes on an empty tree.', 'def size(node):\n    return 1 + size(node.left) + size(node.right)', 2, 'When node is None there is no .left. Return 0 for None first.'),
        lines('Tree size', 'Count the nodes recursively.', ['def size(node):', '    if node is None:', '        return 0', '    return 1 + size(node.left) + size(node.right)'], ['    return size(node.left) * size(node.right)'], 'One for this node plus both sides.'),
        write('Sum of a tree', 'Finish total(node): add up every value.', 'class T:\n    def __init__(self, v, left=None, right=None):\n        self.v, self.left, self.right = v, left, right\n\ndef total(node):\n    return 0\n',
          'class T:\n    def __init__(self, v, left=None, right=None):\n        self.v, self.left, self.right = v, left, right\n\ndef total(node):\n    if node is None:\n        return 0\n    return node.v + total(node.left) + total(node.right)',
          [run('three nodes', 'print(total(T(5, T(3), T(9))))', '17'), run('empty', 'print(total(None))', '0')], ['None is 0.', 'node.v + both sides.']),
        write('Depth', 'Finish depth(node): the number of levels.', 'class T:\n    def __init__(self, v, left=None, right=None):\n        self.v, self.left, self.right = v, left, right\n\ndef depth(node):\n    return 0\n',
          'class T:\n    def __init__(self, v, left=None, right=None):\n        self.v, self.left, self.right = v, left, right\n\ndef depth(node):\n    if node is None:\n        return 0\n    return 1 + max(depth(node.left), depth(node.right))',
          [run('lopsided', 'print(depth(T(1, T(2, T(3)))))', '3'), run('single', 'print(depth(T(1)))', '1')], ['1 + the deeper side.']),
        write('Contains', 'Finish has(node, x) for a binary SEARCH tree, going left or right.', 'class T:\n    def __init__(self, v, left=None, right=None):\n        self.v, self.left, self.right = v, left, right\n\ndef has(node, x):\n    return False\n',
          'class T:\n    def __init__(self, v, left=None, right=None):\n        self.v, self.left, self.right = v, left, right\n\ndef has(node, x):\n    while node:\n        if x == node.v:\n            return True\n        node = node.left if x < node.v else node.right\n    return False',
          [run('found', 'print(has(T(8, T(3), T(10)), 10))', 'True'), run('missing', 'print(has(T(8, T(3), T(10)), 4))', 'False')], ['Smaller: go left. Bigger: go right.']),
        write('Biggest', 'Finish biggest(node) for a non-empty binary search tree.', 'class T:\n    def __init__(self, v, left=None, right=None):\n        self.v, self.left, self.right = v, left, right\n\ndef biggest(node):\n    return node.v\n',
          'class T:\n    def __init__(self, v, left=None, right=None):\n        self.v, self.left, self.right = v, left, right\n\ndef biggest(node):\n    while node.right:\n        node = node.right\n    return node.v',
          [run('right-most', 'print(biggest(T(8, T(3), T(10, None, T(14)))))', '14')], ['Keep going right.']),
      ],
    },
    {
      title: 'Inheritance',
      lesson: [
        slide('A class can inherit from another: it gets all the parent’s methods and can add or change some.', undefined, 'class Animal:\n    def speak(self):\n        return "..."\nclass Dog(Animal):\n    def speak(self):\n        return "Woof"'),
        slide('When a child defines the same method, it overrides the parent’s. Python looks in the child first.', { kind: 'branch', test: 'Dog has speak?', yes: 'use Dog.speak', no: 'use Animal.speak', result: true }),
        slide('super() calls the parent’s version, handy in __init__ to keep the parent’s setup.', undefined, 'class Hero(Character):\n    def __init__(self, name):\n        super().__init__(name)\n        self.level = 1'),
      ],
      tasks: [
        quiz('Inherited', 'What does this print?', 'class A:\n    def hi(self):\n        return "A"\nclass B(A):\n    pass\nprint(B().hi())', ['A', 'B', 'None', 'An error'], 0, 'B inherits hi from A.'),
        quiz('Override', 'What does this print?', 'class A:\n    def hi(self):\n        return "A"\nclass B(A):\n    def hi(self):\n        return "B"\nprint(B().hi())', ['A', 'B', 'AB', 'An error'], 1, 'B’s own version wins.'),
        quiz('super', 'What does this print?', 'class A:\n    def hi(self):\n        return "A"\nclass B(A):\n    def hi(self):\n        return super().hi() + "B"\nprint(B().hi())', ['B', 'AB', 'BA', 'A'], 1, 'super().hi() gives "A".'),
        quiz('isinstance', 'What does this print?', 'class A: pass\nclass B(A): pass\nprint(isinstance(B(), A))', ['True', 'False', 'A', 'B'], 0, 'A B is also an A.'),
        spot('Lost setup', 'Hero has no name. Tap the line that should call the parent.', 'class Character:\n    def __init__(self, name):\n        self.name = name\nclass Hero(Character):\n    def __init__(self, name):\n        self.level = 1', 6, 'It must also call super().__init__(name).'),
        lines('A child class', 'Make Cat inherit from Animal and say Meow.', ['class Cat(Animal):', '    def speak(self):', '        return "Meow"'], ['class Cat inherits Animal:', '    def speak():'], 'The parent goes in brackets.'),
        write('Shapes', 'Write Square(Shape) whose area() returns side * side. Shape is given.', 'class Shape:\n    def area(self):\n        return 0\n',
          'class Shape:\n    def area(self):\n        return 0\n\nclass Square(Shape):\n    def __init__(self, side):\n        self.side = side\n\n    def area(self):\n        return self.side * self.side',
          [run('square', 'print(Square(5).area())', '25'), run('is a shape', 'print(isinstance(Square(1), Shape))', 'True')], ['class Square(Shape):', 'Override area.']),
        write('Louder', 'Write Loud(Speaker) whose say() returns the parent’s text in capitals with !.', 'class Speaker:\n    def say(self):\n        return "hello"\n',
          'class Speaker:\n    def say(self):\n        return "hello"\n\nclass Loud(Speaker):\n    def say(self):\n        return super().say().upper() + "!"',
          [run('loud', 'print(Loud().say())', 'HELLO!')], ['super().say() gives "hello".']),
        write('Animals', 'Given Animal with name, write Dog whose speak() returns "<name> says woof".', 'class Animal:\n    def __init__(self, name):\n        self.name = name\n',
          'class Animal:\n    def __init__(self, name):\n        self.name = name\n\nclass Dog(Animal):\n    def speak(self):\n        return f"{self.name} says woof"',
          [run('dog', 'print(Dog("Rex").speak())', 'Rex says woof')], ['Dog inherits __init__, so self.name is there.']),
        write('Counted', 'Write Counted(list) that counts how many times add(x) was called, using append underneath.', 'class Counted(list):\n    pass\n',
          'class Counted(list):\n    def __init__(self):\n        super().__init__()\n        self.adds = 0\n\n    def add(self, x):\n        self.adds += 1\n        self.append(x)',
          [run('counts', 'c = Counted()\nc.add(1)\nc.add(2)\nprint(c.adds, len(c))', '2 2')], ['Call super().__init__() first.', 'add increments, then appends.']),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Cache Crawler broke an LRU cache: it keeps only the most recently USED items and throws out the oldest when full.'),
      slide('An OrderedDict remembers order. move_to_end(key) marks a key as newest; popitem(last=False) removes the oldest.', { kind: 'list', name: 'oldest → newest', items: ['"a"', '"b"', '"c"'], highlight: 0 }),
      slide('Every get and every put counts as a use. Check the capacity carefully: the cache may hold exactly that many items.'),
    ],
    warmups: [
      quiz('Warm-up: oldest', 'popitem(last=False) on an OrderedDict removes…', undefined, ['the newest item', 'the oldest item', 'a random item', 'everything'], 1, 'last=False means the front: oldest.'),
      quiz('Warm-up: move', 'What does move_to_end("a") do?', undefined, ['Deletes a', 'Makes a the newest', 'Makes a the oldest', 'Copies a'], 1, 'It moves the key to the end: newest.'),
      quiz('Warm-up: capacity', 'Capacity 2, holding 2 items. You add a third. How many should remain?', undefined, ['1', '2', '3', '0'], 1, 'Evict one to stay at capacity.'),
      quiz('Warm-up: class state', 'Where should each cache keep its own data?', undefined, ['A class variable', 'self.data set in __init__', 'A global', 'Inside get'], 1, 'Per-object state lives on self.'),
      spot('Warm-up: off by one', 'This evicts one item too early. Tap the line.', 'def put(self, k, v):\n    self.data[k] = v\n    if len(self.data) >= self.capacity:\n        self.data.popitem(last=False)', 3, 'It should only evict when len > capacity.'),
      lines('Warm-up: touch on get', 'Return the value and mark it recently used.', ['if key not in self.data:', '    return -1', 'self.data.move_to_end(key)', 'return self.data[key]'], ['self.data.popitem()'], 'Move it to the newest end before returning.'),
      write('Warm-up: newest', 'Finish newest(d): return the last key of an OrderedDict.', 'from collections import OrderedDict\n\ndef newest(d):\n    return None\n', 'from collections import OrderedDict\n\ndef newest(d):\n    return next(reversed(d))',
        [run('last key', 'print(newest(OrderedDict([("a", 1), ("b", 2)])))', 'b')], ['reversed(d) walks from the end.']),
      write('Warm-up: bounded list', 'Finish add(items, x, cap): append x, then drop items from the front until len <= cap. Return items.', 'def add(items, x, cap):\n    return items\n',
        'def add(items, x, cap):\n    items.append(x)\n    while len(items) > cap:\n        items.pop(0)\n    return items', [call('drops oldest', 'add([1, 2], 3, 2)', '[2, 3]'), call('room left', 'add([1], 2, 3)', '[1, 2]')], ['append, then pop(0) while too long.']),
      quiz('Warm-up: -1', 'What should get return for a missing key?', undefined, ['None', '0', '-1', 'KeyError'], 2, 'The task says -1.'),
    ],
  },
};
