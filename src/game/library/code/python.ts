import type { Example } from '../types.ts';

/** Python examples, one per topic id. Checked by `npm test`. */
export const PYTHON: Record<string, Example> = {
  program: {
    code: 'print("Step 1: wake up")\nprint("Step 2: brush teeth")\nprint("Step 3: write code!")',
    output: 'Step 1: wake up\nStep 2: brush teeth\nStep 3: write code!',
  },
  output: {
    code: 'print("Hello, world!")\nprint(42)\nprint("Coins:", 15)\nprint("Level " + "up!")',
    output: 'Hello, world!\n42\nCoins: 15\nLevel up!',
  },
  comments: {
    code: '# This line is a comment: Python skips it\nprint("Comments are for humans")  # so is this part\n# print("This line is switched off")',
    output: 'Comments are for humans',
  },
  variables: {
    code: 'score = 0\nname = "Sam"\nprint(name, "has", score, "points")\n\nscore = score + 10   # take the old value, add 10\nscore += 5           # shortcut for score = score + 5\nprint(name, "now has", score, "points")',
    output: 'Sam has 0 points\nSam now has 15 points',
  },
  types: {
    code: 'age = 12            # int: a whole number\nheight = 1.45       # float: a decimal\nname = "Sam"        # str: text\nis_player = True    # bool: True or False\n\nprint(type(age).__name__, type(height).__name__, type(name).__name__, type(is_player).__name__)\nprint(5 + 5)        # numbers add\nprint("5" + "5")    # text joins\nprint(int("5") + 5) # turn text into a number first\nprint(7 / 2, 7 // 2)  # / gives a decimal, // a whole number',
    output: 'int float str bool\n10\n55\n10\n3.5 3',
  },
  input: {
    code: 'name = input("What is your name? ")\nage = int(input("How old are you? "))  # input is text: turn it into a number\nprint("Hi " + name + "!")\nprint("Next year you will be", age + 1)',
    stdin: 'Sam\n11',
    output: 'What is your name? How old are you? Hi Sam!\nNext year you will be 12',
    note: 'The questions are shown, then the program waits. Here the answers typed were Sam and 11.',
  },
  maths: {
    code: 'print(7 + 3, 7 - 3, 7 * 3)\nprint(7 / 2)     # division\nprint(7 // 2)    # whole-number division\nprint(7 % 3)     # remainder\nprint(2 ** 3)    # power: 2 x 2 x 2\nprint(2 + 3 * 4, (2 + 3) * 4)\n\nn = 10\nprint(n, "is even?", n % 2 == 0)',
    output: '10 4 21\n3.5\n3\n1\n8\n14 20\n10 is even? True',
  },
  strings: {
    code: 'word = "Python"\nprint(len(word))        # how many characters\nprint(word[0], word[-1])  # first and last\nprint(word[0:3])        # a slice: positions 0, 1, 2\nprint(word.upper(), word.lower())\nprint(word[::-1])       # reversed\n\nname = "Sam"\ncoins = 20\nprint(f"{name} has {coins} coins")  # an f-string',
    output: '6\nP n\nPyt\nPYTHON python\nnohtyP\nSam has 20 coins',
  },
  booleans: {
    code: 'coins = 50\nprint(coins > 30)      # True\nprint(coins == 40)     # False\nprint(coins != 40)     # True\n\nhas_ticket = True\ntall_enough = False\nprint(has_ticket and tall_enough)  # both must be True\nprint(has_ticket or tall_enough)   # one is enough\nprint(not has_ticket)',
    output: 'True\nFalse\nTrue\nFalse\nTrue\nFalse',
  },
  ifelse: {
    code: 'marks = 72\n\nif marks >= 90:\n    print("Grade A")\nelif marks >= 70:\n    print("Grade B")\nelif marks >= 50:\n    print("Grade C")\nelse:\n    print("Keep practising!")\n\nhealth = 0\nif health <= 0:\n    print("Game over")',
    output: 'Grade B\nGame over',
  },
  switch: {
    code: 'def menu(choice):\n    match choice:\n        case 1:\n            return "Start game"\n        case 2:\n            return "Settings"\n        case 3:\n            return "Quit"\n        case _:\n            return "Not an option"\n\nfor c in [1, 3, 9]:\n    print(c, "->", menu(c))',
    output: '1 -> Start game\n3 -> Quit\n9 -> Not an option',
    note: 'match / case needs Python 3.10 or newer.',
  },
  forloop: {
    code: 'for i in range(5):           # 0, 1, 2, 3, 4\n    print("Push-up", i + 1)\n\nfruits = ["apple", "mango", "kiwi"]\nfor fruit in fruits:\n    print("I like", fruit)\n\nfor n in range(2, 11, 4):    # start 2, stop before 11, step 4\n    print(n)',
    output: 'Push-up 1\nPush-up 2\nPush-up 3\nPush-up 4\nPush-up 5\nI like apple\nI like mango\nI like kiwi\n2\n6\n10',
  },
  whileloop: {
    code: 'fuel = 3\nwhile fuel > 0:\n    print("Flying... fuel left:", fuel)\n    fuel -= 1          # without this, the loop never ends\nprint("Out of fuel, landing!")\n\nn = 1\nwhile n < 100:\n    n *= 2\nprint("First power of 2 over 100:", n)',
    output: 'Flying... fuel left: 3\nFlying... fuel left: 2\nFlying... fuel left: 1\nOut of fuel, landing!\nFirst power of 2 over 100: 128',
  },
  breakcontinue: {
    code: 'for n in range(1, 10):\n    if n % 2 == 0:\n        continue        # skip even numbers\n    if n > 7:\n        break           # stop completely\n    print(n)\nprint("Done")',
    output: '1\n3\n5\n7\nDone',
  },
  nested: {
    code: 'for row in range(1, 4):\n    line = ""\n    for col in range(row):\n        line += "*"\n    print(line)\n\nfor a in range(1, 3):\n    for b in range(1, 4):\n        print(a, "x", b, "=", a * b)',
    output: '*\n**\n***\n1 x 1 = 1\n1 x 2 = 2\n1 x 3 = 3\n2 x 1 = 2\n2 x 2 = 4\n2 x 3 = 6',
  },
  lists: {
    code: 'scores = [40, 75, 90]\nprint(scores[0])        # first item\nprint(len(scores))      # how many\n\nscores.append(60)       # add to the end\nscores[1] = 80          # change an item\nprint(scores)\n\ntotal = 0\nfor s in scores:\n    total += s\nprint("Total:", total, "Highest:", max(scores))',
    output: '40\n3\n[40, 80, 90, 60]\nTotal: 270 Highest: 90',
  },
  maps: {
    code: 'prices = {"apple": 3, "bread": 5}\nprint(prices["apple"])\n\nprices["milk"] = 4        # add a new pair\nprices["apple"] = 2       # same key: replace the value\nprint(prices)\n\nfor item, cost in prices.items():\n    print(item, "costs", cost)\n\nprint(prices.get("cake", "not sold here"))',
    output: '3\n{\'apple\': 2, \'bread\': 5, \'milk\': 4}\napple costs 2\nbread costs 5\nmilk costs 4\nnot sold here',
  },
  functions: {
    code: 'def greet():\n    print("Welcome, adventurer!")\n    print("Your quest begins.")\n\ngreet()   # call it once\ngreet()   # and again',
    output: 'Welcome, adventurer!\nYour quest begins.\nWelcome, adventurer!\nYour quest begins.',
  },
  params: {
    code: 'def area(width, height):\n    return width * height     # hand the answer back\n\ndef is_even(n):\n    return n % 2 == 0\n\nroom = area(4, 3)\nprint("Room area:", room)\nprint("Two rooms:", area(4, 3) + area(2, 5))\nprint(is_even(10), is_even(7))',
    output: 'Room area: 12\nTwo rooms: 22\nTrue False',
  },
  scope: {
    code: 'level = 1                 # global: seen everywhere\n\ndef play():\n    bonus = 50            # local: only inside play()\n    print("Level", level, "bonus", bonus)\n\ndef level_up():\n    global level          # needed to change a global\n    level += 1\n\nplay()\nlevel_up()\nplay()\n# print(bonus) would be an error: bonus only exists inside play()',
    output: 'Level 1 bonus 50\nLevel 2 bonus 50',
  },
  recursion: {
    code: 'def factorial(n):\n    if n <= 1:            # base case: stop here\n        return 1\n    return n * factorial(n - 1)   # smaller problem\n\ndef countdown(n):\n    if n == 0:\n        print("Lift off!")\n        return\n    print(n)\n    countdown(n - 1)\n\nprint(factorial(5))\ncountdown(3)',
    output: '120\n3\n2\n1\nLift off!',
  },
  classes: {
    code: 'class Dog:\n    def __init__(self, name, age):   # the constructor\n        self.name = name\n        self.age = age\n\n    def bark(self):\n        return self.name + " says woof!"\n\n    def birthday(self):\n        self.age += 1\n\nrex = Dog("Rex", 3)\nbuddy = Dog("Buddy", 5)\nprint(rex.bark())\nprint(buddy.bark())\nrex.birthday()\nprint(rex.name, "is now", rex.age)',
    output: 'Rex says woof!\nBuddy says woof!\nRex is now 4',
  },
  inheritance: {
    code: 'class Animal:\n    def __init__(self, name):\n        self.name = name\n\n    def speak(self):\n        return "..."\n\n    def introduce(self):\n        return f"I am {self.name} and I say {self.speak()}"\n\nclass Dog(Animal):          # Dog inherits from Animal\n    def speak(self):         # override\n        return "Woof"\n\nclass Cat(Animal):\n    def speak(self):\n        return "Meow"\n\nfor pet in [Dog("Rex"), Cat("Tom")]:\n    print(pet.introduce())',
    output: 'I am Rex and I say Woof\nI am Tom and I say Meow',
  },
  errors: {
    code: 'def to_number(text):\n    try:\n        return int(text)\n    except ValueError:\n        print("\'" + text + "\' is not a number")\n        return 0\n\nprint(to_number("42"))\nprint(to_number("abc"))\n\ntry:\n    print(10 / 0)\nexcept ZeroDivisionError:\n    print("You can\'t divide by zero!")\nfinally:\n    print("This always runs")',
    output: '42\n\'abc\' is not a number\n0\nYou can\'t divide by zero!\nThis always runs',
  },
  searching: {
    code: 'def linear_search(items, target):\n    for i in range(len(items)):\n        if items[i] == target:\n            return i\n    return -1\n\ndef binary_search(items, target):   # items must be sorted\n    low, high = 0, len(items) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if items[mid] == target:\n            return mid\n        elif items[mid] < target:\n            low = mid + 1           # throw away the left half\n        else:\n            high = mid - 1          # throw away the right half\n    return -1\n\nnums = [3, 8, 12, 19, 25, 31]\nprint(linear_search(nums, 19))\nprint(binary_search(nums, 25))\nprint(binary_search(nums, 7))',
    output: '3\n4\n-1',
  },
  sorting: {
    code: 'def bubble_sort(items):\n    n = len(items)\n    for i in range(n - 1):\n        for j in range(n - 1 - i):\n            if items[j] > items[j + 1]:\n                items[j], items[j + 1] = items[j + 1], items[j]   # swap\n    return items\n\nprint(bubble_sort([5, 2, 9, 1, 7]))\nprint(sorted([10, 9, 100]))            # the built-in sort\nprint(sorted(["kiwi", "apple", "mango"], reverse=True))',
    output: '[1, 2, 5, 7, 9]\n[9, 10, 100]\n[\'mango\', \'kiwi\', \'apple\']',
  },
  bigo: {
    code: 'def count_steps(n):\n    constant = 1                                  # O(1)\n    linear = sum(1 for i in range(n))             # O(n)\n    quadratic = sum(1 for i in range(n) for j in range(n))  # O(n^2)\n    return constant, linear, quadratic\n\nfor n in [10, 100]:\n    print(n, "items ->", count_steps(n))',
    output: '10 items -> (1, 10, 100)\n100 items -> (1, 100, 10000)',
  },
};
