import type { DayDef, Slide, TaskDef } from '../types.ts';
import { lines, out, quiz, slide, spot, tokens, write } from '../kit.ts';

/**
 * Python Beginner, deepened: seven new days that slot between the original six, and extra
 * lesson slides and tasks for the original days. The original days keep their ids (d01–d07);
 * the new ones are d08–d14, so finished progress is never lost.
 */

// ─────────────────────── Extras for the original days ───────────────────────

export const extra: Record<'hello' | 'variables' | 'input' | 'decisions' | 'loops' | 'lists', { slides: Slide[]; tasks: TaskDef[] }> = {
  hello: {
    slides: [
      slide('print can show several things at once. Separate them with commas and Python puts a space between them.', {
        kind: 'trace', code: 'print("I am", 11, "years old")', steps: [{ line: 1, out: 'I am 11 years old', note: 'Text and a number, with spaces added between.' }],
      }),
    ],
    tasks: [
      quiz('Commas in print', 'What does this print?', 'print("Hi", "there")', ['Hi there', 'Hithere', 'Hi, there', '"Hi" "there"'], 0, 'Commas separate the things to print, and Python puts one space between them.'),
      spot('Missing bracket', 'Tap the line Python cannot finish reading.', 'print("Welcome"\nprint("Bye")', 1, 'Line 1 opens a bracket but never closes it. Every ( needs a ).'),
      write('All in one line', 'Use ONE print with commas to show: I have 3 cats', '# one print, three things\n', 'print("I have", 3, "cats")',
        [out('prints I have 3 cats', 'I have 3 cats')], ['print("I have", 3, "cats")', 'The commas add the spaces for you.']),
    ],
  },
  variables: {
    slides: [
      slide('A variable keeps its value until you put something new in it. Copying a value into another box does not link the two boxes.', {
        kind: 'trace', code: 'a = 5\nb = a\na = 1\nprint(a, b)',
        steps: [{ line: 1, vars: [['a', '5']] }, { line: 2, vars: [['a', '5'], ['b', '5']], note: 'b gets a copy of 5.' }, { line: 3, vars: [['a', '1'], ['b', '5']], note: 'Only a changes.' }, { line: 4, out: '1 5' }],
      }),
    ],
    tasks: [
      quiz('Follow the boxes', 'What does this print?', 'x = 5\ny = x * 2\nx = 1\nprint(x + y)', ['3', '11', '15', '6'], 1, 'y was worked out as 10 while x was 5. Then x becomes 1, so 1 + 10 is 11.'),
      tokens('Name it well', 'Store the text Nova in a box called player_name.', ['player_name', '=', '"Nova"'], ['player name', '=='], 'Names use _ instead of spaces, and one = stores the value.'),
      write('Swap the boxes', 'Swap the values so that a holds "right" and b holds "left". Use a third box called temp.', 'a = "left"\nb = "right"\n# swap them here\n',
        'a = "left"\nb = "right"\ntemp = a\na = b\nb = temp', [out('a and b are swapped', 'right left', undefined, 'print(a, b)')],
        ['First copy a into temp.', 'Then a = b, then b = temp.'], { teach: 'To swap two boxes you need a spare box, or one value gets lost.' }),
    ],
  },
  input: {
    slides: [],
    tasks: [
      quiz('Text to decimal', 'What does this print?', 'print(float("2.5") * 2)', ['5', '5.0', '2.52.5', 'An error'], 1, 'float turns the text "2.5" into the number 2.5, and 2.5 * 2 is 5.0.'),
      spot('Not a whole number', 'The user types 2.5. Tap the line that crashes.', 'price = int(input())\nprint(price * 2)', 1, 'int() only understands whole numbers. For 2.5 use float(input()).'),
      write('Age in months', 'Read an age in years and print how many months that is.', 'age = int(input())\n', 'age = int(input())\nprint(age * 12)',
        [out('10 years', '120', '10'), out('1 year', '12', '1')], ['There are 12 months in a year.', 'print(age * 12)']),
    ],
  },
  decisions: {
    slides: [],
    tasks: [
      quiz('Not equal', 'What does this print?', 'x = 4\nif x != 4:\n    print("A")\nelse:\n    print("B")', ['A', 'B', 'A and B', 'Nothing'], 1, '!= means "not equal". x is 4, so the test is False and else runs.'),
      write('The bigger one', 'Read two whole numbers and print the bigger one. If they are equal, print that number.', 'a = int(input())\nb = int(input())\n',
        'a = int(input())\nb = int(input())\nif a > b:\n    print(a)\nelse:\n    print(b)',
        [out('3 and 9', '9', '3\n9'), out('7 and 2', '7', '7\n2'), out('5 and 5', '5', '5\n5')], ['if a > b: print a.', 'else: print b (that also covers equal numbers).']),
      write('Grades', 'Read a score. Print A for 90 and up, B for 70 and up, C for 50 and up, otherwise F.', 'score = int(input())\n',
        'score = int(input())\nif score >= 90:\n    print("A")\nelif score >= 70:\n    print("B")\nelif score >= 50:\n    print("C")\nelse:\n    print("F")',
        [out('95 is A', 'A', '95'), out('70 is B', 'B', '70'), out('50 is C', 'C', '50'), out('10 is F', 'F', '10')],
        ['Check the highest grade first.', 'Use if, then elif, elif, else.'], { kind: 'challenge' }),
    ],
  },
  loops: {
    slides: [
      slide('range can take a third number: the step. range(0, 10, 2) jumps by 2, and a step of -1 counts down.', { kind: 'list', name: 'range(0, 10, 2)', items: ['0', '2', '4', '6', '8'] }),
    ],
    tasks: [
      quiz('Jumping by two', 'What is the LAST number this prints?', 'for i in range(0, 10, 2):\n    print(i)', ['10', '8', '9', '2'], 1, 'It counts 0, 2, 4, 6, 8 and stops before 10.'),
      write('Even numbers', 'Read n. Print every even number from 2 up to n, one per line.', 'n = int(input())\n', 'n = int(input())\nfor i in range(2, n + 1, 2):\n    print(i)',
        [out('up to 6', '2\n4\n6', '6'), out('up to 7', '2\n4\n6', '7')], ['range(2, n + 1, 2)', 'Start at 2 and step by 2.']),
      write('Liftoff', 'Read n. Count down from n to 1, then print Liftoff!', 'n = int(input())\n', 'n = int(input())\nfor i in range(n, 0, -1):\n    print(i)\nprint("Liftoff!")',
        [out('from 3', '3\n2\n1\nLiftoff!', '3'), out('from 1', '1\nLiftoff!', '1')], ['range(n, 0, -1) counts down to 1.', 'Print Liftoff! after the loop.']),
    ],
  },
  lists: {
    slides: [
      slide('Lists can change: replace an item with list[pos] = value, sort them with .sort(), and check membership with in.', {
        kind: 'trace', code: 'pets = ["cat", "dog"]\npets[0] = "owl"\nprint("dog" in pets)',
        steps: [{ line: 1, vars: [['pets', '["cat", "dog"]']] }, { line: 2, vars: [['pets', '["owl", "dog"]']], note: 'Position 0 is replaced.' }, { line: 3, out: 'True' }],
      }),
    ],
    tasks: [
      quiz('Sort it', 'What does this print?', 'nums = [3, 1, 2]\nnums.sort()\nprint(nums)', ['[3, 1, 2]', '[1, 2, 3]', '[3, 2, 1]', 'None'], 1, 'sort puts the list in order, smallest first.'),
      quiz('Replace an item', 'What does this print?', 'pets = ["cat", "dog"]\npets[0] = "owl"\nprint(pets)', ["['cat', 'dog']", "['owl', 'dog']", "['owl', 'cat', 'dog']", 'An error'], 1, 'Position 0 is replaced by owl.'),
      write('In the bag?', 'Read an item name. Print yes if it is in the bag, otherwise no.', 'bag = ["map", "key", "rope"]\nitem = input()\n',
        'bag = ["map", "key", "rope"]\nitem = input()\nif item in bag:\n    print("yes")\nelse:\n    print("no")',
        [out('key is there', 'yes', 'key'), out('sword is not', 'no', 'sword')], ['if item in bag:', 'else: print("no")']),
    ],
  },
};

