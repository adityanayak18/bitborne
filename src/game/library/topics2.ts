/**
 * The rest of the Library: every other idea the 28 courses teach, from tuples and closures to
 * heaps, threads and smart pointers. Same shape as topics.ts; examples live in ./code/*2.ts.
 */
import type { Shelf, Topic } from './types.ts';

/** Shelves added for these topics (the first shelves are in topics.ts). */
export const MORE_SHELVES: Shelf[] = [
  { id: 'text', title: 'Text and data', blurb: 'Tools for words, numbers on screen, patterns and saved data.' },
  { id: 'ds', title: 'Data structures', blurb: 'Clever ways to arrange data: stacks, queues, trees, graphs and more.' },
  { id: 'algo2', title: 'Problem-solving patterns', blurb: 'The tricks behind fast answers in contests and interviews.' },
  { id: 'func2', title: 'Functions, levelled up', blurb: 'Functions as values, closures, generators and more.' },
  { id: 'objects2', title: 'Designing with objects', blurb: 'Interfaces, generics, enums and other tools for bigger programs.' },
  { id: 'programs', title: 'Files and bigger programs', blurb: 'Saving data, splitting code into files, testing and fixing bugs.' },
  { id: 'async', title: 'Doing many things at once', blurb: 'Waiting without freezing, and running work side by side.' },
  { id: 'memory2', title: 'Memory, deeper', blurb: 'How values are copied, shared, moved and cleaned up.' },
];

const T = (t: Topic) => t;

