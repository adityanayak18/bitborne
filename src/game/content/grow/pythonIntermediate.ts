import type { Growth } from '../kit.ts';
import { lines, out, quiz, slide, spot, write } from '../kit.ts';

const call = (label: string, expr: string, expect: string) => out(label, expect, undefined, `print(${expr})`);

export const pyIntermediate: Growth = {
  days: [
    // Strings and slices
    {
      lesson: [
        slide('A string is a sequence of characters, and every character has a position, starting at 0. Negative positions count from the end.', { kind: 'list', name: 'word = "python"', items: ['p', 'y', 't', 'h', 'o', 'n'], highlight: 0 }),
        slide('A slice takes a piece: word[start:stop] starts at start and stops BEFORE stop. Leave a side empty to go to the edge.', { kind: 'boxes', boxes: [['word[0:3]', '"pyt"'], ['word[2:]', '"thon"'], ['word[-3:]', '"hon"']] }),
        slide('A third number is the step. word[::-1] steps backwards through the whole string, which reverses it.', {
          kind: 'trace', code: 'word = "level"\nback = word[::-1]\nprint(word == back)',
          steps: [{ line: 1, vars: [['word', '"level"']] }, { line: 2, vars: [['word', '"level"'], ['back', '"level"']] }, { line: 3, vars: [['word', '"level"'], ['back', '"level"']], out: 'True', note: 'Same forwards and backwards: a palindrome.' }],
        }),
        slide('Strings have handy methods: .upper(), .lower(), .strip() removes spaces at the ends, .split() breaks text into a list of words.'),
      ],
      more: [
        quiz('Negative index', 'What does this print?', 'w = "planet"\nprint(w[-1])', ['p', 't', 'e', 'An error'], 1, '-1 is always the last character.'),
        quiz('Slice', 'What does this print?', 'w = "keyboard"\nprint(w[3:5])', ['yb', 'bo', 'ybo', 'eyb'], 0, 'Positions 3 and 4: y and b. It stops before 5.'),
        quiz('Step', 'What does this print?', 'print("abcdef"[::2])', ['ace', 'bdf', 'abc', 'fedcba'], 0, 'Every second character from the start.'),
        quiz('split', 'What does this print?', 'print("red green blue".split())', ["['red', 'green', 'blue']", 'red green blue', "['red green blue']", '3'], 0, 'split() breaks on spaces into a list.'),
        spot('Strings do not change', 'This should make name upper case. Tap the line that does nothing useful.', 'name = "ada"\nname.upper()\nprint(name)', 2, 'Strings never change in place. You need name = name.upper().'),
        write('First word', 'Finish first_word(text) so it returns the first word of a sentence.', 'def first_word(text):\n    return text\n', 'def first_word(text):\n    return text.split()[0]',
          [call('first_word("hello there")', 'first_word("hello there")', 'hello'), call('one word', 'first_word("solo")', 'solo')], ['text.split() gives a list of words.', 'Take position 0.']),
        write('Count a letter', 'Finish count_a(text): how many times does the letter a (lower case) appear?', 'def count_a(text):\n    return 0\n',
          'def count_a(text):\n    n = 0\n    for ch in text:\n        if ch == "a":\n            n += 1\n    return n', [call('banana', 'count_a("banana")', '3'), call('none', 'count_a("xyz")', '0')], ['Loop over each character.', 'Or use text.count("a").']),
      ],
    },
    // Dictionaries
    {
      lesson: [
        slide('A dictionary stores pairs: a key and its value. Look up a value by its key, not by a position.', { kind: 'boxes', boxes: [['"apple"', '3'], ['"kiwi"', '5'], ['"plum"', '0']] }, 'stock = {"apple": 3, "kiwi": 5, "plum": 0}'),
        slide('Assigning to a key adds it or changes it. "in" checks if a key exists.', {
          kind: 'trace', code: 'ages = {"Ada": 12}\nages["Sam"] = 11\nages["Ada"] = 13\nprint("Sam" in ages)',
          steps: [{ line: 1, vars: [['ages', '{Ada: 12}']] }, { line: 2, vars: [['ages', '{Ada: 12, Sam: 11}']], note: 'New key added.' }, { line: 3, vars: [['ages', '{Ada: 13, Sam: 11}']], note: 'Existing key changed.' }, { line: 4, vars: [['ages', '{Ada: 13, Sam: 11}']], out: 'True' }],
        }),
        slide('Counting is a classic use: start at 0 for new keys with .get(key, 0) and add one.', undefined, 'counts = {}\nfor w in words:\n    counts[w] = counts.get(w, 0) + 1'),
        slide('Loop over pairs with .items(): for key, value in d.items().'),
      ],
      more: [
        quiz('Look up', 'What does this print?', 'd = {"a": 1, "b": 2}\nprint(d["b"])', ['1', '2', 'b', 'An error'], 1, 'The value stored under key "b".'),
        quiz('Missing key', 'What happens here?', 'd = {"a": 1}\nprint(d["z"])', ['Prints None', 'Prints 0', 'KeyError', 'Prints z'], 2, 'Reading a key that does not exist raises KeyError. Use d.get("z") to get None instead.'),
        quiz('get with default', 'What does this print?', 'd = {"a": 1}\nprint(d.get("z", 0))', ['None', '0', 'z', 'KeyError'], 1, 'get returns the default when the key is missing.'),
        quiz('Length', 'What does this print?', 'print(len({"x": 1, "y": 2, "z": 3}))', ['3', '6', '2', '1'], 0, 'len counts the keys.'),
        lines('Loop the pairs', 'Print every key and value.', ['for name, score in scores.items():', '    print(name, score)'], ['for name in scores.items:', '    print(scores)'], '.items() gives each key and value together.'),
        spot('Lists as keys', 'Tap the line that raises an error.', 'd = {}\nd["pos"] = [1, 2]\nd[[1, 2]] = "pos"', 3, 'Keys must not change, so a list cannot be a key. A tuple (1, 2) can.'),
        write('Price list', 'Finish total(cart, prices): cart is a list of item names, prices maps names to prices. Return the total.', 'def total(cart, prices):\n    return 0\n',
          'def total(cart, prices):\n    t = 0\n    for item in cart:\n        t += prices[item]\n    return t', [call('two items', 'total(["pen", "cap"], {"pen": 3, "cap": 5})', '8'), call('repeats', 'total(["pen", "pen"], {"pen": 3})', '6'), call('empty', 'total([], {"pen": 3})', '0')],
          ['Loop over cart.', 'Add prices[item] each time.']),
      ],
    },
    // Searching
    {
      lesson: [
        slide('Linear search checks items one by one until it finds the target. For a million items it might check a million times.', { kind: 'loop', counter: 'i', values: ['0', '1', '2', '3'], body: 'check [{i}]' }),
        slide('Binary search works on a SORTED list. Look at the middle: if the target is bigger, throw away the left half; if smaller, the right half.', { kind: 'list', name: 'sorted', items: ['2', '5', '8', '12', '16', '23', '38'], highlight: 3 }),
        slide('Each step halves what is left, so even a million items need only about 20 checks.', {
          kind: 'trace', code: 'lo, hi = 0, 6\nmid = (lo + hi) // 2\n# target 23 > nums[3] = 12\nlo = mid + 1\nmid = (lo + hi) // 2',
          steps: [{ line: 1, vars: [['lo', '0'], ['hi', '6']] }, { line: 2, vars: [['lo', '0'], ['hi', '6'], ['mid', '3']] }, { line: 4, vars: [['lo', '4'], ['hi', '6'], ['mid', '3']], note: 'Left half thrown away.' }, { line: 5, vars: [['lo', '4'], ['hi', '6'], ['mid', '5']], note: 'nums[5] is 23: found!' }],
        }),
      ],
      more: [
        quiz('Sorted first', 'Binary search only works when the list is…', undefined, ['short', 'sorted', 'all numbers', 'reversed'], 1, 'It relies on order to throw half away.'),
        quiz('How many checks?', 'About how many checks does binary search need for 1,000 sorted items?', undefined, ['1000', '500', '10', '1'], 2, '2^10 = 1024, so about 10 halvings.'),
        quiz('Middle', 'What is (2 + 9) // 2?', undefined, ['5.5', '5', '6', '11'], 1, '// is whole-number division: it rounds down.'),
        quiz('in', 'What does this print?', 'print(7 in [3, 7, 9])', ['True', 'False', '1', '7'], 0, '"in" does a linear search for you.'),
        spot('Never shrinks', 'This binary search can loop forever. Tap the line.', 'while lo <= hi:\n    mid = (lo + hi) // 2\n    if nums[mid] < target:\n        lo = mid\n    else:\n        hi = mid - 1', 4, 'lo = mid can stay the same forever. It must be mid + 1.'),
        write('Linear search', 'Finish find(items, target): return the position of target, or -1 if it is not there.', 'def find(items, target):\n    return -1\n',
          'def find(items, target):\n    for i in range(len(items)):\n        if items[i] == target:\n            return i\n    return -1', [call('found', 'find([4, 2, 7], 7)', '2'), call('missing', 'find([4, 2, 7], 9)', '-1'), call('first', 'find([5, 5], 5)', '0')],
          ['Loop over range(len(items)).', 'Return i as soon as it matches.']),
        write('Count smaller', 'Finish count_below(nums, x): how many numbers are smaller than x?', 'def count_below(nums, x):\n    return 0\n',
          'def count_below(nums, x):\n    return sum(1 for n in nums if n < x)', [call('three', 'count_below([1, 5, 2, 8, 3], 4)', '3'), call('none', 'count_below([9, 10], 1)', '0')], ['Loop and count when n < x.']),
      ],
    },
  ],
  added: [
    {
      title: 'Comprehensions and sorting',
      lesson: [
        slide('A list comprehension builds a list in one line: [expression for item in list].', {
          kind: 'trace', code: 'nums = [1, 2, 3]\nsquares = [n * n for n in nums]\nprint(squares)',
          steps: [{ line: 1, vars: [['nums', '[1, 2, 3]']] }, { line: 2, vars: [['nums', '[1, 2, 3]'], ['squares', '[1, 4, 9]']] }, { line: 3, vars: [['squares', '[1, 4, 9]']], out: '[1, 4, 9]' }],
        }),
        slide('Add an if at the end to keep only some items: [n for n in nums if n % 2 == 0].'),
        slide('sorted() gives a new sorted list. key= sorts by something else, like length. reverse=True flips the order.', { kind: 'boxes', boxes: [['sorted([3,1,2])', '[1, 2, 3]'], ['sorted(words, key=len)', 'shortest first']] }),
      ],
      tasks: [
        quiz('Squares', 'What does this print?', 'print([n * 2 for n in [1, 2, 3]])', ['[2, 4, 6]', '[1, 2, 3, 1, 2, 3]', '[1, 4, 9]', '12'], 0, 'Each n is doubled.'),
        quiz('Filter', 'What does this print?', 'print([n for n in range(6) if n % 2 == 1])', ['[1, 3, 5]', '[0, 2, 4]', '[1, 3]', '[0, 1, 2, 3, 4, 5]'], 0, 'Only odd numbers are kept.'),
        quiz('sorted', 'What does this print?', 'print(sorted([5, 1, 4]))', ['[1, 4, 5]', '[5, 4, 1]', '[5, 1, 4]', 'None'], 0, 'Smallest first.'),
        quiz('sort returns None', 'What does this print?', 'nums = [3, 1, 2]\nprint(nums.sort())', ['[1, 2, 3]', 'None', '[3, 1, 2]', 'An error'], 1, '.sort() changes the list in place and returns None.'),
        quiz('By length', 'What does this print?', 'print(sorted(["kiwi", "fig", "banana"], key=len))', ["['fig', 'kiwi', 'banana']", "['banana', 'fig', 'kiwi']", "['banana', 'kiwi', 'fig']", "['fig', 'banana', 'kiwi']"], 0, 'Shortest word first.'),
        lines('Upper names', 'Make a list of the names in capitals.', ['names = ["ada", "sam"]', 'big = [n.upper() for n in names]'], ['big = [names.upper()]', 'big = n.upper() for n in names'], 'Square brackets around the whole comprehension.'),
        spot('Wrong order', 'Tap the line that is not valid Python.', 'nums = [1, 2, 3]\nevens = [if n % 2 == 0 n for n in nums]', 2, 'The if goes at the end: [n for n in nums if n % 2 == 0].'),
        write('Positives', 'Finish positives(nums): return a list of only the numbers above 0, using a comprehension.', 'def positives(nums):\n    return nums\n', 'def positives(nums):\n    return [n for n in nums if n > 0]',
          [call('mixed', 'positives([-2, 3, 0, 5])', '[3, 5]'), call('none', 'positives([-1])', '[]')], ['[n for n in nums if ...]']),
        write('Longest word', 'Finish longest(words) so it returns the longest word (the first one if there is a tie).', 'def longest(words):\n    return words[0]\n',
          'def longest(words):\n    best = words[0]\n    for w in words:\n        if len(w) > len(best):\n            best = w\n    return best', [call('three words', 'longest(["a", "abcd", "ab"])', 'abcd'), call('tie', 'longest(["xy", "ab"])', 'xy')], ['Compare len(w) with len(best).', 'Use > (not >=) to keep the first on a tie.']),
        write('Top scores', 'Finish top3(scores): return the three biggest numbers, biggest first.', 'def top3(scores):\n    return scores\n', 'def top3(scores):\n    return sorted(scores, reverse=True)[:3]',
          [call('five scores', 'top3([5, 9, 1, 7, 3])', '[9, 7, 5]'), call('exactly three', 'top3([1, 2, 3])', '[3, 2, 1]')], ['sorted(..., reverse=True)', 'Slice the first three with [:3].']),
      ],
    },
    {
      title: 'More about functions',
      lesson: [
        slide('Parameters can have default values, used when the caller leaves them out.', undefined, 'def greet(name, greeting="Hi"):\n    return f"{greeting}, {name}"'),
        slide('A function can return several values at once as a tuple, and you can unpack them.', {
          kind: 'trace', code: 'def min_max(nums):\n    return min(nums), max(nums)\nlo, hi = min_max([4, 1, 9])\nprint(lo, hi)',
          steps: [{ line: 3, note: 'min_max returns (1, 9).' }, { line: 3, vars: [['lo', '1'], ['hi', '9']] }, { line: 4, vars: [['lo', '1'], ['hi', '9']], out: '1 9' }],
        }),
        slide('Variables made inside a function are local: they disappear when it ends and cannot be seen outside.'),
      ],
      tasks: [
        quiz('Default value', 'What does this print?', 'def greet(name, g="Hi"):\n    return g + " " + name\nprint(greet("Ada"))', ['Hi Ada', 'Ada', 'g Ada', 'An error'], 0, 'g was left out, so the default "Hi" is used.'),
        quiz('Overriding', 'What does this print?', 'def greet(name, g="Hi"):\n    return g + " " + name\nprint(greet("Ada", "Yo"))', ['Hi Ada', 'Yo Ada', 'Ada Yo', 'Hi Yo'], 1, 'The second argument replaces the default.'),
        quiz('Two results', 'What does this print?', 'def pair():\n    return 1, 2\na, b = pair()\nprint(b)', ['1', '2', '(1, 2)', 'An error'], 1, 'The tuple is unpacked into a and b.'),
        quiz('Local', 'What happens?', 'def f():\n    secret = 5\nf()\nprint(secret)', ['Prints 5', 'Prints None', 'NameError', 'Prints 0'], 2, 'secret only exists inside f.'),
        quiz('No return', 'What does this print?', 'def f():\n    x = 1\nprint(f())', ['1', 'None', 'x', 'An error'], 1, 'A function without return gives back None.'),
        spot('Default first', 'Tap the line Python rejects.', 'def make(size="M", colour):\n    return size + colour', 1, 'Parameters with defaults must come after the ones without.'),
        lines('Area function', 'Write area(w, h) that returns w * h, with h defaulting to w (a square).', ['def area(w, h=None):', '    if h is None:', '        h = w', '    return w * h'], ['    return w * w * h'], 'None is a safe default; then fill it in.'),
        write('Stats', 'Finish stats(nums): return the smallest, the largest and the average, in that order.', 'def stats(nums):\n    return 0, 0, 0\n',
          'def stats(nums):\n    return min(nums), max(nums), sum(nums) / len(nums)', [call('stats', 'stats([2, 4, 6])', '(2, 6, 4.0)')], ['min, max and sum are built in.', 'return a, b, c']),
        write('Repeat', 'Finish repeat(text, times=2) so it returns text repeated that many times.', 'def repeat(text, times=2):\n    return text\n', 'def repeat(text, times=2):\n    return text * times',
          [call('default', 'repeat("ha")', 'haha'), call('three', 'repeat("ab", 3)', 'ababab')], ['Strings can be multiplied: "ab" * 3.']),
        write('Clamp', 'Finish clamp(n, low=0, high=10): keep n between low and high.', 'def clamp(n, low=0, high=10):\n    return n\n', 'def clamp(n, low=0, high=10):\n    return max(low, min(high, n))',
          [call('too big', 'clamp(15)', '10'), call('too small', 'clamp(-3)', '0'), call('fine', 'clamp(4)', '4'), call('custom', 'clamp(7, 1, 5)', '5')], ['If n > high return high; if n < low return low.']),
      ],
    },
    {
      title: 'Errors and exceptions',
      lesson: [
        slide('When something goes wrong, Python raises an exception, like ValueError or ZeroDivisionError. Unhandled, it stops the program.', { kind: 'boxes', boxes: [['int("abc")', 'ValueError'], ['1 / 0', 'ZeroDivisionError'], ['[1][5]', 'IndexError']] }),
        slide('try runs code that might fail. If it fails, the matching except block runs instead of crashing.', {
          kind: 'trace', code: 'try:\n    n = int("ten")\n    print("ok")\nexcept ValueError:\n    print("not a number")',
          steps: [{ line: 2, note: 'int("ten") raises ValueError.' }, { line: 5, out: 'not a number', note: 'Line 3 is skipped; except runs.' }],
        }),
        slide('raise makes your own exception, for example when a function gets an impossible value.', undefined, 'if age < 0:\n    raise ValueError("age cannot be negative")'),
      ],
      tasks: [
        quiz('Which error?', 'What does int("hello") raise?', undefined, ['TypeError', 'ValueError', 'KeyError', 'NameError'], 1, 'The value is the wrong kind of text for a number.'),
        quiz('Divide by zero', 'What does 5 / 0 raise?', undefined, ['ZeroDivisionError', 'ValueError', 'It prints inf', 'It prints 0'], 0, 'Python refuses to divide by zero.'),
        quiz('Caught', 'What does this print?', 'try:\n    print(1 / 0)\nexcept ZeroDivisionError:\n    print("oops")', ['inf', 'oops', '0', 'An error'], 1, 'The error is caught.'),
        quiz('Skipped line', 'What does this print?', 'try:\n    x = int("7")\n    print("A")\nexcept ValueError:\n    print("B")', ['A', 'B', 'AB', 'Nothing'], 0, 'No error happens, so except is skipped.'),
        quiz('finally', 'When does a finally block run?', undefined, ['Only on errors', 'Only without errors', 'Always', 'Never'], 2, 'finally runs whether or not there was an error.'),
        spot('Wrong exception', 'This still crashes on bad input. Tap the line.', 'try:\n    n = int(input())\nexcept ZeroDivisionError:\n    n = 0', 3, 'int() of bad text raises ValueError, not ZeroDivisionError.'),
        lines('Safe number', 'Read a number, using 0 if the text is not a number.', ['try:', '    n = int(text)', 'except ValueError:', '    n = 0'], ['except:', 'catch ValueError:'], 'Python uses except, not catch.'),
        write('Safe divide', 'Finish safe_div(a, b): return a / b, or None when b is 0.', 'def safe_div(a, b):\n    return a / b\n',
          'def safe_div(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return None', [call('normal', 'safe_div(6, 3)', '2.0'), call('zero', 'safe_div(1, 0)', 'None')], ['Wrap the division in try.', 'except ZeroDivisionError: return None']),
        write('To number', 'Finish to_int(text): return the number, or -1 if the text is not a whole number.', 'def to_int(text):\n    return int(text)\n',
          'def to_int(text):\n    try:\n        return int(text)\n    except ValueError:\n        return -1', [call('good', 'to_int("42")', '42'), call('bad', 'to_int("4x")', '-1')], ['except ValueError']),
        write('Check age', 'Finish set_age(age): return the age, but raise ValueError if it is below 0.', 'def set_age(age):\n    return age\n',
          'def set_age(age):\n    if age < 0:\n        raise ValueError("age cannot be negative")\n    return age',
          [call('fine', 'set_age(9)', '9'), out('negative raises', 'raised', undefined, 'try:\n    set_age(-1)\n    print("no error")\nexcept ValueError:\n    print("raised")')], ['if age < 0: raise ValueError(...)']),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Bracket Beast scrambles brackets. Every ( needs a ), every [ a ], every { a }, closed in the right order.'),
      slide('A stack is a list you only add to and take from at the end: append and pop. The last thing in is the first out.', {
        kind: 'trace', code: 'stack = []\nstack.append("(")\nstack.append("[")\ntop = stack.pop()\nprint(top)',
        steps: [{ line: 1, vars: [['stack', '[]']] }, { line: 2, vars: [['stack', '["("]']] }, { line: 3, vars: [['stack', '["(", "["]']] }, { line: 4, vars: [['stack', '["("]'], ['top', '"["']] }, { line: 5, vars: [['top', '"["']], out: '[' }],
      }),
      slide('To check brackets: push each opener; on a closer, the top of the stack must be its partner. At the end the stack must be empty.'),
    ],
    warmups: [
      quiz('Warm-up: slice', 'What does "brackets"[1:4] give?', undefined, ['bra', 'rac', 'rack', 'ack'], 1, 'Positions 1, 2, 3.'),
      quiz('Warm-up: pop', 'What does this print?', 's = [1, 2, 3]\ns.pop()\nprint(s)', ['[1, 2]', '[2, 3]', '3', '[1, 2, 3]'], 0, 'pop removes the last item.'),
      quiz('Warm-up: dict', 'What does this print?', 'pairs = {")": "("}\nprint(pairs[")"])', ['(', ')', 'KeyError', 'pairs'], 0, 'The value stored under ")".'),
      quiz('Warm-up: empty list', 'What does this print?', 'print(not [])', ['True', 'False', '[]', 'None'], 0, 'An empty list counts as False, so not [] is True.'),
      spot('Warm-up: pop from empty', 'Tap the line that can raise IndexError.', 'stack = []\nfor ch in text:\n    if ch == ")":\n        stack.pop()', 4, 'If ")" comes first, the stack is empty and pop fails.'),
      lines('Warm-up: openers', 'Push every opening bracket.', ['for ch in text:', '    if ch in "([{":', '        stack.append(ch)'], ['        stack.pop(ch)'], 'append adds to the top.'),
      write('Warm-up: count opens', 'Finish opens(text): how many "(" are there?', 'def opens(text):\n    return 0\n', 'def opens(text):\n    return text.count("(")',
        [call('two', 'opens("(a)(b)")', '2'), call('none', 'opens("abc")', '0')], ['text.count("(")']),
      write('Warm-up: simple balance', 'Finish balanced_round(text): True if round brackets ( ) are balanced (never close before opening).', 'def balanced_round(text):\n    return True\n',
        'def balanced_round(text):\n    depth = 0\n    for ch in text:\n        if ch == "(":\n            depth += 1\n        elif ch == ")":\n            depth -= 1\n            if depth < 0:\n                return False\n    return depth == 0',
        [call('good', 'balanced_round("(())")', 'True'), call('extra close', 'balanced_round("())")', 'False'), call('backwards', 'balanced_round(")(")', 'False')], ['Count depth up and down.', 'If it ever goes below 0, return False.']),
      quiz('Warm-up: last in', 'You push A, then B, then C. What comes out first?', undefined, ['A', 'B', 'C', 'All at once'], 2, 'Last in, first out.'),
    ],
  },
};