// ─────────────────────── New days ───────────────────────

export const numbersDay: DayDef = {
  title: 'Numbers and maths', key: 8,
  lesson: [
    slide('Python is a great calculator. + adds, - subtracts, * multiplies and / divides.', { kind: 'boxes', boxes: [['7 + 2', '9'], ['7 * 2', '14'], ['7 / 2', '3.5']] }),
    slide('There are two kinds of number: whole numbers (int) like 7, and decimals (float) like 3.5. Dividing with / always gives a decimal, so 10 / 2 is 5.0.', { kind: 'boxes', boxes: [['type(7)', 'int'], ['type(3.5)', 'float'], ['10 / 2', '5.0']] }),
    slide('17 sweets shared by 5 friends: each gets 17 // 5 = 3, and 17 % 5 = 2 are left over. // divides and drops the remainder; % gives just the remainder.', { kind: 'boxes', boxes: [['17 // 5', '3'], ['17 % 5', '2']] }),
    slide('Python follows maths rules: brackets first, then ** (power), then * / // %, then + and -.', {
      kind: 'trace', code: 'print(2 + 3 * 4)\nprint((2 + 3) * 4)\nprint(2 ** 3)',
      steps: [{ line: 1, out: '14', note: '3 * 4 first, then + 2.' }, { line: 2, out: '20', note: 'Brackets first: 5 * 4.' }, { line: 3, out: '8', note: '2 to the power 3: 2 * 2 * 2.' }],
    }),
    slide('Shortcuts: score += 5 means score = score + 5. There are -=, *= and /= too. round(x, 1) rounds to one decimal place.', {
      kind: 'trace', code: 'score = 10\nscore += 5\nscore -= 3\nprint(score)',
      steps: [{ line: 1, vars: [['score', '10']] }, { line: 2, vars: [['score', '15']] }, { line: 3, vars: [['score', '12']] }, { line: 4, out: '12' }],
    }),
  ],
  tasks: [
    quiz('Dividing', 'What does this print?', 'print(10 / 4)', ['2', '2.5', '2.0', '3'], 1, '/ gives the exact answer, as a decimal.'),
    quiz('Always a decimal', 'What does this print?', 'print(10 / 2)', ['5', '5.0', '10/2', 'An error'], 1, '/ always gives a float, even when it divides exactly.'),
    quiz('Whole division', 'What does this print?', 'print(17 // 5)', ['3', '3.4', '2', '4'], 0, '// divides and throws away what is left over.'),
    quiz('Left over', 'What does this print?', 'print(20 % 6)', ['3', '2', '0', '14'], 1, '6 goes into 20 three times (18), with 2 left over.'),
    quiz('Which first?', 'What does this print?', 'print(2 + 3 * 4)', ['20', '14', '24', '9'], 1, 'Times happens before plus: 3 * 4 = 12, then 2 + 12 = 14.'),
    quiz('Power', 'What does this print?', 'print(2 ** 5)', ['10', '25', '32', '7'], 2, '2 ** 5 is 2 × 2 × 2 × 2 × 2 = 32.'),
    tokens('Add with +=', 'Build a line that adds 10 to coins.', ['coins', '+=', '10'], ['=+', '++'], 'coins += 10 is short for coins = coins + 10.',
      { teach: { text: '+= adds to the value already in the box.', code: 'coins = 5\ncoins += 10  # now 15' } }),
    lines('Level up', 'Start xp at 0, gain 50, then 25 more, then print xp.', ['xp = 0', 'xp += 50', 'xp += 25', 'print(xp)'], ['xp + 25', 'print("xp")'], 'Each += adds to the box. The program prints 75.'),
    spot('Brackets first', 'This should print the average of 4 and 8, which is 6.0. Tap the wrong line.', 'a = 4\nb = 8\naverage = a + b / 2\nprint(average)', 3,
      '/ happens before +, so this works out 4 + 4. It needs brackets: (a + b) / 2.'),
    write('Share the sweets', 'Read the number of sweets, then the number of friends. Print how many each friend gets, then how many are left over.', 'sweets = int(input())\nfriends = int(input())\n',
      'sweets = int(input())\nfriends = int(input())\nprint(sweets // friends)\nprint(sweets % friends)',
      [out('17 sweets, 5 friends', '3\n2', '17\n5'), out('20 sweets, 4 friends', '5\n0', '20\n4')], ['Each friend gets sweets // friends.', 'Left over is sweets % friends.'],
      { teach: { text: '// is whole division and % is the remainder.', code: 'print(17 // 5)  # 3\nprint(17 % 5)   # 2' } }),
    write('Minutes and seconds', 'Read a number of seconds. Print it as minutes and seconds, like: 2 min 5 sec', 'total = int(input())\n',
      'total = int(input())\nprint(f"{total // 60} min {total % 60} sec")',
      [out('125 seconds', '2 min 5 sec', '125'), out('60 seconds', '1 min 0 sec', '60'), out('59 seconds', '0 min 59 sec', '59')],
      ['A minute is 60 seconds: minutes = total // 60.', 'Seconds left over = total % 60.']),
    write('Average of three', 'Read three whole numbers. Print their average rounded to 1 decimal place with round(average, 1).', 'a = int(input())\nb = int(input())\nc = int(input())\n',
      'a = int(input())\nb = int(input())\nc = int(input())\naverage = (a + b + c) / 3\nprint(round(average, 1))',
      [out('4, 5, 6', '5.0', '4\n5\n6'), out('1, 2, 2', '1.7', '1\n2\n2'), out('10, 0, 5', '5.0', '10\n0\n5')],
      ['Add them in brackets, then divide by 3.', 'print(round(average, 1))']),
    write('Square and cube', 'Read n. Print n squared, then n cubed, using **.', 'n = int(input())\n', 'n = int(input())\nprint(n ** 2)\nprint(n ** 3)',
      [out('n = 3', '9\n27', '3'), out('n = 10', '100\n1000', '10')], ['Squared is n ** 2.', 'Cubed is n ** 3.']),
  ],
};