export const MORE_TOPICS: Topic[] = [
  // ─────────────────────────── First steps, extra ───────────────────────────
  T({
    id: 'constants', shelf: 'start', title: 'Constants',
    idea: 'A constant is a value that never changes once it is set, like the number of days in a week.',
    theory: [
      'Constants protect values that must not change by accident. JavaScript uses const, Java uses final, C and C++ use const (and C’s #define), and C++ adds constexpr for values worked out while compiling.',
      'Python has no real constants: by agreement, a name in CAPITALS means “please don’t change this”.',
    ],
    plain: 'A constant is written in pen; a variable is written in pencil.',
    uses: ['Game rules like MAX_LIVES = 3, maths values like PI, settings.'],
    mistakes: ['Trying to change a constant later (it’s an error in most languages).', 'Typing the same magic number in many places instead of naming it once.'],
  }),
  T({
    id: 'random', shelf: 'start', title: 'Random numbers',
    idea: 'Random numbers make programs unpredictable: dice rolls, shuffled cards, surprise enemies.',
    theory: [
      'Computers make pseudo-random numbers: a formula produces numbers that look random, starting from a seed.',
      'Using the same seed gives the same sequence every time, which is handy for testing. Python has random, JavaScript Math.random(), Java Random, C rand() and C++ <random>.',
    ],
    plain: 'Rolling a dice inside the computer.',
    uses: ['Games, quizzes in a random order, simulations.'],
    mistakes: ['Getting the range wrong by one (does it include the top number?).', 'In C, forgetting to seed with srand, so every run gives the same numbers.'],
  }),

  // ─────────────────────────── Text and data ───────────────────────────
  T({
    id: 'stringtools', shelf: 'text', title: 'String tools: split, join, find, replace',
    idea: 'Strings come with tools to cut text into pieces, glue pieces together, search and replace.',
    theory: [
      'split breaks a sentence into a list of words at a separator; join does the opposite. find (or indexOf) tells you where a piece of text is, and replace swaps one piece for another.',
      'Strings in Python, JavaScript and Java can’t be changed in place: these tools return a new string. C works with character arrays directly, using functions from <string.h>.',
    ],
    plain: 'Scissors to cut a sentence into words, glue to stick them back, and a highlighter to find a word.',
    uses: ['Reading data like "Sam,12,London", counting words, cleaning up what someone typed.'],
    mistakes: ['Forgetting that replace returns a new string (the old one is unchanged).', 'Not handling extra spaces around the pieces.'],
  }),
  T({
    id: 'formatting', shelf: 'text', title: 'Formatting output',
    idea: 'Formatting controls exactly how values look: decimal places, padding into columns, and placing values inside text.',
    theory: [
      'Placeholders mark where values go: f"{x:.2f}" in Python, `${x}` and toFixed(2) in JavaScript, String.format("%.2f", x) in Java, printf("%.2f", x) in C, and std::fixed with setprecision in C++.',
      'Widths pad a value to line up columns: %5d puts a number in 5 spaces.',
    ],
    plain: 'Filling in a form neatly: every number in its box, prices always with two pennies.',
    uses: ['Prices, scoreboards and tables that line up, times like 07:05.'],
    mistakes: ['Joining numbers and text by hand and getting long decimals like 0.30000000000000004.'],
  }),
  T({
    id: 'regex', shelf: 'text', title: 'Regular expressions (patterns)', only: ['python', 'js', 'java', 'cpp'],
    idea: 'A regular expression is a pattern that matches text, like “any number of digits” or “something that looks like an email”.',
    theory: [
      'Special symbols describe the pattern: \\d is a digit, \\w a letter or digit, + means “one or more”, * “zero or more”, and [abc] any one of a, b or c.',
      'You can test whether text matches, find every match, or replace matches. Python has re, JavaScript /pattern/, Java java.util.regex and C++ <regex>.',
    ],
    plain: 'A search with wildcards: “find every word that starts with c and ends with t”.',
    uses: ['Checking emails and phone numbers, pulling numbers out of text, find and replace.'],
    mistakes: ['Writing huge patterns nobody can read.', 'Forgetting to escape special characters like . and ?.'],
  }),
  T({
    id: 'json', shelf: 'text', title: 'JSON (saving and sending data)', only: ['python', 'js'],
    idea: 'JSON is a text format for data: objects, lists, numbers and strings that any language can read.',
    theory: [
      'JSON looks like JavaScript objects: {"name": "Sam", "scores": [3, 9]}. Keys must be in double quotes.',
      'Turning data into JSON text is serialising (JSON.stringify, json.dumps); turning text back into data is parsing (JSON.parse, json.loads).',
    ],
    plain: 'Packing your data into a labelled parcel so another program (or another computer) can unpack it.',
    uses: ['Saving game progress, talking to web servers, settings files.'],
    mistakes: ['Single quotes or a trailing comma, which aren’t allowed in JSON.', 'Parsing text that might not be valid JSON without a try/catch.'],
  }),

  // ─────────────────────────── Data structures ───────────────────────────
  T({
    id: 'sets', shelf: 'ds', title: 'Sets',
    idea: 'A set holds values with no duplicates, and checks “is this in here?” very fast.',
    theory: [
      'Adding a value that’s already in a set does nothing. Order isn’t guaranteed (except sorted sets like C++ set and Java TreeSet).',
      'Sets can be combined: union (in either), intersection (in both) and difference (in one but not the other).',
      'Python has set, JavaScript Set, Java HashSet and C++ set and unordered_set. C has none built in.',
    ],
    plain: 'A sticker album: you can only stick each sticker in once, and you can quickly check if you already have one.',
    uses: ['Removing duplicates, tracking visited places, finding common friends.'],
    mistakes: ['Expecting a set to keep things in the order you added them.'],
  }),
  T({
    id: 'tuples', shelf: 'ds', title: 'Tuples and pairs', only: ['python', 'cpp', 'java'],
    idea: 'A tuple bundles a few values together into one fixed group, like a point (x, y).',
    theory: [
      'Python tuples are like lists that can’t change: point = (3, 4). You can unpack them: x, y = point.',
      'C++ has pair and tuple. Java uses a small class, or a record in newer versions.',
      'Functions often return a tuple to hand back more than one value.',
    ],
    plain: 'A lunchbox with fixed compartments: sandwich here, apple there.',
    uses: ['Coordinates, a name with a score, returning two answers from a function.'],
    mistakes: ['Trying to change an item inside a Python tuple.'],
  }),
  T({
    id: 'grids', shelf: 'ds', title: 'Grids (2D lists and arrays)',
    idea: 'A grid is a list of lists: rows and columns, reached with two numbers, grid[row][col].',
    theory: [
      'grid[1][2] means “row 1, then column 2”. Both start at 0.',
      'Use nested loops to visit every cell: the outer loop picks a row, the inner loop walks along it.',
    ],
    plain: 'A chessboard or a cinema seating plan: row letter, seat number.',
    uses: ['Game boards, maps, pictures made of pixels, spreadsheets.'],
    mistakes: ['Mixing up rows and columns.', 'In Python, making rows with [[0] * 3] * 3, which makes three copies of the SAME row.'],
  }),
  T({
    id: 'nesteddata', shelf: 'ds', title: 'Nested data', only: ['python', 'js', 'java', 'cpp'],
    idea: 'Collections can hold other collections: a dictionary of lists, a list of objects, and so on.',
    theory: [
      'Real data is often nested: each student has a list of scores, each class has a list of students.',
      'Reach inside step by step: school["7B"][0]["name"] means “class 7B, first student, their name”.',
    ],
    plain: 'Boxes inside boxes: a school box holds class boxes, which hold student boxes.',
    uses: ['Game saves, data from websites, anything with groups of groups.'],
    mistakes: ['Getting lost in the levels: print a part at a time to see its shape.'],
  }),
  T({
    id: 'stacks', shelf: 'ds', title: 'Stacks and queues',
    idea: 'A stack is last in, first out (LIFO); a queue is first in, first out (FIFO).',
    theory: [
      'A stack adds and removes at the top: push and pop. The undo button is a stack.',
      'A queue adds at the back and removes from the front. A printer’s list of jobs is a queue.',
      'Both are lists with rules, and the rules make some problems (like checking brackets) easy.',
    ],
    plain: 'A stack of plates: you take the top one first. A queue at the shop: whoever came first is served first.',
    uses: ['Undo, the back button, matching brackets, breadth-first search.'],
    mistakes: ['Popping from an empty stack.', 'Using a slow list remove-from-the-front for a big queue (use a deque).'],
  }),
  T({
    id: 'linkedlists', shelf: 'ds', title: 'Linked lists',
    idea: 'A linked list is a chain of nodes: each node holds a value and a link to the next node.',
    theory: [
      'There are no numbered positions: to reach the 5th item you follow links from the head.',
      'Adding or removing at the front is instant, because you only change a link, not move every item.',
      'The last node links to nothing (None, null or NULL), which marks the end.',
    ],
    plain: 'A treasure hunt: each clue tells you where the next clue is hidden.',
    uses: ['Undo histories, playlists, the building block for stacks, queues and graphs.'],
    mistakes: ['Losing the rest of the chain by changing a link in the wrong order.', 'Forgetting to stop at the end (null).'],
  }),
  T({
    id: 'trees', shelf: 'ds', title: 'Trees and binary search trees',
    idea: 'A tree is nodes with children. In a binary search tree, smaller values go left and bigger ones right.',
    theory: [
      'The top node is the root; nodes with no children are leaves. Each node in a binary tree has at most two children.',
      'In a binary search tree (BST) every value in the left branch is smaller and every value in the right branch is bigger, so finding a value is like binary search.',
      'Trees are naturally recursive: a tree is a node plus two smaller trees.',
    ],
    plain: 'A family tree, or a game of “higher or lower”: each answer sends you left or right.',
    uses: ['Folders on a computer, the page structure of HTML, fast sorted lookups.'],
    mistakes: ['Forgetting the empty-tree base case in recursive code.'],
  }),
  T({
    id: 'graphs', shelf: 'ds', title: 'Graphs and breadth-first search',
    idea: 'A graph is points (nodes) joined by lines (edges). Breadth-first search explores it ring by ring.',
    theory: [
      'Graphs model connections: towns and roads, friends and friendships. Store them as an adjacency list: each node with a list of its neighbours.',
      'Breadth-first search (BFS) uses a queue to visit the start, then all its neighbours, then theirs, so it finds the fewest steps between two nodes. Depth-first search (DFS) goes deep down one path first.',
      'Keep a visited set, or you will walk in circles forever.',
    ],
    plain: 'Ripples in a pond: BFS spreads out ring by ring from where the stone fell.',
    uses: ['Maps and routes, social networks, mazes, game AI.'],
    mistakes: ['Not tracking visited nodes.'],
  }),
  T({
    id: 'hashtables', shelf: 'ds', title: 'Hash tables (how maps work inside)', only: ['c', 'cpp', 'java'],
    idea: 'A hash table turns a key into a number (a hash) that says which bucket to store it in, so lookups are instant.',
    theory: [
      'A hash function turns a key like "apple" into a number. That number, modulo the table size, picks a bucket.',
      'Two keys can land in the same bucket (a collision), so each bucket holds a small list.',
      'Python dicts, JavaScript objects and Maps, Java HashMap and C++ unordered_map are all hash tables. In Java, objects used as keys need matching equals and hashCode.',
    ],
    plain: 'A coat check: your ticket number tells the attendant exactly which hook your coat is on, with no searching.',
    uses: ['Any fast lookup: usernames, word counts, caches.'],
    mistakes: ['In Java, overriding equals without hashCode.'],
  }),
  T({
    id: 'heaps', shelf: 'ds', title: 'Heaps and priority queues',
    idea: 'A priority queue always hands you the smallest (or biggest) item first, however they were added.',
    theory: [
      'It’s usually built as a heap: a tree kept in a list where each parent is smaller than its children, so the smallest is always at the top.',
      'Adding and removing take about log n steps. Python has heapq, Java PriorityQueue and C++ priority_queue; in JavaScript and C you build one yourself.',
    ],
    plain: 'A hospital waiting room: the most urgent patient is seen first, not the one who arrived first.',
    uses: ['Shortest routes (Dijkstra), scheduling tasks, finding the top 10 scores.'],
    mistakes: ['Expecting the whole heap to be sorted (only the top is guaranteed).', 'Forgetting C++’s priority_queue gives the BIGGEST first.'],
  }),
  T({
    id: 'tries', shelf: 'ds', title: 'Tries (word trees)',
    idea: 'A trie stores words letter by letter along branches, so words sharing a start share a path.',
    theory: [
      'Each node has children keyed by letter. "car" and "cat" share the c → a path and split at the last letter.',
      'Mark the nodes where a word ends. Finding every word with a prefix means walking the prefix, then collecting everything below it.',
    ],
    plain: 'A dictionary’s thumb tabs: go to C, then A, and every “ca…” word is right there.',
    uses: ['Autocomplete, spell-checkers, word games.'],
    mistakes: ['Forgetting to mark where words end, so "ca" looks like a word.'],
  }),

  // ─────────────────────────── Algorithms, extra ───────────────────────────
  T({
    id: 'moresorting', shelf: 'algo', title: 'Insertion sort and merge sort',
    idea: 'Insertion sort slides each item into place; merge sort splits the list in half, sorts the halves and merges them.',
    theory: [
      'Insertion sort works like sorting cards in your hand: take the next card and slide it left until it fits. It’s fast on small or nearly sorted lists.',
      'Merge sort is divide and conquer: split until pieces have one item, then merge pairs of sorted pieces. It always takes about n log n steps.',
    ],
    plain: 'Sorting a hand of cards (insertion), or splitting a class into pairs, sorting each pair, then merging groups (merge).',
    uses: ['Understanding how built-in sorts work; merge sort for huge data.'],
    mistakes: ['Off-by-one errors when merging the two halves.'],
  }),
  T({
    id: 'prefixsums', shelf: 'algo2', title: 'Prefix sums',
    idea: 'A prefix sum list stores running totals, so the sum of any slice takes one subtraction.',
    theory: [
      'prefix[i] is the total of the first i items. Then the sum from position a to b is prefix[b + 1] - prefix[a].',
      'Building it takes one pass; after that every range question is instant instead of a loop.',
    ],
    plain: 'A car’s mileage counter: subtract the morning reading from the evening reading to get today’s distance.',
    uses: ['Totals over ranges of days, scores in a slice of a game.'],
    mistakes: ['Being one position out: the prefix list is one longer than the original.'],
  }),
  T({
    id: 'twopointers', shelf: 'algo2', title: 'Two pointers and sliding windows',
    idea: 'Two positions move through a list together, so one pass does the work of a loop inside a loop.',
    theory: [
      'Two pointers: on a sorted list, start one at each end and move them inwards. Perfect for “find two numbers that add to a target”.',
      'Sliding window: keep a window of k items and slide it one step at a time, adding the new item and removing the old one, instead of re-adding the whole window.',
    ],
    plain: 'Reading a long line of text through a cardboard window that slides along.',
    uses: ['Best k days in a row, pairs with a sum, the longest stretch without repeats.'],
    mistakes: ['Using two pointers on an unsorted list when the trick needs it sorted.'],
  }),
  T({
    id: 'greedy', shelf: 'algo2', title: 'Greedy choices',
    idea: 'A greedy algorithm takes the best-looking choice at each step and never goes back.',
    theory: [
      'Paying 63p with the fewest coins: take the biggest coin that fits, again and again (50, 10, 2, 1).',
      'Greedy is fast and simple but isn’t always right. With coins of 1, 3 and 4, greedy pays 6 as 4+1+1, but 3+3 is better. Then you need dynamic programming.',
    ],
    plain: 'Always grabbing the biggest slice of pizza on offer.',
    uses: ['Change-making, scheduling the most activities, simple route choices.'],
    mistakes: ['Assuming greedy is correct without checking a tricky example.'],
  }),
  T({
    id: 'backtracking', shelf: 'algo2', title: 'Backtracking',
    idea: 'Backtracking tries a choice, explores everything after it, then undoes the choice and tries the next.',
    theory: [
      'It’s recursion over choices: choose, explore, un-choose. It explores every possibility in an organised way.',
      'You can stop early (prune) when a partial answer can’t work, which saves a lot of time.',
    ],
    plain: 'Walking a maze: at a dead end, step back to the last fork and try the other way.',
    uses: ['Puzzles like sudoku, all orderings (permutations) and selections (subsets) of items, mazes.'],
    mistakes: ['Forgetting to undo the choice before trying the next one.'],
  }),
  T({
    id: 'dp', shelf: 'algo2', title: 'Dynamic programming and memoisation',
    idea: 'Dynamic programming solves a big problem by saving the answers to its small sub-problems so none is solved twice.',
    theory: [
      'Plain recursive Fibonacci recalculates the same values millions of times. Memoisation stores each answer the first time, so it’s computed once.',
      'Bottom-up DP fills a table from the smallest case upwards, like counting the fewest coins for 1p, then 2p, then 3p…',
      'Look for a problem whose answer is built from answers to smaller versions of itself.',
    ],
    plain: 'Writing answers in the margin of your homework so you never work out the same sum twice.',
    uses: ['Fewest coins, counting paths in a grid, the longest common part of two words.'],
    mistakes: ['Forgetting the starting values of the table.', 'Using DP where a simple loop would do.'],
  }),
  T({
    id: 'bits', shelf: 'algo2', title: 'Bits and bit tricks',
    idea: 'Every number is stored as bits (0s and 1s), and bit operators work on those bits directly.',
    theory: [
      '13 in binary is 1101. & (and), | (or), ^ (xor) and ~ (not) combine bits; << and >> shift them left or right (doubling or halving).',
      'Tricks: n & 1 tells you if n is odd, n & (n - 1) removes the lowest 1 bit, and a single number can store eight on/off switches.',
    ],
    plain: 'A row of light switches: each switch is a bit, and the whole row spells a number.',
    uses: ['Flags and settings, fast maths, graphics, compression.'],
    mistakes: ['Mixing up & (bits) and && (logic).'],
  }),

  // ─────────────────────────── Functions, levelled up ───────────────────────────
  T({
    id: 'lambdas', shelf: 'func2', title: 'Functions as values and lambdas',
    idea: 'Functions can be stored in variables and passed to other functions, and a lambda is a small function with no name.',
    theory: [
      'Passing a function lets another function decide when to call it: a callback.',
      'Lambdas are written in one short line: lambda x: x * 2 (Python), x => x * 2 (JavaScript), x -> x * 2 (Java), [](int x) { return x * 2; } (C++). C uses function pointers instead.',
    ],
    plain: 'Handing a friend a recipe card instead of the cake, so they can bake it whenever they need it.',
    uses: ['Sorting by a rule, button clicks, applying the same job to every item.'],
    mistakes: ['Calling the function (f()) when you meant to pass it (f).'],
  }),
  T({
    id: 'mapfilter', shelf: 'func2', title: 'map, filter and reduce', only: ['python', 'js', 'java', 'cpp'],
    idea: 'map changes every item, filter keeps only some items, and reduce combines all items into one answer.',
    theory: [
      'Each takes a function: map(double, nums), filter(is_even, nums), and reduce(add, nums) for a total.',
      'JavaScript arrays have .map, .filter and .reduce. Java uses streams. C++ has transform, copy_if and accumulate. Python also has comprehensions for the same jobs.',
    ],
    plain: 'A factory line: one machine paints every toy (map), one throws out broken ones (filter), one packs them all into a box (reduce).',
    uses: ['Totals, prices with tax, picking out passed students.'],
    mistakes: ['Forgetting the starting value for reduce.'],
  }),
  T({
    id: 'comprehensions', shelf: 'func2', title: 'Comprehensions', only: ['python'],
    idea: 'A comprehension builds a new list (or dict or set) from another in one readable line.',
    theory: [
      '[x * 2 for x in nums] doubles every item. [x for x in nums if x > 0] keeps only positives.',
      'There are dict comprehensions {k: v for …} and set comprehensions {…} too.',
    ],
    plain: 'A one-line recipe: “for every apple in the basket, if it’s red, slice it”.',
    uses: ['Transforming and filtering lists quickly.'],
    mistakes: ['Cramming so much into one line that nobody can read it.'],
  }),
  T({
    id: 'closures', shelf: 'func2', title: 'Closures', only: ['python', 'js', 'cpp'],
    idea: 'A closure is a function that remembers the variables around it, even after the outer function has finished.',
    theory: [
      'When a function is made inside another, it keeps access to the outer function’s variables. Each call of the outer function makes a fresh set.',
      'This lets you build counters and settings that are private: nothing else can touch them.',
    ],
    plain: 'A backpack: the inner function carries the variables it needs wherever it goes.',
    uses: ['Counters, making functions with settings baked in, private state.'],
    mistakes: ['Creating closures in a loop and expecting each to remember a different value (in Python they share the variable).'],
  }),
  T({
    id: 'iterators', shelf: 'func2', title: 'Iterators and generators', only: ['python', 'js', 'java', 'cpp'],
    idea: 'An iterator hands out items one at a time; a generator is a function that produces items lazily with yield.',
    theory: [
      'A for loop asks an iterator for the next item until there are none left.',
      'A generator (yield in Python, function* in JavaScript) pauses after each item and continues when asked, so it can produce huge or endless sequences without storing them.',
      'Java uses Iterator and Iterable; C++ uses begin() and end() iterators.',
    ],
    plain: 'A ticket machine that prints the next number only when someone pulls a ticket.',
    uses: ['Reading huge files line by line, endless sequences, custom collections in for loops.'],
    mistakes: ['Trying to loop over a used-up generator a second time.'],
  }),
  T({
    id: 'decorators', shelf: 'func2', title: 'Decorators and context managers', only: ['python'],
    idea: 'A decorator wraps a function to add extra behaviour; a context manager (with) sets something up and always cleans it up.',
    theory: [
      '@timer above a function is short for func = timer(func): the decorator returns a new function that calls the old one plus extra work.',
      'with open(...) as f: is a context manager: the file is closed automatically, even if an error happens.',
    ],
    plain: 'Gift-wrapping a present (decorator), and a door that always closes itself behind you (with).',
    uses: ['Logging, timing, checking permissions, opening files and locks safely.'],
    mistakes: ['Forgetting to return the wrapper function from a decorator.'],
  }),

  // ─────────────────────────── Designing with objects ───────────────────────────
  T({
    id: 'encapsulation', shelf: 'objects2', title: 'Encapsulation (private data)', only: ['python', 'js', 'java', 'cpp'],
    idea: 'Encapsulation hides an object’s data and only lets the outside change it through methods that check the rules.',
    theory: [
      'Fields are made private (private in Java and C++, # in JavaScript, a leading _ by agreement in Python) and reached through methods.',
      'A bank account shouldn’t let anyone set balance = -1000; a deposit method can refuse bad amounts.',
    ],
    plain: 'A vending machine: you press buttons, but you can’t reach in and grab the money.',
    uses: ['Keeping objects valid, changing how something works inside without breaking other code.'],
    mistakes: ['Making everything public “to make it easier”.'],
  }),
  T({
    id: 'objectmethods', shelf: 'objects2', title: 'Printing and comparing objects', only: ['python', 'js', 'java', 'cpp'],
    idea: 'Objects can say how they print and how they compare, by defining special methods.',
    theory: [
      'Python uses special methods like __str__ (how it prints), __eq__ (==) and __add__ (+). Java uses toString, equals and hashCode. C++ overloads operators like << and ==. JavaScript uses toString.',
      'Without them, printing an object shows something unhelpful, and == only checks whether it’s the very same object.',
    ],
    plain: 'Teaching your object to introduce itself politely, and to know when it’s the same as another.',
    uses: ['Readable printing, comparing points or money, adding vectors with +.'],
    mistakes: ['In Java, comparing objects with == instead of equals.'],
  }),
  T({
    id: 'statics', shelf: 'objects2', title: 'Static members', only: ['python', 'js', 'java', 'cpp'],
    idea: 'A static field or method belongs to the class itself, shared by every object, not to one object.',
    theory: [
      'An instance field (like a dog’s name) is different for each object. A static field (like how many dogs exist) is shared by all.',
      'Static methods are called on the class, Math.max(…), with no object needed.',
    ],
    plain: 'A class register on the classroom wall is shared by everyone; each student’s pencil case is their own.',
    uses: ['Counters of objects, helper functions, constants of a class.'],
    mistakes: ['Storing per-object data in a static field, so all objects share it by accident.'],
  }),
  T({
    id: 'interfaces', shelf: 'objects2', title: 'Interfaces and abstract classes', only: ['python', 'java', 'cpp'],
    idea: 'An interface is a promise of which methods a class will have, without saying how they work.',
    theory: [
      'An abstract class or interface lists methods that every child must write. You can’t make an object of it directly.',
      'Code can then work with “anything that can draw()”, without caring whether it’s a circle or a square. That’s polymorphism.',
      'Java has interface and abstract, C++ uses pure virtual functions (= 0), and Python uses ABC with @abstractmethod.',
    ],
    plain: 'A job advert: “must be able to drive”. Anyone who can drive gets the job, whatever car they learnt in.',
    uses: ['Shapes that all have area(), plug-ins, swapping one part for another.'],
    mistakes: ['Forgetting to implement one of the promised methods.'],
  }),
  T({
    id: 'composition', shelf: 'objects2', title: 'Composition over inheritance', only: ['python', 'js', 'java', 'cpp'],
    idea: 'Composition builds objects from other objects (a car HAS an engine) instead of inheriting (a car IS a vehicle).',
    theory: [
      'Inheritance chains get rigid: a FlyingSwimmingRobotDog is hard to fit into one family tree.',
      'With composition an object holds parts and passes jobs to them. Parts can be swapped, even while the program runs.',
    ],
    plain: 'Building with LEGO pieces instead of carving a single statue.',
    uses: ['Game characters with swappable weapons or abilities, flexible designs.'],
    mistakes: ['Using inheritance just to reuse a little code.'],
  }),
  T({
    id: 'enums', shelf: 'objects2', title: 'Enums',
    idea: 'An enum is a type with a fixed list of named values, like the four directions or the days of the week.',
    theory: [
      'Named values (Direction.NORTH) are clearer and safer than magic numbers (0) or strings ("north") that can be misspelt.',
      'Java, C, C++ and Python have enums. JavaScript has none built in, so a frozen object does the job.',
    ],
    plain: 'A traffic light can only be red, amber or green, never purple.',
    uses: ['Directions, game states (menu, playing, paused), card suits.'],
    mistakes: ['Using plain numbers and forgetting which one meant what.'],
  }),
  T({
    id: 'generics', shelf: 'objects2', title: 'Generics and templates', only: ['java', 'cpp'],
    idea: 'Generics (Java) and templates (C++) let you write a class or function once that works with any type.',
    theory: [
      'List<String> in Java and vector<int> in C++ are generic: the same code works for strings, numbers or your own classes, and the compiler checks the types.',
      'You write your own with a type parameter: class Box<T> in Java, template <typename T> in C++.',
    ],
    plain: 'A box that can hold anything, but once you label it “books”, you can only put books in.',
    uses: ['Collections, utility functions like max that work for any type.'],
    mistakes: ['In Java, using raw types (List instead of List<String>) and losing the safety.'],
  }),
  T({
    id: 'optional', shelf: 'objects2', title: 'Optional values and null safety', only: ['js', 'java', 'cpp'],
    idea: 'An optional value says clearly “there may be nothing here”, so you remember to check.',
    theory: [
      'null (or undefined) causes crashes when code forgets to check it: the famous NullPointerException.',
      'Java has Optional, C++ has std::optional, and JavaScript has ?. (stop if missing) and ?? (use a default if missing).',
    ],
    plain: 'A parcel marked “may be empty: check before using”.',
    uses: ['Searching for something that might not exist, settings with defaults.'],
    mistakes: ['Calling .get() on an empty Optional without checking.'],
  }),
  T({
    id: 'records', shelf: 'objects2', title: 'Records and pattern matching', only: ['java'],
    idea: 'A record is a short way to make a class that just holds data; pattern matching checks an object’s type and unpacks it in one go.',
    theory: [
      'record Point(int x, int y) {} creates the fields, constructor, equals, hashCode and toString for you.',
      'switch with patterns and sealed interfaces let the compiler check you handled every kind of object.',
      'Records need Java 16 or newer; pattern-matching switch needs Java 21.',
    ],
    plain: 'A pre-printed form: the boxes are already there, you just fill them in.',
    uses: ['Data that is just values: points, results, messages.'],
    mistakes: ['Trying to change a record’s fields (they’re final).'],
  }),

  // ─────────────────────────── Language specials ───────────────────────────
  T({
    id: 'destructuring', shelf: 'func2', title: 'Destructuring, spread, ?. and ??', only: ['js'],
    idea: 'Destructuring unpacks values from arrays and objects into variables; spread (...) copies them out.',
    theory: [
      'const { name, age } = player pulls out two properties. const [first, second] = list pulls out two items.',
      '...spread copies an array or object into a new one: [...a, ...b]. obj?.prop stops safely if obj is missing, and a ?? b uses b only when a is null or undefined.',
    ],
    plain: 'Unpacking a suitcase straight into the right drawers.',
    uses: ['Function settings, copying and merging objects, reading nested data safely.'],
    mistakes: ['Thinking spread makes a deep copy (nested objects are still shared).'],
  }),
  T({
    id: 'thisbinding', shelf: 'func2', title: 'this, call, apply and bind', only: ['js'],
    idea: 'In JavaScript, this means “the object the function was called on”, and it depends on HOW the function is called.',
    theory: [
      'player.greet() sets this to player. The same function called on its own loses its this.',
      'bind makes a copy of a function with this fixed; call and apply call it once with a chosen this. Arrow functions don’t have their own this: they use the one around them.',
    ],
    plain: '“Me” means a different person depending on who is speaking.',
    uses: ['Methods passed as callbacks, event handlers.'],
    mistakes: ['Passing obj.method as a callback and losing this.'],
  }),
  T({
    id: 'wrappers', shelf: 'objects2', title: 'Wrapper types and autoboxing', only: ['java'],
    idea: 'Every Java primitive (int, double…) has an object version (Integer, Double…) that collections need.',
    theory: [
      'List<int> isn’t allowed; List<Integer> is. Java converts between int and Integer automatically (autoboxing).',
      'Wrapper objects can be null, and comparing them with == compares objects, not values: use equals.',
    ],
    plain: 'Putting a loose coin into a little case so it can go on the shelf with the others.',
    uses: ['Collections of numbers, parsing text with Integer.parseInt.'],
    mistakes: ['Comparing two Integer objects with == (it works for small numbers, then suddenly doesn’t).'],
  }),

  // ─────────────────────────── Files and bigger programs ───────────────────────────
  T({
    id: 'files', shelf: 'programs', title: 'Reading and writing files',
    idea: 'Files let a program save data that’s still there next time, and read data others made.',
    theory: [
      'Open the file, read or write, then close it. Opening for writing replaces the file; append mode adds to the end.',
      'Reading line by line is the usual way to handle text files. Always close files: Python’s with and C++’s fstream do it for you.',
    ],
    plain: 'A notebook: the program writes notes in it, puts it away, and can read them back tomorrow.',
    uses: ['Saving high scores, reading data sets, logs.'],
    mistakes: ['Writing when you meant to append, wiping the file.', 'Not checking the file actually opened.'],
  }),
  T({
    id: 'modules', shelf: 'programs', title: 'Modules, imports and headers',
    idea: 'Big programs are split into files; imports (or #include) bring code from one file into another.',
    theory: [
      'A module is a file of related code. import math (Python), import java.util.* (Java), #include <stdio.h> (C), and import { add } from "./math.js" (JavaScript) all bring code in.',
      'Standard libraries are modules that come with the language: maths, random, dates, collections.',
      'C and C++ split code into .h headers (what exists) and .c/.cpp files (how it works). C++ namespaces stop names clashing.',
    ],
    plain: 'A toolbox with labelled drawers: you open just the drawer you need.',
    uses: ['Organising projects, reusing other people’s code.'],
    mistakes: ['Two files importing each other in a circle.', 'Naming your own file the same as a library (like random.py).'],
  }),
  T({
    id: 'cmdargs', shelf: 'programs', title: 'Command-line arguments', only: ['python', 'java', 'c', 'cpp'],
    idea: 'Arguments are words typed after the program’s name when you run it, like a file name to open.',
    theory: [
      'In C and C++, main(int argc, char *argv[]) receives them: argc is how many, argv the words. Java gets String[] args and Python sys.argv.',
      'argv[0] is usually the program’s own name in C, C++ and Python; Java’s args starts with the first real argument.',
    ],
    plain: 'Telling a taxi driver where to go as you get in.',
    uses: ['Tools like “copy a.txt b.txt”, settings for a program.'],
    mistakes: ['Reading an argument that wasn’t given (check the count first).'],
  }),
  T({
    id: 'preprocessor', shelf: 'programs', title: 'The preprocessor (#include, #define)', only: ['c', 'cpp'],
    idea: 'Before compiling, the preprocessor pastes in files and replaces names: #include, #define and #if.',
    theory: [
      '#include pastes another file in. #define NAME value replaces NAME everywhere before compiling.',
      'Macros like #define SQUARE(x) ((x) * (x)) look like functions but are text replacement, so brackets matter. #ifdef switches code on or off.',
    ],
    plain: 'A find-and-replace done on your code before the compiler reads it.',
    uses: ['Including libraries, constants, debug-only code, header guards.'],
    mistakes: ['Macros without brackets: SQUARE(1 + 2) without them gives 5, not 9.'],
  }),
  T({
    id: 'debugging', shelf: 'programs', title: 'Finding and fixing bugs',
    idea: 'Debugging is detective work: find where the program does something different from what you expected.',
    theory: [
      'Read the error message from the bottom: it says what went wrong and on which line.',
      'If there’s no error but a wrong answer, print the values step by step (or use a debugger) until you find the first line where they go wrong.',
      'Common culprits: off-by-one loops, = instead of ==, wrong variable names, and integer division.',
    ],
    plain: 'Following muddy footprints back to find where the dog came in.',
    uses: ['Every single day of programming.'],
    mistakes: ['Changing random things and hoping.', 'Ignoring the line number in the error.'],
  }),
  T({
    id: 'testing', shelf: 'programs', title: 'Testing your code',
    idea: 'Tests are small programs that check your code gives the right answers, automatically.',
    theory: [
      'An assertion says “this must be true”: assert add(2, 3) == 5. If it isn’t, the test fails loudly.',
      'Test normal cases, edge cases (empty lists, zero, negative numbers) and wrong input. Real projects use frameworks like pytest, Jest, JUnit and GoogleTest.',
    ],
    plain: 'A teacher’s answer sheet: run the homework, compare the answers, mark anything wrong.',
    uses: ['Catching bugs before players do, changing code safely.'],
    mistakes: ['Only testing the easy case.'],
  }),
  T({
    id: 'customerrors', shelf: 'safe', title: 'Your own errors and validation', only: ['python', 'js', 'java', 'cpp'],
    idea: 'You can raise (throw) your own errors when input breaks the rules, with a clear message.',
    theory: [
      'raise ValueError("age can’t be negative") in Python, throw new Error(...) in JavaScript, throw new IllegalArgumentException(...) in Java and throw std::invalid_argument(...) in C++.',
      'You can make your own error classes by inheriting from the built-in ones, so callers can catch exactly that kind.',
    ],
    plain: 'A bouncer at the door: if your ticket is fake, you’re stopped right there with a reason.',
    uses: ['Checking input to functions, refusing impossible game moves.'],
    mistakes: ['Failing silently instead of raising, so the bug shows up much later.'],
  }),

  // ─────────────────────────── Doing many things at once ───────────────────────────
  T({
    id: 'async', shelf: 'async', title: 'Async code: promises and await', only: ['python', 'js'],
    idea: 'Async code starts slow jobs (like downloads) and carries on, coming back when each one finishes.',
    theory: [
      'A promise (JavaScript) is a value that will arrive later. await pauses an async function until it arrives, without freezing the whole program.',
      'Several jobs can wait at the same time, so three 1-second downloads take about 1 second, not 3. Python does this with asyncio.',
    ],
    plain: 'Ordering food at a café: you get a buzzer and sit down, instead of standing at the counter.',
    uses: ['Loading data from the internet, timers, reading files without freezing the screen.'],
    mistakes: ['Forgetting await, so you get a promise instead of the value.', 'Waiting for jobs one by one when they could run together.'],
  }),
  T({
    id: 'threads', shelf: 'async', title: 'Threads and concurrency', only: ['python', 'java', 'cpp'],
    idea: 'Threads run parts of a program at the same time, so a multi-core computer can do several jobs at once.',
    theory: [
      'Start a thread with a job, then join it (wait for it to finish).',
      'When threads share data they can clash (a race condition). A lock (mutex) lets only one thread change the data at a time.',
      'Java has Thread and ExecutorService, C++ has std::thread, std::mutex and std::async, and Python has threading.',
    ],
    plain: 'Several cooks in one kitchen: faster, but they must take turns with the one oven.',
    uses: ['Processing big files in parallel, keeping an app responsive, servers.'],
    mistakes: ['Sharing data without a lock.', 'Forgetting to join threads.'],
  }),

  // ─────────────────────────── Memory, deeper ───────────────────────────
  T({
    id: 'references', shelf: 'memory2', title: 'References and copies', only: ['python', 'js', 'java', 'cpp'],
    idea: 'Copying a list or object variable usually copies a REFERENCE to the same thing, not the thing itself.',
    theory: [
      'b = a with a list or object means both names point at one list: change it through b and a sees the change too.',
      'To get a separate copy, copy it on purpose: a.copy() or list(a) in Python, [...a] in JavaScript, new ArrayList<>(a) in Java. Nested data needs a deep copy.',
      'C++ is the other way round: = copies the whole vector, and you use a reference (&) to share.',
    ],
    plain: 'Two remote controls for the same TV, versus buying a second TV.',
    uses: ['Avoiding “why did my other list change?!” bugs, passing big data cheaply.'],
    mistakes: ['Changing a list inside a function and not realising the caller’s list changed too.'],
  }),
  T({
    id: 'pointerarith', shelf: 'memory2', title: 'Pointer arithmetic and arrays', only: ['c', 'cpp'],
    idea: 'An array’s name acts like a pointer to its first item, and p + 1 points to the next item.',
    theory: [
      'arr[i] is the same as *(arr + i). Adding 1 to a pointer moves it by one whole item, not one byte.',
      'Walking a pointer through an array is how C strings and many library functions work. Going past the end is undefined behaviour.',
    ],
    plain: 'Walking down a street of identical houses: “two doors down” means two whole houses along.',
    uses: ['Fast loops over arrays, C strings, passing arrays to functions.'],
    mistakes: ['Walking past the end of the array.'],
  }),
  T({
    id: 'doublepointers', shelf: 'memory2', title: 'Pointers to pointers', only: ['c'],
    idea: 'A pointer to a pointer (int **) lets a function change which address another pointer holds.',
    theory: [
      'To change an int in a function you pass int *. To change an int * (for example, to point it at new memory) you pass int **.',
      'Arrays of strings (char **argv) and 2D arrays made with malloc also use them.',
    ],
    plain: 'A note that tells you where to find another note, which tells you where the treasure is.',
    uses: ['Functions that allocate memory for the caller, lists of strings.'],
    mistakes: ['Losing track of how many * you need: draw boxes and arrows on paper.'],
  }),
  T({
    id: 'unions', shelf: 'memory2', title: 'Exact-size types, unions and const/void pointers', only: ['c'],
    idea: '<stdint.h> gives types of an exact size; a union stores different types in the same memory; void * points to anything.',
    theory: [
      'int can be different sizes on different machines; uint8_t is always 8 bits and int32_t always 32, which matters for files and hardware.',
      'A union’s members share one block of memory, so only one is valid at a time. void * is a pointer to any type, used by malloc and qsort; const in a pointer promises not to change what it points to.',
    ],
    plain: 'A box exactly 8 slots wide; and one drawer that holds either socks or ties, never both.',
    uses: ['File formats, talking to hardware, saving memory, generic functions.'],
    mistakes: ['Reading the union member you didn’t last write.'],
  }),
  T({
    id: 'smartpointers', shelf: 'memory2', title: 'RAII and smart pointers', only: ['cpp'],
    idea: 'RAII ties a resource to an object’s lifetime; smart pointers free memory automatically when nobody needs it.',
    theory: [
      'When an object goes out of scope its destructor runs, so put cleanup there and it can never be forgotten. That’s RAII.',
      'unique_ptr owns memory alone and frees it when it’s destroyed. shared_ptr counts its owners and frees the memory when the count reaches zero. You almost never need new and delete.',
    ],
    plain: 'A library book that walks itself back to the shelf when you’ve finished with it.',
    uses: ['Any owned memory, files and locks that must be released.'],
    mistakes: ['Mixing raw new/delete with smart pointers.'],
  }),
  T({
    id: 'move', shelf: 'memory2', title: 'Copying and moving', only: ['cpp'],
    idea: 'C++ copies values by default; std::move hands over an object’s insides instead of copying them.',
    theory: [
      'Copying a vector of a million items copies a million items. Moving just passes the pointer to the data, leaving the old vector empty.',
      'The rule of zero: if your class only holds things like vector and string, the compiler writes correct copy and move for you. Write them yourself only when managing a raw resource (rule of three or five).',
    ],
    plain: 'Photocopying a whole book (copy) versus handing the book over (move).',
    uses: ['Returning big objects from functions, putting objects into containers cheaply.'],
    mistakes: ['Using an object after moving from it.'],
  }),
  T({
    id: 'undefined', shelf: 'memory2', title: 'Undefined behaviour', only: ['c', 'cpp'],
    idea: 'Some mistakes in C and C++ (like reading past an array) have no defined result: anything may happen.',
    theory: [
      'Examples: going outside an array, using memory after free, reading an uninitialised variable, signed integer overflow, dividing by zero.',
      'The program might crash, give wrong answers, or seem fine until one day it doesn’t. Tools like -Wall warnings, AddressSanitizer and Valgrind help catch it.',
    ],
    plain: 'Walking on a frozen pond in spring: it might hold, it might not, and it might hold today and not tomorrow.',
    uses: ['Knowing what to avoid; turning on warnings and sanitisers.'],
    mistakes: ['Thinking “it worked on my computer” means the code is correct.'],
  }),
];
