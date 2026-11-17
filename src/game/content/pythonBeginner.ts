import { defineRoadmap } from './types.ts';

export const pythonBeginner = defineRoadmap(
  'python', 'beginner', 'Python Basics in 7 Days',
  'Start with code blocks, finish writing real Python: printing, variables, input, decisions, loops and lists.',
  [
    {
      title: 'Say hello',
      tasks: [
        {
          title: 'Your first line of code',
          teach: { text: 'print() shows text on the screen. Text goes inside quotes, and the quotes go inside the brackets.', code: 'print("Hi there")' },
          content: {
            type: 'blocks', mode: 'token', prompt: 'Build a line that prints Hello, World!',
            tiles: ['print', '(', '"Hello, World!"', ')', 'say', '['],
            solution: ['print', '(', '"Hello, World!"', ')'],
            explain: 'print is the command, the brackets hold what to print, and the quotes mark it as text.',
          },
        },
        {
          title: 'What gets printed?',
          content: {
            type: 'quiz', prompt: 'What does this program show on the screen?', code: 'print("2 + 2")',
            options: ['4', '2 + 2', '"2 + 2"', 'An error'], answer: 1,
            explain: 'Anything inside quotes is text, so Python prints it exactly as written. Without quotes, print(2 + 2) would show 4.',
          },
        },
        {
          title: 'Two lines',
          teach: { text: 'Each print() starts a new line. A program runs from top to bottom, one line at a time.' },
          content: {
            type: 'code', prompt: 'Print two lines: first "Ready", then "Go!".',
            starter: '# Write your code below\n',
            solution: 'print("Ready")\nprint("Go!")',
            tests: [{ label: 'prints Ready then Go!', expect: 'Ready\nGo!' }],
            hints: ['You need two print() lines.', 'print("Ready") goes on the first line.'],
          },
        },
      ],
    },
    {
      title: 'Variables',
      tasks: [
        {
          title: 'A box with a name',
          teach: { text: 'A variable is a named box that stores a value. Use = to put something in the box.', code: 'score = 10\nprint(score)' },
          content: {
            type: 'blocks', mode: 'line', prompt: 'Store the name Ada, then print it.',
            tiles: ['name = "Ada"', 'print(name)', 'print("name")', 'Ada = name'],
            solution: ['name = "Ada"', 'print(name)'],
            explain: 'The box has to be filled before you use it. print(name) has no quotes, so it prints what is in the box.',
          },
        },
        {
          title: 'Changing a variable',
          content: {
            type: 'quiz', prompt: 'What does this program print?', code: 'coins = 5\ncoins = coins + 3\nprint(coins)',
            options: ['5', '3', '8', 'coins + 3'], answer: 2,
            explain: 'Python works out the right side first (5 + 3), then stores the result back in coins.',
          },
        },
        {
          title: 'Do the maths',
          teach: { text: 'Numbers do not need quotes. Use + - * / for maths.' },
          content: {
            type: 'code', prompt: 'A game ticket costs 12. Store the price in a variable, then print the cost of 4 tickets.',
            starter: 'price = 12\n# print the cost of 4 tickets\n',
            solution: 'price = 12\nprint(price * 4)',
            tests: [{ label: 'prints 48', expect: '48' }],
            hints: ['Multiply with *.', 'print(price * 4)'],
          },
        },
      ],
    },
    {
      title: 'Talking to the user',
      tasks: [
        {
          title: 'Asking a question',
          teach: { text: 'input() waits for the user to type something and gives it back as text. An f-string drops variables into text with curly brackets.', code: 'name = input()\nprint(f"Hi {name}")' },
          content: {
            type: 'blocks', mode: 'line', prompt: 'Ask for a pet name, then print "Good dog, " followed by the name.',
            tiles: ['pet = input()', 'print(f"Good dog, {pet}")', 'print("Good dog, {pet}")', 'input() = pet'],
            solution: ['pet = input()', 'print(f"Good dog, {pet}")'],
            explain: 'The f before the quotes is what makes {pet} get replaced by the value.',
          },
        },
        {
          title: 'Text or number?',
          content: {
            type: 'quiz', prompt: 'The user types 7. What does this print?', code: 'age = input()\nprint(age + age)',
            options: ['14', '77', '7', 'An error'], answer: 1,
            explain: 'input() always gives text. Adding two texts joins them, so "7" + "7" is "77". Use int(input()) for a number.',
          },
        },
        {
          title: 'Next birthday',
          teach: { text: 'int() turns text into a whole number so you can do maths with it.', code: 'n = int(input())' },
          content: {
            type: 'code', prompt: 'Read an age. Print: Next year you will be N (where N is one more than the age).',
            starter: 'age = int(input())\n',
            solution: 'age = int(input())\nprint(f"Next year you will be {age + 1}")',
            tests: [
              { label: 'age 9', stdin: '9', expect: 'Next year you will be 10' },
              { label: 'age 41', stdin: '41', expect: 'Next year you will be 42' },
            ],
            hints: ['Use an f-string: f"Next year you will be {...}"', 'Put age + 1 inside the curly brackets.'],
          },
        },
      ],
    },
    {
      title: 'Making decisions',
      tasks: [
        {
          title: 'If this, else that',
          teach: { text: 'if runs code only when something is true. The lines that belong to it are pushed in (indented). else covers every other case.', code: 'if score > 5:\n    print("Win")\nelse:\n    print("Try again")' },
          content: {
            type: 'blocks', mode: 'line', prompt: 'Print "Hot" when temp is above 30, otherwise print "Fine".',
            tiles: ['if temp > 30:', '    print("Hot")', 'else:', '    print("Fine")', 'if temp < 30:'],
            solution: ['if temp > 30:', '    print("Hot")', 'else:', '    print("Fine")'],
            explain: 'The indented line under if runs when the test is true; the one under else runs when it is false.',
          },
        },
        {
          title: 'Spot the bug',
          teach: { text: 'One = stores a value. Two == asks "are these equal?".' },
          content: {
            type: 'spot', prompt: 'This should print "Jackpot" when the roll is 6. Tap the broken line.',
            code: 'roll = int(input())\nif roll = 6:\n    print("Jackpot")\nelse:\n    print("No luck")',
            bugLine: 2, explain: 'A test needs ==. With a single =, Python thinks you are trying to store 6 in roll, and stops with an error.',
          },
        },
        {
          title: 'Odd or even',
          teach: { text: '% gives the remainder after dividing. A number is even when number % 2 is 0.' },
          content: {
            type: 'code', prompt: 'Read a whole number. Print "even" or "odd".',
            starter: 'n = int(input())\n',
            solution: 'n = int(input())\nif n % 2 == 0:\n    print("even")\nelse:\n    print("odd")',
            tests: [
              { label: '4 is even', stdin: '4', expect: 'even' },
              { label: '7 is odd', stdin: '7', expect: 'odd' },
              { label: '0 is even', stdin: '0', expect: 'even' },
            ],
            hints: ['Test n % 2 == 0.', 'Use if ... else and remember the colons.'],
          },
        },
      ],
    },
    {
      title: 'Loops',
      tasks: [
        {
          title: 'Repeat yourself',
          teach: { text: 'A for loop repeats code. range(3) counts 0, 1, 2 — it starts at 0 and stops before 3.', code: 'for i in range(3):\n    print(i)' },
          content: {
            type: 'blocks', mode: 'line', prompt: 'Print "Jump!" three times.',
            tiles: ['for i in range(3):', '    print("Jump!")', 'print("Jump!")', 'for i in 3:'],
            solution: ['for i in range(3):', '    print("Jump!")'],
            explain: 'The indented print belongs to the loop, so it runs once for each number in range(3).',
          },
        },
        {
          title: 'Counting with range',
          content: {
            type: 'quiz', prompt: 'What is the LAST number this prints?', code: 'for i in range(1, 5):\n    print(i)',
            options: ['5', '4', '1', '0'], answer: 1,
            explain: 'range(1, 5) starts at 1 and stops before 5, so it gives 1, 2, 3, 4.',
          },
        },
        {
          title: 'Add them up',
          kind: 'challenge',
          teach: { text: 'To add up many numbers, start a total at 0 and add to it inside the loop.', code: 'total = 0\ntotal = total + 5' },
          content: {
            type: 'code', prompt: 'Read a number n. Print the sum of every whole number from 1 to n.',
            starter: 'n = int(input())\ntotal = 0\n',
            solution: 'n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total = total + i\nprint(total)',
            tests: [
              { label: 'n = 4 gives 10', stdin: '4', expect: '10' },
              { label: 'n = 1 gives 1', stdin: '1', expect: '1' },
              { label: 'n = 100 gives 5050', stdin: '100', expect: '5050' },
            ],
            hints: ['range(1, n + 1) includes n.', 'Print the total after the loop, not inside it.'],
          },
        },
      ],
    },
    {
      title: 'Lists',
      tasks: [
        {
          title: 'Counting from zero',
          teach: { text: 'A list holds many values in order. Positions start at 0, so the first item is list[0].', code: 'pets = ["cat", "dog", "fish"]\nprint(pets[0])  # cat' },
          content: {
            type: 'quiz', prompt: 'What does this print?', code: 'fruits = ["apple", "kiwi", "plum"]\nprint(fruits[1])',
            options: ['apple', 'kiwi', 'plum', 'An error'], answer: 1,
            explain: 'Position 0 is apple, so position 1 is kiwi.',
          },
        },
        {
          title: 'Spot the bug',
          content: {
            type: 'spot', prompt: 'This should print the last of the three scores. Tap the broken line.',
            code: 'scores = [70, 85, 92]\nlast = scores[3]\nprint(last)',
            bugLine: 2, explain: 'Three items sit at positions 0, 1 and 2. Position 3 does not exist, so Python stops with "list index out of range". scores[2] or scores[-1] is the last one.',
          },
        },
        {
          title: 'The biggest number',
          kind: 'challenge',
          teach: { text: 'A for loop can walk through a list one item at a time.', code: 'for n in [3, 8, 2]:\n    print(n)' },
          content: {
            type: 'code', prompt: 'Finish biggest(numbers) so it returns the largest number in the list. Do not use max().',
            starter: 'def biggest(numbers):\n    best = numbers[0]\n    # look at every number\n    return best\n',
            solution: 'def biggest(numbers):\n    best = numbers[0]\n    for n in numbers:\n        if n > best:\n            best = n\n    return best',
            tests: [
              { label: 'biggest([3, 8, 2])', append: 'print(biggest([3, 8, 2]))', expect: '8' },
              { label: 'biggest([-5, -2, -9])', append: 'print(biggest([-5, -2, -9]))', expect: '-2' },
              { label: 'biggest([7])', append: 'print(biggest([7]))', expect: '7' },
            ],
            hints: ['Loop with: for n in numbers:', 'When n is bigger than best, store n in best.'],
          },
        },
      ],
    },
    {
      title: 'Boss: the FizzBuzz Bug',
      tasks: [
        {
          title: 'Defeat the Bug Monster',
          content: {
            type: 'code',
            prompt: 'The monster scrambled fizzbuzz(n). It must return "Fizz" for multiples of 3, "Buzz" for multiples of 5, "FizzBuzz" for both, and the number as text otherwise. Fix every bug before the clock runs out.',
            starter: 'def fizzbuzz(n):\n    if n % 3 == 0:\n        return "Fizz"\n    elif n % 5 = 0:\n        return "Buzz"\n    elif n % 15 == 0:\n        return "FizzBuzz"\n    else:\n        return n\n',
            solution: 'def fizzbuzz(n):\n    if n % 15 == 0:\n        return "FizzBuzz"\n    elif n % 3 == 0:\n        return "Fizz"\n    elif n % 5 == 0:\n        return "Buzz"\n    else:\n        return str(n)',
            tests: [
              { label: 'fizzbuzz(9) is Fizz', append: 'print(fizzbuzz(9))', expect: 'Fizz' },
              { label: 'fizzbuzz(10) is Buzz', append: 'print(fizzbuzz(10))', expect: 'Buzz' },
              { label: 'fizzbuzz(30) is FizzBuzz', append: 'print(fizzbuzz(30))', expect: 'FizzBuzz' },
              { label: 'fizzbuzz(7) is the text "7"', append: 'print(repr(fizzbuzz(7)))', expect: "'7'" },
            ],
            hints: ['One line uses = where it needs ==.', 'Check for 15 first, or 30 will stop at the "Fizz" test.', 'str(n) turns a number into text.'],
          },
        },
      ],
    },
  ],
);