export const textDay: DayDef = {
  title: 'Working with text', key: 9,
  lesson: [
    slide('Text in Python is called a string: a string of characters. len tells you how many characters there are, spaces included.', { kind: 'boxes', boxes: [['len("cat")', '3'], ['len("hi there")', '8']] }),
    slide('Each character has a position, starting at 0, just like a list. word[0] is the first character and word[-1] is the last.', { kind: 'list', name: 'word = "PYTHON"', items: ['P', 'Y', 'T', 'H', 'O', 'N'], highlight: 0 }),
    slide('A slice cuts out a piece: word[0:3] takes positions 0, 1 and 2. It stops before the second number, like range.', { kind: 'boxes', boxes: [['"PYTHON"[0:3]', '"PYT"'], ['"PYTHON"[2:]', '"THON"'], ['"PYTHON"[-2:]', '"ON"']] }),
    slide('Strings have helper methods: upper, lower, replace, strip. They make a NEW string and leave the old one alone, so store the result.', {
      kind: 'trace', code: 'name = "ada"\nbig = name.upper()\nprint(big)\nprint(name)',
      steps: [{ line: 1, vars: [['name', '"ada"']] }, { line: 2, vars: [['name', '"ada"'], ['big', '"ADA"']] }, { line: 3, out: 'ADA' }, { line: 4, out: 'ada', note: 'name itself never changed.' }],
    }),
    slide('Two more tricks: text * 3 repeats it, and in checks if one piece of text is inside another.', { kind: 'boxes', boxes: [['"ha" * 3', '"hahaha"'], ['"py" in "python"', 'True']] }),
  ],
  tasks: [
    quiz('How long?', 'What does this print?', 'print(len("Hello World"))', ['10', '11', '2', '12'], 1, 'Ten letters plus the space: 11.'),
    quiz('Second letter', 'What does this print?', 'word = "ROBOT"\nprint(word[1])', ['R', 'O', 'B', 'T'], 1, 'Position 0 is R, so position 1 is O.'),
    quiz('From the end', 'What does this print?', 'print("planet"[-1])', ['p', 'e', 't', 'An error'], 2, '-1 is always the last character.'),
    quiz('A slice', 'What does this print?', 'print("rainbow"[0:4])', ['rain', 'rainb', 'ainb', 'bow'], 0, 'Positions 0, 1, 2 and 3: r, a, i, n.'),
    quiz('Repeat', 'What does this print?', 'print("ha" * 3)', ['ha3', 'hahaha', 'ha ha ha', 'An error'], 1, 'Text times a number repeats the text.'),
    quiz('Is it inside?', 'What does this print?', 'print("cat" in "concatenate")', ['True', 'False', 'cat', 'An error'], 0, 'c-a-t appears in the middle of concatenate.'),
    tokens('Shout it', 'Print name in capital letters.', ['print', '(', 'name.upper()', ')'], ['upper(name)', 'name.UPPER()'], 'upper is a method, so it goes after the dot.',
      { teach: { text: 'A method is a function that belongs to a value. You call it with a dot.', code: 'print("hi".upper())  # HI' } }),
    spot('Lost change', 'This should print SAM with no spaces around it. Tap the line that does nothing useful.', 'name = "  sam  "\nname.strip()\nprint(name.upper())', 2,
      'strip makes a new string but it is thrown away. Write name = name.strip().'),
    lines('Make a username', 'Read a name and print it in lower case with 123 on the end.', ['name = input()', 'user = name.lower() + "123"', 'print(user)'], ['user = name.lower + "123"', 'print("user")'],
      'lower needs brackets to run. Then + joins the text.'),
    write('Word length', 'Read a word. Print: WORD has N letters', 'word = input()\n', 'word = input()\nprint(f"{word} has {len(word)} letters")',
      [out('sky', 'sky has 3 letters', 'sky'), out('python', 'python has 6 letters', 'python')], ['len(word) counts the letters.', 'Use an f-string.']),
    write('Initials', 'Read a first name, then a last name. Print the initials in capitals, like A.L.', 'first = input()\nlast = input()\n',
      'first = input()\nlast = input()\nprint(f"{first[0].upper()}.{last[0].upper()}.")',
      [out('Ada Lovelace', 'A.L.', 'Ada\nLovelace'), out('grace hopper', 'G.H.', 'grace\nhopper')], ['first[0] is the first letter.', 'Add .upper() and a dot after each.']),
    write('Secret code', 'Read a message. Replace every a with 4 and every e with 3, then print it.', 'msg = input()\n',
      'msg = input()\nmsg = msg.replace("a", "4")\nmsg = msg.replace("e", "3")\nprint(msg)',
      [out('hello', 'h3llo', 'hello'), out('banana', 'b4n4n4', 'banana'), out('sky', 'sky', 'sky')], ['msg.replace("a", "4") makes a new string.', 'Store it back in msg, then replace "e".']),
    write('Question or not?', 'Read a sentence. Print question if it ends with ?, otherwise statement.', 'text = input()\n',
      'text = input()\nif text[-1] == "?":\n    print("question")\nelse:\n    print("statement")',
      [out('How are you?', 'question', 'How are you?'), out('I am fine.', 'statement', 'I am fine.')], ['text[-1] is the last character.', 'Compare it with "?".']),
  ],
};

