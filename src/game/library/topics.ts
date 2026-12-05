/**
 * The Library's theory: every coding idea, written once in plain words. The example programs
 * for each language live in ./code/*.ts and are matched to these topics by id.
 */
import type { Shelf, Topic } from './types.ts';

export const SHELVES: Shelf[] = [
  { id: 'start', title: 'First steps', blurb: 'What a program is, and the pieces every program is made of.' },
  { id: 'decide', title: 'Making decisions', blurb: 'Programs that choose what to do.' },
  { id: 'repeat', title: 'Repeating things', blurb: 'Loops: doing a job many times without writing it many times.' },
  { id: 'collect', title: 'Collections', blurb: 'Keeping many values together.' },
  { id: 'func', title: 'Functions', blurb: 'Naming a job so you can reuse it.' },
  { id: 'objects', title: 'Objects and classes', blurb: 'Building your own kinds of things.' },
  { id: 'safe', title: 'When things go wrong', blurb: 'Errors, and how programs survive them.' },
  { id: 'algo', title: 'Algorithms', blurb: 'Smart recipes for searching, sorting and speed.' },
  { id: 'memory', title: 'Memory', blurb: 'How C and C++ handle the computer’s memory directly.' },
];

export const TOPICS: Topic[] = [
  // ─────────────────────────── First steps ───────────────────────────
  {
    id: 'program', shelf: 'start', title: 'What is a program?',
    idea: 'A program is a list of instructions the computer follows, one after another.',
    theory: [
      'A computer can’t guess what you want. A program spells out every step in a language the computer understands, such as Python or Java.',
      'The computer runs the instructions from top to bottom, one line at a time. If two lines swap places, the result can change. That order is called the flow of the program.',
      'Some languages (Python, JavaScript) are run line by line by an interpreter. Others (C, C++, Java) are first translated by a compiler into a form the machine runs directly, which is why they need a main function as a starting point.',
    ],
    plain: 'A program is like a recipe. The cook (the computer) follows each step exactly as written, in order, and never skips ahead.',
    uses: ['Every app, game and website is a program.', 'Even a one-line program that prints a greeting is a real program.'],
    mistakes: ['Expecting the computer to understand what you meant instead of what you wrote.', 'Putting steps in the wrong order, for example using a value before you create it.'],
  },
  {
    id: 'output', shelf: 'start', title: 'Printing output',
    idea: 'Printing shows text or values on the screen so a person can read them.',
    theory: [
      'Each language has a command that writes to the screen: print in Python, console.log in JavaScript, System.out.println in Java, printf in C, and cout in C++.',
      'Text you want shown exactly as written goes inside quotes. Numbers and variables can be printed without quotes, and the program shows their value.',
      'Most print commands move to a new line afterwards. In C you add \\n yourself to start a new line.',
    ],
    plain: 'Printing is how the program talks to you, like a character in a game showing a speech bubble.',
    uses: ['Showing results and messages.', 'Checking what a variable holds while you look for a bug.'],
    mistakes: ['Forgetting the quotes around text.', 'Mixing up the brackets, for example print("hi" with no closing bracket.', 'In C, forgetting \\n so everything ends up on one line.'],
  },
  {
    id: 'comments', shelf: 'start', title: 'Comments',
    idea: 'Comments are notes for humans. The computer ignores them.',
    theory: [
      'A comment explains why the code does something. Python uses #. JavaScript, Java, C and C++ use // for one line and /* … */ for several lines.',
      'Because the computer skips comments, you can also use them to switch off a line while testing, without deleting it.',
    ],
    plain: 'Comments are sticky notes on your homework: they help you and your friends, but the teacher’s marking machine doesn’t read them.',
    uses: ['Explaining tricky parts of your code.', 'Leaving a reminder of what to do next.'],
    mistakes: ['Writing comments that repeat the code word for word instead of explaining why.', 'Forgetting to close a /* comment, which hides the rest of your program.'],
  },
  {
    id: 'variables', shelf: 'start', title: 'Variables',
    idea: 'A variable is a named box that holds a value you can use and change later.',
    theory: [
      'You create a variable by giving it a name and putting a value in it with =. This is called assignment. Later, using the name gives you the value back.',
      'The value can change: score = score + 10 takes the old value, adds 10, and puts the result back in the same box.',
      'In Python and JavaScript you just write the name. In Java, C and C++ you also say what type of value the box holds, like int for whole numbers.',
    ],
    plain: 'A variable is a labelled box. The label is the name, and whatever you put inside is the value. You can take the value out and swap in a new one.',
    uses: ['Keeping a score, a name, a health bar or a counter.', 'Remembering a result so you can use it again.'],
    mistakes: ['Using a variable before giving it a value.', 'Spelling the name differently in two places (score and Score are different boxes).', 'Mixing up = (put a value in) with == (ask if equal).'],
  },
  {
    id: 'types', shelf: 'start', title: 'Data types',
    idea: 'Every value has a type: whole numbers, decimal numbers, text, or true/false.',
    theory: [
      'The main types are integers (whole numbers like 7), floating-point numbers (decimals like 3.5), strings (text like "hi") and booleans (true or false).',
      'The type decides what you can do with a value. You can multiply numbers, but you join strings. "5" + "5" gives "55", while 5 + 5 gives 10.',
      'You can convert between types: turning the text "42" into the number 42 is called parsing or casting.',
    ],
    plain: 'Types are like the kinds of things in a kitchen: you can add sugar to sugar, but you can’t pour a spoon into a cup of water and get more water.',
    uses: ['Choosing the right box for a value.', 'Converting what someone typed (always text) into a number before doing maths.'],
    mistakes: ['Doing maths on text that looks like a number.', 'Expecting 7 / 2 to give 3.5 in Java, C or C++ when both numbers are integers (it gives 3).'],
  },
  {
    id: 'input', shelf: 'start', title: 'Getting input',
    idea: 'Input lets the person using the program type something in while it runs.',
    theory: [
      'The program pauses, waits for the person to type, and stores what they typed in a variable.',
      'Input arrives as text. If you need a number, convert it first.',
      'Python uses input(). Java uses a Scanner. C uses scanf, C++ uses cin. JavaScript in a browser often uses prompt() or a form; in Node it reads from the console.',
    ],
    plain: 'Input is the program asking you a question and waiting for your answer before it carries on.',
    uses: ['Asking for a name, an age or a guess in a game.', 'Reading numbers to calculate with.'],
    mistakes: ['Forgetting that input is text, so "3" + "4" gives "34".', 'Not handling an empty answer.'],
  },
  {
    id: 'maths', shelf: 'start', title: 'Maths and operators',
    idea: 'Operators do maths: + add, - subtract, * multiply, / divide, % remainder.',
    theory: [
      'Programs follow the same order as school maths: brackets first, then * and /, then + and -.',
      'The % operator gives the remainder after dividing. 7 % 3 is 1, because 3 goes into 7 twice with 1 left over. It’s how you test if a number is even: n % 2 == 0.',
      'Shortcuts like score += 5 mean score = score + 5.',
    ],
    plain: 'Operators are the buttons on a calculator, and % is the “how many are left over” button when you share sweets equally.',
    uses: ['Scores, prices, timers and positions in games.', 'Checking even and odd numbers, or wrapping around a clock.'],
    mistakes: ['Forgetting brackets: 2 + 3 * 4 is 14, not 20.', 'Dividing by zero, which crashes or gives Infinity.'],
  },
  {
    id: 'strings', shelf: 'start', title: 'Strings (text)',
    idea: 'A string is a piece of text made of characters, written inside quotes.',
    theory: [
      'Each character has a position called an index, starting at 0. In "cat", c is at 0, a at 1 and t at 2.',
      'You can join strings with +, find their length, change them to upper case, and pull out a slice of characters.',
      'Most languages let you put values inside text neatly: f-strings in Python, template literals in JavaScript.',
    ],
    plain: 'A string is a row of letter beads on a thread. Each bead has a number, and the first bead is number 0.',
    uses: ['Names, messages and chat.', 'Checking passwords, counting letters, reversing words.'],
    mistakes: ['Starting to count positions at 1 instead of 0.', 'In Java, comparing strings with == instead of .equals().'],
  },

  // ─────────────────────────── Making decisions ───────────────────────────
  {
    id: 'booleans', shelf: 'decide', title: 'True, false and comparisons',
    idea: 'A comparison asks a yes-or-no question and gives back true or false.',
    theory: [
      'Comparison operators: == equal, != not equal, < less than, > greater than, <= and >= for “or equal to”.',
      'Logical operators combine answers. and (&& in JS, Java, C, C++) is true only if both sides are true. or (||) is true if at least one is. not (!) flips true to false.',
      'True and false are values of the boolean type, named after the mathematician George Boole.',
    ],
    plain: 'A comparison is a quiz question with only two possible answers: yes or no.',
    uses: ['Checking if a player has enough coins.', 'Combining rules: you can enter if you have a ticket AND you are tall enough.'],
    mistakes: ['Writing = when you mean ==.', 'Writing 1 < x < 10 in languages that don’t support it (use x > 1 and x < 10).'],
  },
  {
    id: 'ifelse', shelf: 'decide', title: 'If / else',
    idea: 'if runs a block of code only when a condition is true; else runs when it isn’t.',
    theory: [
      'The program checks the condition. If it’s true, the indented (or braced) block runs. If not, it’s skipped, and an else block runs instead if there is one.',
      'For more than two choices, chain them: elif in Python, else if in the other languages. The first true condition wins and the rest are skipped.',
    ],
    plain: 'If it’s raining, take an umbrella; else, take sunglasses. You only ever do one of them.',
    uses: ['Grades from marks, game over when health reaches zero, a different greeting in the morning.'],
    mistakes: ['Forgetting the colon (Python) or the braces (other languages).', 'Putting the conditions in the wrong order, so an early one catches everything.'],
  },
  {
    id: 'switch', shelf: 'decide', title: 'Choosing from many options (switch / match)',
    idea: 'A switch picks one of many paths by matching a value against a list of cases.',
    theory: [
      'Instead of a long chain of if / else if comparing the same variable, a switch lists each possible value as a case.',
      'In JavaScript, Java, C and C++ each case usually ends with break, otherwise the program “falls through” into the next case. Python 3.10+ has match / case, which never falls through.',
      'A default case (or case _ in Python) handles anything not listed.',
    ],
    plain: 'A switch is a vending machine: press button 1 for juice, 2 for water, anything else and you get “not available”.',
    uses: ['Menus, game controls, days of the week.'],
    mistakes: ['Forgetting break, so two cases run.', 'Forgetting the default case.'],
  },

  // ─────────────────────────── Repeating ───────────────────────────
  {
    id: 'forloop', shelf: 'repeat', title: 'For loops',
    idea: 'A for loop repeats a block a set number of times, or once for each item in a collection.',
    theory: [
      'A counting loop has three parts: where to start, when to stop, and how to step. for (int i = 0; i < 5; i++) runs with i = 0, 1, 2, 3, 4.',
      'Python’s for loops go through a sequence: for i in range(5) gives 0 to 4, and for fruit in fruits gives each item.',
      'Each trip round the loop is called an iteration.',
    ],
    plain: 'A for loop is like doing 10 push-ups: you know in advance how many times, and you count each one.',
    uses: ['Printing a times table, going through every item in a list, drawing rows of a pattern.'],
    mistakes: ['Off-by-one errors: range(5) stops at 4, not 5.', 'Changing the counter inside the loop by accident.'],
  },
  {
    id: 'whileloop', shelf: 'repeat', title: 'While loops',
    idea: 'A while loop keeps repeating as long as a condition stays true.',
    theory: [
      'Before each round the condition is checked. When it becomes false, the loop stops and the program carries on below it.',
      'Use while when you don’t know in advance how many rounds you need, like waiting for a correct password.',
      'Something inside the loop must eventually make the condition false, or the loop runs forever (an infinite loop).',
    ],
    plain: 'Keep stirring while the sauce is lumpy. You don’t know how many stirs it will take, you just check each time.',
    uses: ['Games that run until the player quits, repeating a question until the answer is valid.'],
    mistakes: ['Forgetting to change the variable the condition depends on, which causes an infinite loop.'],
  },
  {
    id: 'breakcontinue', shelf: 'repeat', title: 'break and continue',
    idea: 'break leaves a loop right away; continue skips to the next round.',
    theory: [
      'break is an emergency exit: the loop ends immediately, even if its condition is still true.',
      'continue skips the rest of the current round and jumps back to the top for the next one.',
    ],
    plain: 'Searching a pile for your keys: once you find them you stop (break). If you pick up a sock, you put it aside and keep going (continue).',
    uses: ['Stopping a search once something is found, skipping bad data.'],
    mistakes: ['Using break inside a nested loop and expecting it to leave both loops (it only leaves the inner one).'],
  },
  {
    id: 'nested', shelf: 'repeat', title: 'Nested loops',
    idea: 'A loop inside another loop: the inner loop runs completely for every round of the outer one.',
    theory: [
      'If the outer loop runs 3 times and the inner loop runs 4 times, the inner block runs 3 × 4 = 12 times.',
      'Nested loops are perfect for rows and columns: the outer loop picks a row, the inner loop walks along it.',
    ],
    plain: 'A clock: the minute hand goes all the way round (inner loop) for every single step of the hour hand (outer loop).',
    uses: ['Star patterns, grids, game boards, times tables.'],
    mistakes: ['Using the same counter name for both loops.', 'Forgetting that the work grows fast: 1000 × 1000 is a million steps.'],
  },

  // ─────────────────────────── Collections ───────────────────────────
  {
    id: 'lists', shelf: 'collect', title: 'Lists and arrays',
    idea: 'A list (or array) keeps many values in order under one name.',
    theory: [
      'Items are numbered from 0. scores[0] is the first item, scores[2] the third.',
      'Python lists and JavaScript arrays can grow and shrink (append / push). Arrays in Java, C and C++ have a fixed size chosen when you create them; Java’s ArrayList and C++’s vector can grow.',
      'Use a loop to visit every item, and the length to know how many there are.',
    ],
    plain: 'A list is a row of numbered lockers. Each locker holds one thing, and the first locker is number 0.',
    uses: ['High scores, shopping lists, the cards in a hand, every enemy on the screen.'],
    mistakes: ['Reading past the end: a list of 3 items has no item 3.', 'Starting to count at 1.'],
  },
  {
    id: 'maps', shelf: 'collect', title: 'Dictionaries and maps',
    idea: 'A dictionary stores pairs: you look up a value by its key, not by a number.',
    theory: [
      'Each entry is a key and a value, like "apple": 3. You ask for prices["apple"] and get 3 back.',
      'Python calls it a dict, JavaScript uses objects or Map, Java has HashMap and C++ has map. C has no built-in one, so you build it from arrays of structs.',
      'Keys are unique: setting the same key again replaces the old value.',
    ],
    plain: 'A real dictionary: you look up a word (the key) to find its meaning (the value). You never ask for “word number 4,512”.',
    uses: ['Phone books, game inventories, counting how many times each word appears.'],
    mistakes: ['Asking for a key that doesn’t exist (an error in Python, undefined in JavaScript).'],
  },

  // ─────────────────────────── Functions ───────────────────────────
  {
    id: 'functions', shelf: 'func', title: 'Functions',
    idea: 'A function is a named block of code you can run whenever you call its name.',
    theory: [
      'You define a function once (def in Python, function in JavaScript, a method in Java, a function with a return type in C and C++), and call it as many times as you like.',
      'Functions keep programs short and tidy: fix a bug in one place and every call is fixed.',
      'Defining a function doesn’t run it. It only runs when you call it with brackets: greet().',
    ],
    plain: 'A function is a recipe card with a name. Saying “make pancakes” is enough; you don’t repeat every step each time.',
    uses: ['Any job you do more than once: drawing a player, checking an answer, adding up a score.'],
    mistakes: ['Forgetting the brackets when calling it.', 'Defining it after the place where you call it (in Python).'],
  },
  {
    id: 'params', shelf: 'func', title: 'Parameters and return values',
    idea: 'Parameters send information into a function; return sends an answer back out.',
    theory: [
      'Parameters are the names in the brackets when you define the function. Arguments are the actual values you pass when you call it.',
      'return hands a value back to whoever called the function, and the function stops right there. print only shows a value; return lets the program keep using it.',
      'A function with no return gives back None in Python, undefined in JavaScript, and is declared void in Java, C and C++.',
    ],
    plain: 'A function is a juice machine: fruit goes in (parameters), juice comes out (return value).',
    uses: ['area(width, height) returning a number, isEven(n) returning true or false.'],
    mistakes: ['Printing inside the function when you meant to return.', 'Passing arguments in the wrong order.'],
  },
  {
    id: 'scope', shelf: 'func', title: 'Scope',
    idea: 'Scope is where a variable can be seen. Variables made inside a function stay inside it.',
    theory: [
      'A local variable lives only inside the function (or block) where it’s created and disappears when it ends.',
      'A global variable is created outside every function and can be read everywhere. Using too many makes programs hard to follow.',
      'Two functions can each have their own variable called x without clashing.',
    ],
    plain: 'What happens in your bedroom stays in your bedroom. A note on the fridge (a global) can be seen by everyone in the house.',
    uses: ['Keeping helper variables private so they don’t clash.'],
    mistakes: ['Trying to use a local variable outside its function.', 'In Python, changing a global inside a function without saying global.'],
  },
  {
    id: 'recursion', shelf: 'func', title: 'Recursion',
    idea: 'A recursive function solves a problem by calling itself on a smaller version of it.',
    theory: [
      'Every recursive function needs a base case: a small problem it can answer straight away, which stops the calls.',
      'The recursive case shrinks the problem and calls the function again. factorial(5) = 5 × factorial(4), and so on down to factorial(1) = 1.',
      'Without a base case the calls never stop, and the program crashes with a stack overflow.',
    ],
    plain: 'Russian dolls: open a doll, find a smaller doll, open that one, until you reach the tiny one that doesn’t open (the base case).',
    uses: ['Factorials, Fibonacci, walking through folders, tree structures, many puzzles.'],
    mistakes: ['Forgetting the base case.', 'Not making the problem smaller on each call.'],
  },

  // ─────────────────────────── Objects ───────────────────────────
  {
    id: 'classes', shelf: 'objects', title: 'Classes and objects',
    idea: 'A class is a blueprint; an object is one thing built from it, with its own data and actions.',
    theory: [
      'A class bundles data (attributes or fields) with the functions that work on it (methods).',
      'A constructor (__init__ in Python, constructor in JavaScript, a method named after the class in Java and C++) sets up each new object.',
      'Many objects can come from one class, each with its own values: two Dog objects can have different names.',
      'C has no classes. It groups data with a struct and uses ordinary functions to work on it.',
    ],
    plain: 'A class is a cookie cutter, and objects are the cookies. Same shape, but each cookie can have different icing.',
    uses: ['Players, enemies, bank accounts, anything with its own data and behaviour.'],
    mistakes: ['Forgetting self (Python) or this (JavaScript) when using the object’s own data.', 'Confusing the class (the blueprint) with an object (one thing built from it).'],
  },
  {
    id: 'inheritance', shelf: 'objects', title: 'Inheritance',
    idea: 'A class can inherit from another, getting all its features and adding or changing some.',
    theory: [
      'The original is the parent (base or super) class, the new one is the child (subclass). The child gets the parent’s attributes and methods for free.',
      'The child can override a method to do it differently. A Dog and a Cat are both Animals, but each speaks in its own way.',
      'This is part of object-oriented programming. C has no inheritance.',
    ],
    plain: 'You inherit your eye colour from your parents, but you can still have your own hobbies.',
    uses: ['Different enemy types sharing one Enemy class, shapes sharing a Shape class.'],
    mistakes: ['Forgetting to call the parent’s constructor (super).', 'Making long chains of inheritance when a simple class would do.'],
  },

  // ─────────────────────────── Errors ───────────────────────────
  {
    id: 'errors', shelf: 'safe', title: 'Errors and exceptions',
    idea: 'When something goes wrong while running, the program raises an error. You can catch it and recover.',
    theory: [
      'Syntax errors are spelling mistakes in the code itself; the program won’t start until you fix them. Runtime errors (exceptions) happen while it runs, like dividing by zero or reading a missing file.',
      'try / except (Python) and try / catch (JavaScript, Java, C++) let you run risky code and handle the problem instead of crashing.',
      'C has no exceptions: functions return a special value (often -1 or NULL) to say something failed, and you check it with if.',
      'Read error messages from the bottom up: the last line says what went wrong, and the line number says where.',
    ],
    plain: 'A safety net under a tightrope walker. If they slip (an error), the net catches them and the show goes on.',
    uses: ['Turning text into a number when the person might type letters.', 'Opening files that might not exist.'],
    mistakes: ['Catching every error silently, so you never find out what broke.', 'Ignoring the error message instead of reading it.'],
  },

  // ─────────────────────────── Algorithms ───────────────────────────
  {
    id: 'searching', shelf: 'algo', title: 'Searching (linear and binary)',
    idea: 'Linear search checks every item in turn; binary search halves a sorted list each step.',
    theory: [
      'Linear search starts at the beginning and checks each item until it finds the target. It works on any list but can be slow on a long one.',
      'Binary search only works on a sorted list. Look at the middle: if the target is smaller, throw away the right half; if bigger, throw away the left half. Repeat.',
      'For a million items, linear search may need a million checks; binary search needs about 20.',
    ],
    plain: 'Linear search is checking every page of a book for a word. Binary search is how you find a name in a phone book: open in the middle and go left or right.',
    uses: ['Finding a player by name, looking up a word, guessing a number between 1 and 100 in 7 tries.'],
    mistakes: ['Using binary search on an unsorted list.', 'Getting the middle and the bounds wrong, causing an endless loop.'],
  },
  {
    id: 'sorting', shelf: 'algo', title: 'Sorting',
    idea: 'Sorting puts items in order. Bubble sort swaps neighbours until nothing is out of place.',
    theory: [
      'Bubble sort walks through the list comparing each pair of neighbours and swapping them if they’re in the wrong order. After each pass the biggest remaining item has “bubbled” to the end.',
      'It’s simple but slow for big lists. Real programs use faster built-in sorts: sorted() in Python, .sort() in JavaScript and Java, qsort in C, std::sort in C++.',
      'In JavaScript, numbers need a compare function: nums.sort((a, b) => a - b), otherwise they’re sorted like text.',
    ],
    plain: 'Lining up classmates by height: swap any two neighbours who are in the wrong order, and keep going until nobody needs to move.',
    uses: ['Leaderboards, alphabetical lists, getting data ready for binary search.'],
    mistakes: ['Sorting numbers as text in JavaScript (10 comes before 9).', 'Writing your own slow sort when a built-in one exists.'],
  },
  {
    id: 'bigo', shelf: 'algo', title: 'Speed: Big-O',
    idea: 'Big-O describes how the work grows as the input gets bigger.',
    theory: [
      'O(1) is constant: the same work whatever the size, like reading list[0].',
      'O(n) is linear: double the items, double the work, like one loop over a list. O(n²) is quadratic: a loop inside a loop, so 10 times the items means 100 times the work.',
      'O(log n) grows very slowly, like binary search. O(n log n) is the speed of good sorting algorithms.',
    ],
    plain: 'Handing out sweets: giving one to the first person is O(1), one to everyone is O(n), and everyone shaking hands with everyone is O(n²).',
    uses: ['Choosing a faster approach when your program is too slow.', 'Competitive programming and coding interviews.'],
    mistakes: ['Hiding a loop inside another loop by accident (for example searching a list inside a loop).'],
  },

  // ─────────────────────────── Memory ───────────────────────────
  {
    id: 'pointers', shelf: 'memory', title: 'Pointers', only: ['c', 'cpp'],
    idea: 'A pointer is a variable that holds the memory address of another variable.',
    theory: [
      'Every variable lives at an address in memory. &x gives the address of x, and a pointer such as int *p = &x stores it.',
      '*p (dereferencing) means “the value at that address”, so changing *p changes x itself.',
      'Pointers let functions change the caller’s variables and work with arrays and dynamic memory. C++ also has references (int &r = x), a safer nickname for a variable.',
    ],
    plain: 'A pointer is a note with a house address on it. The note isn’t the house, but following it takes you to the house so you can change what’s inside.',
    uses: ['Swapping two variables in a function, walking through arrays, linked lists and trees.'],
    mistakes: ['Using a pointer before it points anywhere.', 'Mixing up p (the address) and *p (the value there).'],
  },
  {
    id: 'dynamic', shelf: 'memory', title: 'Dynamic memory', only: ['c', 'cpp'],
    idea: 'Dynamic memory is borrowed while the program runs, for data whose size you only know later.',
    theory: [
      'In C, malloc borrows a block of memory and free gives it back. In C++, new and delete do the same job.',
      'Every block you borrow must be given back exactly once. Forgetting is a memory leak; giving it back twice is a crash.',
      'Modern C++ prefers std::vector and smart pointers, which give memory back automatically.',
    ],
    plain: 'Borrowing books from a library: you take as many as you need, and you must return every one when you’re done.',
    uses: ['Lists whose size depends on input, big data, linked structures.'],
    mistakes: ['Forgetting free / delete (a leak).', 'Using memory after freeing it.'],
  },
];

export const topicById = (id: string) => TOPICS.find(t => t.id === id);