export const logicDay: DayDef = {
  title: 'True, False and logic', key: 10,
  lesson: [
    slide('Every test is either True or False. These two values are called booleans, and you can store them in variables.', { kind: 'boxes', boxes: [['5 > 3', 'True'], ['"a" == "b"', 'False'], ['is_raining = True', 'a stored boolean']] }),
    slide('and is True only when BOTH sides are True. or is True when AT LEAST ONE side is True.', { kind: 'boxes', boxes: [['True and False', 'False'], ['True or False', 'True'], ['False or False', 'False']] }),
    slide('not flips a boolean: not True is False. Use it to say "if this is NOT the case".', { kind: 'boxes', boxes: [['not True', 'False'], ['not (3 > 5)', 'True']] }),
    slide('Join tests to make better decisions. Here both must be true for the ride.', {
      kind: 'trace', code: 'age = 10\nhas_ticket = True\nif age >= 8 and has_ticket:\n    print("Ride!")',
      steps: [{ line: 1, vars: [['age', '10']] }, { line: 2, vars: [['age', '10'], ['has_ticket', 'True']] }, { line: 3, note: '10 >= 8 is True, has_ticket is True: both True.' }, { line: 4, out: 'Ride!' }],
    }),
    slide('An if can sit inside another if. The inner test is only checked when the outer one is True.', undefined, 'if logged_in:\n    if is_admin:\n        print("Admin panel")\n    else:\n        print("Home")'),
  ],
  tasks: [
    quiz('and', 'What does this print?', 'print(5 > 3 and 2 > 4)', ['True', 'False', '5', 'An error'], 1, '2 > 4 is False, and and needs both to be True.'),
    quiz('or', 'What does this print?', 'print(5 > 3 or 2 > 4)', ['True', 'False', '3', 'An error'], 0, '5 > 3 is True, and or needs just one.'),
    quiz('not', 'What does this print?', 'print(not True)', ['True', 'False', 'None', 'An error'], 1, 'not flips True into False.'),
    quiz('Umbrella', 'What does this print?', 'sunny = False\nif not sunny:\n    print("Umbrella")\nelse:\n    print("Sunglasses")', ['Umbrella', 'Sunglasses', 'Both', 'Nothing'], 0, 'sunny is False, so not sunny is True.'),
    quiz('In between', 'Which test is True only for numbers from 1 to 10?', undefined, ['1 <= n <= 10', 'n >= 1 or n <= 10', 'n == 1 to 10', '1 < n < 10'], 0,
      'Python lets you chain comparisons. With or, every number would pass; with < the ends 1 and 10 would be left out.'),
    quiz('Both sides', 'What does this print?', 'x = 7\nprint(x > 5 and x < 10)', ['True', 'False', '7', 'An error'], 0, '7 is bigger than 5 AND smaller than 10.'),
    tokens('Both needed', 'Build the test: age at least 13 and has_pass is True.', ['if', 'age >= 13', 'and', 'has_pass', ':'], ['or', '&&'], 'Python writes and as a word, not &&.'),
    spot('or instead of and', 'This should only print for numbers from 1 to 99. Tap the broken line.', 'n = int(input())\nif n > 0 or n < 100:\n    print("in range")', 2,
      'Every number is either above 0 or below 100, so or lets everything through. It needs and.'),
    lines('Nested ifs', 'Show the admin panel only to logged-in admins; other logged-in users see Home.', ['if logged_in:', '    if is_admin:', '        print("Admin panel")', '    else:', '        print("Home")'], ['if is_admin and not logged_in:'],
      'The inner if is only checked once the outer test is True. Indents show which else belongs to which if.'),
    write('Weekend', 'Read a day name. Print weekend for Saturday or Sunday, otherwise school day.', 'day = input()\n',
      'day = input()\nif day == "Saturday" or day == "Sunday":\n    print("weekend")\nelse:\n    print("school day")',
      [out('Saturday', 'weekend', 'Saturday'), out('Sunday', 'weekend', 'Sunday'), out('Monday', 'school day', 'Monday')], ['Each side of or is a full test.', 'day == "Saturday" or day == "Sunday"']),
    write('Can you ride?', 'Read an age, then a height in cm. You can ride if you are at least 8 AND at least 120 cm tall. Print Yes or No.', 'age = int(input())\nheight = int(input())\n',
      'age = int(input())\nheight = int(input())\nif age >= 8 and height >= 120:\n    print("Yes")\nelse:\n    print("No")',
      [out('10 and 130', 'Yes', '10\n130'), out('10 and 110', 'No', '10\n110'), out('7 and 140', 'No', '7\n140')], ['Both rules must be true: use and.', 'age >= 8 and height >= 120']),
    write('Strong password', 'Read a password. It is strong if it has at least 8 characters and is not the word password. Print strong or weak.', 'pw = input()\n',
      'pw = input()\nif len(pw) >= 8 and pw != "password":\n    print("strong")\nelse:\n    print("weak")',
      [out('dragon12345', 'strong', 'dragon12345'), out('cat', 'weak', 'cat'), out('password', 'weak', 'password')], ['len(pw) >= 8 checks the length.', 'and pw != "password"']),
    write('Leap year', 'Read a year. It is a leap year if it divides by 4 but not by 100, OR if it divides by 400. Print leap or not leap.', 'year = int(input())\n',
      'year = int(input())\nif (year % 4 == 0 and year % 100 != 0) or year % 400 == 0:\n    print("leap")\nelse:\n    print("not leap")',
      [out('2024', 'leap', '2024'), out('1900', 'not leap', '1900'), out('2000', 'leap', '2000'), out('2023', 'not leap', '2023')],
      ['Divides by 4 means year % 4 == 0.', 'Put brackets around the and-part, then or year % 400 == 0.'], { kind: 'challenge' }),
  ],
};

export const whileDay: DayDef = {
  title: 'While loops', key: 11,
  lesson: [
    slide('while repeats as long as its test is True. Use it when you do not know in advance how many times to repeat.', {
      kind: 'trace', code: 'n = 1\nwhile n < 20:\n    n = n * 2\nprint(n)',
      steps: [{ line: 1, vars: [['n', '1']] }, { line: 3, vars: [['n', '2']] }, { line: 3, vars: [['n', '4']] }, { line: 3, vars: [['n', '8']] }, { line: 3, vars: [['n', '16']] }, { line: 3, vars: [['n', '32']], note: '32 < 20 is False now, so the loop ends.' }, { line: 4, out: '32' }],
    }),
    slide('If nothing inside the loop changes the test, it is True forever and the program never stops. Always make progress towards the end.', { kind: 'boxes', boxes: [['while n > 0: print(n)', 'runs forever'], ['... n = n - 1', 'stops at 0']] }),
    slide('break leaves the loop at once. continue skips the rest of this round and jumps to the next one.', undefined, 'for i in range(10):\n    if i == 3:\n        continue   # skip 3\n    if i == 6:\n        break      # stop at 6\n    print(i)'),
    slide('A common pattern: keep asking until the answer is right, with while True and break.', undefined, 'while True:\n    word = input()\n    if word == "open":\n        break\n    print("Wrong")\nprint("Welcome")'),
    slide('for or while? Use for when you know how many times (each item, n times). Use while when you are waiting for something to happen.'),
  ],
  tasks: [
    quiz('Where does it stop?', 'What does this print?', 'n = 10\nwhile n > 0:\n    n = n - 3\nprint(n)', ['0', '-2', '1', '-3'], 1, 'n goes 10, 7, 4, 1, -2. Now n > 0 is False and the loop stops.'),
    quiz('How many?', 'How many times does this print hi?', 'i = 0\nwhile i < 3:\n    print("hi")\n    i = i + 1', ['2', '3', '4', 'Forever'], 1, 'i is 0, 1, 2 when the test is True: three times.'),
    quiz('Forever?', 'How many times does this print?', 'n = 5\nwhile n > 0:\n    print(n)', ['5 times', 'Forever', 'Once', 'Never'], 1, 'n never changes, so n > 0 stays True forever.'),
    quiz('break', 'What is the LAST number printed?', 'for i in range(10):\n    if i == 3:\n        break\n    print(i)', ['3', '2', '9', '0'], 1, 'When i is 3 the loop stops before printing, so 2 is last.'),
    quiz('continue', 'Which number is NOT printed?', 'for i in range(5):\n    if i == 2:\n        continue\n    print(i)', ['0', '2', '4', 'None, all print'], 1, 'continue skips the print for 2 only.'),
    tokens('Stop the loop', 'Leave the loop when guess equals secret.', ['if', 'guess == secret', ':', 'break'], ['stop', 'exit loop'], 'break jumps straight out of the loop.'),
    spot('Never ends', 'This should print 0 to 4 but never stops. Tap the line in the wrong place.', 'count = 0\nwhile count < 5:\n    print(count)\ncount = count + 1', 4,
      'Line 4 is not indented, so it is outside the loop and count never grows.'),
    lines('Double until big', 'Keep doubling n from 1 until it reaches 100 or more, then print it.', ['n = 1', 'while n < 100:', '    n = n * 2', 'print(n)'], ['while n > 100:', '    print(n * 2)'], 'It stops at 128, the first double that is not below 100.'),
    write('Halving', 'Read n. While n is above 0, print n and then halve it with // 2.', 'n = int(input())\n', 'n = int(input())\nwhile n > 0:\n    print(n)\n    n = n // 2',
      [out('from 20', '20\n10\n5\n2\n1', '20'), out('from 1', '1', '1')], ['while n > 0:', 'Print first, then n = n // 2.']),
    write('Secret password', 'Read words one at a time. Print Wrong for every word that is not open. When open is typed, print Welcome and stop.', '# keep reading words until "open"\n',
      'while True:\n    word = input()\n    if word == "open":\n        break\n    print("Wrong")\nprint("Welcome")',
      [out('two wrong, then open', 'Wrong\nWrong\nWelcome', 'cat\ndog\nopen'), out('right first time', 'Welcome', 'open')], ['while True: then read a word.', 'break when the word is open; otherwise print Wrong.'],
      { teach: { text: 'while True repeats forever, so it needs a break inside.', code: 'while True:\n    if done:\n        break' } }),
    write('Add until zero', 'Read numbers until 0 is typed. Then print the total of all the numbers.', 'total = 0\n',
      'total = 0\nwhile True:\n    n = int(input())\n    if n == 0:\n        break\n    total += n\nprint(total)',
      [out('5, 3, 2, 0', '10', '5\n3\n2\n0'), out('just 0', '0', '0')], ['Read inside the loop.', 'Stop with break when n == 0, otherwise total += n.']),
    write('Count the digits', 'Read a whole number above 0. Count its digits with a while loop: keep dividing by 10 with //.', 'n = int(input())\ndigits = 0\n',
      'n = int(input())\ndigits = 0\nwhile n > 0:\n    n = n // 10\n    digits += 1\nprint(digits)',
      [out('12345', '5', '12345'), out('7', '1', '7'), out('1000', '4', '1000')], ['Each // 10 removes the last digit.', 'Add 1 to digits each time round.'], { kind: 'challenge' }),
    write('Guess the number', 'The secret is 7. Read guesses until it is right. For a low guess print higher, for a high guess print lower. When right, print Got it! Tries: N', 'secret = 7\ntries = 0\n',
      'secret = 7\ntries = 0\nwhile True:\n    guess = int(input())\n    tries += 1\n    if guess == secret:\n        break\n    if guess < secret:\n        print("higher")\n    else:\n        print("lower")\nprint(f"Got it! Tries: {tries}")',
      [out('3, 9, 7', 'higher\nlower\nGot it! Tries: 3', '3\n9\n7'), out('7', 'Got it! Tries: 1', '7')], ['Count every guess with tries += 1.', 'break when guess == secret; print the result after the loop.'], { kind: 'challenge' }),
  ],
};

export const listLoopsDay: DayDef = {
  title: 'Lists and loops together', key: 12,
  lesson: [
    slide('Build a list in a loop: start with an empty list and append one item each time round.', {
      kind: 'trace', code: 'squares = []\nfor n in range(1, 4):\n    squares.append(n * n)\nprint(squares)',
      steps: [{ line: 1, vars: [['squares', '[]']] }, { line: 3, vars: [['n', '1'], ['squares', '[1]']] }, { line: 3, vars: [['n', '2'], ['squares', '[1, 4]']] }, { line: 3, vars: [['n', '3'], ['squares', '[1, 4, 9]']] }, { line: 4, out: '[1, 4, 9]' }],
    }),
    slide('Python has helpers for lists of numbers: sum adds them all, max and min find the biggest and smallest, sorted gives a sorted copy.', { kind: 'boxes', boxes: [['sum([3, 4, 5])', '12'], ['max([3, 9, 2])', '9'], ['min([3, 9, 2])', '2'], ['sorted([3, 1, 2])', '[1, 2, 3]']] }),
    slide('To keep only some items, put an if inside the loop. To count items, add 1 to a counter when the test is True.', undefined, 'count = 0\nfor s in scores:\n    if s >= 50:\n        count += 1'),
    slide('split turns a sentence into a list of words. enumerate gives you each item together with its position.', undefined, 'words = "red green blue".split()\nfor i, w in enumerate(words):\n    print(i, w)'),
    slide('These four patterns (build, add up, filter, count) solve a huge number of real problems. Learn to spot which one you need.'),
  ],
  tasks: [
    quiz('sum', 'What does this print?', 'print(sum([2, 4, 6]))', ['246', '12', '6', '3'], 1, 'sum adds every number: 2 + 4 + 6.'),
    quiz('max', 'What does this print?', 'print(max([4, 17, 9]))', ['4', '9', '17', '3'], 2, 'max finds the biggest.'),
    quiz('sorted', 'What does this print?', 'print(sorted([5, 2, 8]))', ['[2, 5, 8]', '[8, 5, 2]', '[5, 2, 8]', '2 5 8'], 0, 'sorted gives a new list, smallest first.'),
    quiz('split', 'What does this print?', 'print(len("the quick brown fox".split()))', ['4', '19', '1', '16'], 0, 'split makes a list of 4 words.'),
    quiz('enumerate', 'What is the SECOND line printed?', 'for i, c in enumerate(["a", "b"]):\n    print(i, c)', ['0 a', '1 b', '2 b', 'b 1'], 1, 'Positions start at 0, so the second item is at 1.'),
    lines('Squares list', 'Build a list of the squares of 1 to 5 and print it.', ['squares = []', 'for n in range(1, 6):', '    squares.append(n * n)', 'print(squares)'], ['    squares = n * n'], 'append adds to the list; = would replace it with a number.'),
    spot('Reset every time', 'This should print 12. Tap the line in the wrong place.', 'nums = [2, 4, 6]\nfor n in nums:\n    total = 0\n    total = total + n\nprint(total)', 3,
      'total is reset to 0 every time round. Set it once, before the loop.'),
    write('Only the evens', 'Build a list called evens with only the even numbers, then print it.', 'nums = [3, 8, 5, 12, 7, 4]\nevens = []\n',
      'nums = [3, 8, 5, 12, 7, 4]\nevens = []\nfor n in nums:\n    if n % 2 == 0:\n        evens.append(n)\nprint(evens)',
      [out('prints [8, 12, 4]', '[8, 12, 4]')], ['Loop over nums.', 'append n when n % 2 == 0.']),
    write('How many passed?', 'Count how many scores are 50 or more and print the count.', 'scores = [45, 80, 62, 30, 90]\ncount = 0\n',
      'scores = [45, 80, 62, 30, 90]\ncount = 0\nfor s in scores:\n    if s >= 50:\n        count += 1\nprint(count)', [out('prints 3', '3')], ['for s in scores:', 'count += 1 when s >= 50.']),
    write('Numbered list', 'Print the list numbered from 1, like: 1. milk', 'items = ["milk", "eggs", "bread"]\n',
      'items = ["milk", "eggs", "bread"]\nfor i, item in enumerate(items):\n    print(f"{i + 1}. {item}")',
      [out('three lines', '1. milk\n2. eggs\n3. bread')], ['enumerate gives i and item.', 'Positions start at 0, so print i + 1.']),
    write('Average score', 'Read numbers on one line, separated by spaces. Print their average rounded to 1 decimal place.', 'words = input().split()\ntotal = 0\n',
      'words = input().split()\ntotal = 0\nfor w in words:\n    total += int(w)\nprint(round(total / len(words), 1))',
      [out('4 5 6', '5.0', '4 5 6'), out('10 20', '15.0', '10 20'), out('1 2 2', '1.7', '1 2 2')], ['Each word is text: int(w) makes it a number.', 'Divide by len(words), then round(..., 1).']),
    write('Longest word', 'Read a sentence. Print its longest word (the first one, if two are equally long).', 'words = input().split()\n',
      'words = input().split()\nbest = words[0]\nfor w in words:\n    if len(w) > len(best):\n        best = w\nprint(best)',
      [out('I love programming', 'programming', 'I love programming'), out('cat dog', 'cat', 'cat dog')], ['Start with best = words[0].', 'Replace best only when a word is strictly longer.'], { kind: 'challenge' }),
    write('Backwards sentence', 'Read a sentence and print its words in reverse order, separated by spaces.', 'words = input().split()\nresult = ""\n',
      'words = input().split()\nresult = ""\nfor w in words:\n    result = w + " " + result\nprint(result.strip())',
      [out('one two three', 'three two one', 'one two three'), out('hello', 'hello', 'hello')], ['Put each new word at the FRONT: result = w + " " + result.', 'strip() removes the extra space at the end.'], { kind: 'challenge' }),
  ],
};

export const functionsDay: DayDef = {
  title: 'Functions', key: 13,
  lesson: [
    slide('A function is a named recipe. You write it once with def, then use (call) it as many times as you like.', undefined, 'def cheer():\n    print("Hip hip hooray!")\n\ncheer()\ncheer()'),
    slide('Parameters are values handed to the function when you call it. Inside, they work like normal variables.', {
      kind: 'trace', code: 'def greet(name):\n    print(f"Hi {name}")\ngreet("Ada")\ngreet("Sam")',
      steps: [{ line: 3, note: 'Call greet with "Ada".' }, { line: 2, vars: [['name', '"Ada"']], out: 'Hi Ada' }, { line: 4, note: 'Call it again with "Sam".' }, { line: 2, vars: [['name', '"Sam"']], out: 'Hi Sam' }],
    }),
    slide('return hands a value back to whoever called the function. print only shows it on screen; return lets the program keep using it.', { kind: 'boxes', boxes: [['print(x)', 'shows x'], ['return x', 'gives x back'], ['no return', 'gives back None']] }),
    slide('Variables made inside a function belong to it (they are local) and disappear when it finishes. Pass values in with parameters and get them out with return.'),
    slide('Why bother? Functions stop you repeating yourself, give names to ideas, and let you test each piece on its own. Every big program is made of small functions.'),
  ],
  tasks: [
    quiz('Add', 'What does this print?', 'def add(a, b):\n    return a + b\n\nprint(add(3, 4))', ['34', '7', 'add', 'None'], 1, 'a is 3, b is 4, and the function returns 7.'),
    quiz('Call it three times', 'How many times is Hi printed?', 'def hi():\n    print("Hi")\n\nhi()\nhi()\nhi()', ['1', '3', '0', '4'], 1, 'Each call runs the function once.'),
    quiz('Never called', 'What does this print?', 'def secret():\n    print("shh")\n\nprint("done")', ['shh', 'done', 'shh then done', 'Nothing'], 1, 'def only creates the recipe. It never runs until it is called.'),
    quiz('return is not print', 'What does this program show?', 'def f():\n    return 5\n\nf()', ['5', 'Nothing', 'f', 'None'], 1, 'The 5 comes back but nobody prints it. print(f()) would show 5.'),
    quiz('Use the result', 'What does this print?', 'def area(w, h):\n    return w * h\n\nprint(area(2, 5) + 1)', ['10', '11', '21', '7'], 1, 'area gives back 10, then + 1.'),
    tokens('Define it', 'Start a function called square that takes n.', ['def', 'square', '(n)', ':'], ['function', 'square[n]'], 'def, the name, the parameters in brackets, and a colon.',
      { teach: { text: 'def starts a function. The indented lines below are its body.', code: 'def square(n):\n    return n * n' } }),
    spot('Missing return', 'This prints None instead of 8. Tap the line to fix.', 'def double(n):\n    n * 2\n\nprint(double(4))', 2, 'The answer is worked out but never returned. Write return n * 2.'),
    spot('Called too early', 'Tap the line that breaks this program.', 'say_hi()\n\ndef say_hi():\n    print("Hi")', 1, 'Python runs top to bottom: say_hi does not exist yet on line 1. Define it first.'),
    write('Square', 'Finish square(n) so it returns n times n.', 'def square(n):\n    return 0\n', 'def square(n):\n    return n * n',
      [out('square(4)', '16', undefined, 'print(square(4))'), out('square(-3)', '9', undefined, 'print(square(-3))')], ['return n * n']),
    write('Greeting maker', 'Finish greet(name) so it returns Hello, NAME!', 'def greet(name):\n    return ""\n', 'def greet(name):\n    return f"Hello, {name}!"',
      [out('greet("Ada")', 'Hello, Ada!', undefined, 'print(greet("Ada"))'), out('greet("Sam")', 'Hello, Sam!', undefined, 'print(greet("Sam"))')], ['Return an f-string.', 'return f"Hello, {name}!"']),
    write('Is it even?', 'Finish is_even(n) so it returns True for even numbers and False for odd ones.', 'def is_even(n):\n    return False\n', 'def is_even(n):\n    return n % 2 == 0',
      [out('is_even(4)', 'True', undefined, 'print(is_even(4))'), out('is_even(7)', 'False', undefined, 'print(is_even(7))')], ['A test is already True or False.', 'return n % 2 == 0']),
    write('Celsius to Fahrenheit', 'Finish to_f(c): multiply by 9, divide by 5, then add 32.', 'def to_f(c):\n    return c\n', 'def to_f(c):\n    return c * 9 / 5 + 32',
      [out('to_f(100)', '212.0', undefined, 'print(to_f(100))'), out('to_f(0)', '32.0', undefined, 'print(to_f(0))'), out('to_f(-40)', '-40.0', undefined, 'print(to_f(-40))')], ['return c * 9 / 5 + 32']),
    write('Count the vowels', 'Finish count_vowels(word) so it returns how many of a, e, i, o, u the word has (lower case).', 'def count_vowels(word):\n    return 0\n',
      'def count_vowels(word):\n    count = 0\n    for ch in word:\n        if ch in "aeiou":\n            count += 1\n    return count',
      [out('banana', '3', undefined, 'print(count_vowels("banana"))'), out('sky', '0', undefined, 'print(count_vowels("sky"))'), out('education', '5', undefined, 'print(count_vowels("education"))')],
      ['A for loop walks through the letters of a string.', 'if ch in "aeiou": count += 1'], { kind: 'challenge' }),
  ],
};

const QUIZ_GAME = 'questions = ["Capital of France?", "What is 2 + 3?", "Colour of the sky?"]\nanswers = ["Paris", "5", "Blue"]\n';

export const projectDay: DayDef = {
  title: 'Project: a quiz game', key: 14,
  lesson: [
    slide('Project day! Today you build a real program, a quiz game, one piece at a time. Each task adds a part.'),
    slide('Plan before you code. The questions go in one list and the answers in another, at the same positions. A loop asks each question and a score counts the right answers.', { kind: 'boxes', boxes: [['questions[0]', '"Capital of France?"'], ['answers[0]', '"Paris"'], ['score', '0, 1, 2…']] }),
    slide('Big problems are just small problems in a row. Write a little, run it, check it, then add the next piece.'),
    slide('Give each job its own function: one checks an answer, one picks the final message. Small functions are easy to test.', undefined, 'def check(answer, correct):\n    return answer.strip().lower() == correct.lower()'),
    slide('When something breaks, read the error message: it names the line. Add a print to see what your variables really hold.'),
  ],
  tasks: [
    quiz('Plan it', 'Where should the five quiz questions live?', undefined, ['In five separate variables', 'In a list', 'In one long string', 'In a number'], 1, 'A list keeps them in order and a loop can go through them.'),
    write('Step 1: one question', 'Print the question What is 2 + 2? then read an answer. Print Correct! if it is 4, otherwise Wrong!', '# ask one question\n',
      'print("What is 2 + 2?")\nanswer = input()\nif answer == "4":\n    print("Correct!")\nelse:\n    print("Wrong!")',
      [out('answer 4', 'What is 2 + 2?\nCorrect!', '4'), out('answer 5', 'What is 2 + 2?\nWrong!', '5')], ['input gives text, so compare with "4".', 'print the question first.']),
    write('Step 2: a fair checker', 'Finish check(answer, correct): ignore spaces around the answer and capital letters.', 'def check(answer, correct):\n    return answer == correct\n',
      'def check(answer, correct):\n    return answer.strip().lower() == correct.lower()',
      [out('" Paris " and "paris"', 'True', undefined, 'print(check(" Paris ", "paris"))'), out('"rome" and "Paris"', 'False', undefined, 'print(check("rome", "Paris"))'), out('"PARIS" and "Paris"', 'True', undefined, 'print(check("PARIS", "Paris"))')],
      ['strip() removes spaces; lower() removes capitals.', 'Do lower() on both sides.']),
    spot('Score keeps vanishing', 'The score is always 0 or 1. Tap the line in the wrong place.', 'for i in range(len(questions)):\n    score = 0\n    answer = input()\n    if answer == answers[i]:\n        score += 1\nprint(score)', 2,
      'score is reset every round. Set score = 0 once, before the loop.'),
    write('Step 3: keep score', 'For each question: print it, read an answer, and add 1 to score when it matches exactly. Finally print Score: N/3', QUIZ_GAME + 'score = 0\n',
      QUIZ_GAME + 'score = 0\nfor i in range(len(questions)):\n    print(questions[i])\n    answer = input()\n    if answer == answers[i]:\n        score += 1\nprint(f"Score: {score}/3")',
      [out('all right', 'Capital of France?\nWhat is 2 + 3?\nColour of the sky?\nScore: 3/3', 'Paris\n5\nBlue'), out('one right', 'Capital of France?\nWhat is 2 + 3?\nColour of the sky?\nScore: 1/3', 'Rome\n5\nGreen')],
      ['Loop over positions: for i in range(len(questions)).', 'questions[i] and answers[i] belong together.']),
    lines('Ask every question', 'Put the main loop together.', ['for i in range(len(questions)):', '    print(questions[i])', '    answer = input()', '    if check(answer, answers[i]):', '        score += 1'], ['for i in questions:'],
      'We need the position i to find the matching answer, so loop over range(len(questions)).'),
    quiz('Percent', 'What does this print?', 'score = 3\ntotal = 4\nprint(score / total * 100)', ['75', '75.0', '0.75', '34'], 1, '3 / 4 is 0.75, times 100 is 75.0.'),
    write('Step 4: percentage', 'Finish percent(score, total) so it returns the percentage as a whole number, using round().', 'def percent(score, total):\n    return 0\n',
      'def percent(score, total):\n    return round(score / total * 100)',
      [out('3 of 4', '75', undefined, 'print(percent(3, 4))'), out('1 of 3', '33', undefined, 'print(percent(1, 3))'), out('2 of 2', '100', undefined, 'print(percent(2, 2))')], ['score / total * 100', 'round(...) with no second number gives a whole number.']),
    write('Step 5: final message', 'Finish rank(score, total): Perfect! when all are right, Good job! for at least half, otherwise Keep practising!', 'def rank(score, total):\n    return ""\n',
      'def rank(score, total):\n    if score == total:\n        return "Perfect!"\n    elif score >= total / 2:\n        return "Good job!"\n    else:\n        return "Keep practising!"',
      [out('3 of 3', 'Perfect!', undefined, 'print(rank(3, 3))'), out('2 of 3', 'Good job!', undefined, 'print(rank(2, 3))'), out('2 of 4', 'Good job!', undefined, 'print(rank(2, 4))'), out('1 of 3', 'Keep practising!', undefined, 'print(rank(1, 3))')],
      ['Check score == total first.', 'At least half: score >= total / 2.']),
    write('Bonus: a hint', 'Finish hint(answer) so it returns the first letter followed by one _ for every other letter, like P____ for Paris.', 'def hint(answer):\n    return answer\n',
      'def hint(answer):\n    return answer[0] + "_" * (len(answer) - 1)',
      [out('Paris', 'P____', undefined, 'print(hint("Paris"))'), out('Blue', 'B___', undefined, 'print(hint("Blue"))'), out('5', '5', undefined, 'print(hint("5"))')], ['answer[0] is the first letter.', '"_" * n repeats the underscore n times.']),
    spot('Skips a question', 'The first question is never asked. Tap the broken line.', 'questions = ["A?", "B?", "C?"]\nfor i in range(1, len(questions)):\n    print(questions[i])', 2, 'Positions start at 0. range(len(questions)) starts there.'),
    quiz('Test as you go', 'What is the best way to make sure your game works?', undefined, ['Write everything, then run it once', 'Run and test after each small step', 'Never run it', 'Hope for the best'], 1, 'Small steps mean small, easy-to-find mistakes.'),
    write('The whole game', 'Put it all together. For each question print it and read an answer. Print Correct! or Wrong, it was ANSWER (ignore capitals and spaces). At the end print Score: N/3', QUIZ_GAME + 'score = 0\n',
      QUIZ_GAME + 'score = 0\nfor i in range(len(questions)):\n    print(questions[i])\n    answer = input()\n    if answer.strip().lower() == answers[i].lower():\n        print("Correct!")\n        score += 1\n    else:\n        print(f"Wrong, it was {answers[i]}")\nprint(f"Score: {score}/3")',
      [out('all right, odd capitals', 'Capital of France?\nCorrect!\nWhat is 2 + 3?\nCorrect!\nColour of the sky?\nCorrect!\nScore: 3/3', 'paris\n5\n BLUE'),
        out('two wrong', 'Capital of France?\nWrong, it was Paris\nWhat is 2 + 3?\nCorrect!\nColour of the sky?\nWrong, it was Blue\nScore: 1/3', 'rome\n5\ngreen')],
      ['Start from your Step 3 loop.', 'Compare answer.strip().lower() with answers[i].lower().', 'Print the result inside the loop, the score after it.'], { kind: 'challenge' }),
  ],
};

/** Turns the original seven days into the fourteen-day track, in teaching order. */
export function deepen(orig: DayDef[]): DayDef[] {
  const [hello, variables, input, decisions, loops, lists, boss] = orig;
  const add = (d: DayDef, x: { slides: Slide[]; tasks: TaskDef[] }, key: number): DayDef =>
    ({ ...d, key, lesson: [...(d.lesson ?? []), ...x.slides], tasks: [...d.tasks, ...x.tasks] });
  return [
    add(hello, extra.hello, 1), add(variables, extra.variables, 2), add(input, extra.input, 3),
    numbersDay, textDay, add(decisions, extra.decisions, 4), logicDay,
    add(loops, extra.loops, 5), whileDay, add(lists, extra.lists, 6), listLoopsDay,
    functionsDay, projectDay, { ...boss, key: 7 },
  ];
}
