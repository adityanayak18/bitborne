/**
 * Byte's offline coding knowledge: common concepts and classic beginner problems, each with a
 * plain-words explanation and a short example in Python, JavaScript or Java (C and C++ learners
 * get the Java version, which reads almost the same). Used when no AI server is configured.
 */
import type { Language } from '@/game/engine';

type Code = { py: string; js: string; java: string };
/** basic: a broad topic (loops, lists…) only shown when nothing more specific matched. */
interface Concept { name: string; match: RegExp; idea: string; code?: Code; basic?: true }

const CONCEPTS: Concept[] = [
  {
    name: '= versus ==', match: /(^|[^=!<>])=\s*(and|vs\.?|or|versus)\s*==|==\s*(and|vs\.?|or|versus)\s*=($|[^=])|double equals|assignment.{0,20}comparison|comparison.{0,20}assignment|===/,
    idea: 'One = PUTS a value into a variable (assignment): score = 10. Two == ASKS whether two values are equal and gives true or false (comparison): score == 10. Mixing them up is one of the most common bugs. In JavaScript, use === to compare: it also checks the type, so 3 === "3" is false.',
    code: {
      py: 'score = 10          # put 10 in the box\nprint(score == 10)  # ask: is it 10? → True\nprint(score == 7)   # → False',
      js: 'let score = 10;              // put 10 in the box\nconsole.log(score === 10);   // ask: is it 10? → true\nconsole.log(3 == "3", 3 === "3");  // true false',
      java: 'int score = 10;                    // put 10 in the box\nSystem.out.println(score == 10);   // ask: is it 10? → true\n// Strings: use .equals, not ==\nSystem.out.println("hi".equals("hi"));',
    },
  },
  {
    name: 'print versus return', match: /\bprint\b.{0,25}\breturn\b|\breturn\b.{0,25}\bprint\b|\b(none|undefined)\b.{0,40}\b(print\w*|return\w*|function|output)\b|\b(print\w*|return\w*|function|output|shows?|gives?|got)\b.{0,40}\b(none|undefined)\b/,
    idea: 'print SHOWS a value on the screen for a human to read, and the program carries on. return HANDS a value back to the code that called the function, so it can be stored or used. A function that only prints gives nothing back (None in Python, undefined in JavaScript).',
    code: {
      py: 'def shout(x):\n    print(x * 2)     # shows it\n\ndef double(x):\n    return x * 2     # hands it back\n\na = shout(5)   # prints 10, but a is None\nb = double(5)  # prints nothing, b is 10\nprint(a, b)',
      js: 'function shout(x) { console.log(x * 2); }   // shows it\nfunction double(x) { return x * 2; }        // hands it back\nconst a = shout(5);   // logs 10, a is undefined\nconst b = double(5);  // b is 10\nconsole.log(a, b);',
      java: 'static void shout(int x) { System.out.println(x * 2); }  // shows it\nstatic int doubleIt(int x) { return x * 2; }           // hands it back\nint b = doubleIt(5);   // b is 10\nshout(5);              // prints 10, gives nothing back',
    },
  },
  {
    name: 'Palindrome', match: /palindrom/,
    idea: 'A palindrome reads the same forwards and backwards, like “level” or “racecar”. The logic: reverse the text and compare it with the original. If they match, it’s a palindrome. (Or walk two pointers inwards from both ends, checking each pair of letters.)',
    code: {
      py: 'word = "racecar"\nif word == word[::-1]:\n    print("Palindrome!")\nelse:\n    print("Not a palindrome")',
      js: 'const word = "racecar";\nconst reversed = word.split("").reverse().join("");\nconsole.log(word === reversed ? "Palindrome!" : "Not a palindrome");',
      java: 'String word = "racecar";\nString reversed = new StringBuilder(word).reverse().toString();\nSystem.out.println(word.equals(reversed) ? "Palindrome!" : "Not a palindrome");',
    },
  },
  {
    name: 'Fibonacci series', match: /fibonacci|fibonnaci|fibonaci|fibbonacci/,
    idea: 'Each number is the sum of the two before it: 0, 1, 1, 2, 3, 5, 8, 13… The logic: keep the last two numbers (a and b). Each step, print a, then move forward: the new a is b, and the new b is a + b.',
    code: {
      py: 'a, b = 0, 1\nfor _ in range(10):\n    print(a)\n    a, b = b, a + b',
      js: 'let a = 0, b = 1;\nfor (let i = 0; i < 10; i++) {\n  console.log(a);\n  [a, b] = [b, a + b];\n}',
      java: 'int a = 0, b = 1;\nfor (int i = 0; i < 10; i++) {\n    System.out.println(a);\n    int next = a + b;\n    a = b;\n    b = next;\n}',
    },
  },
  {
    name: 'Factorial', match: /factorial/,
    idea: 'The factorial of n (written n!) multiplies every whole number from 1 up to n: 5! = 5 × 4 × 3 × 2 × 1 = 120. The logic: start a result at 1 and multiply it by each number in a loop.',
    code: {
      py: 'n = 5\nresult = 1\nfor i in range(1, n + 1):\n    result *= i\nprint(result)  # 120',
      js: 'const n = 5;\nlet result = 1;\nfor (let i = 1; i <= n; i++) result *= i;\nconsole.log(result); // 120',
      java: 'int n = 5;\nlong result = 1;\nfor (int i = 1; i <= n; i++) result *= i;\nSystem.out.println(result); // 120',
    },
  },
  {
    name: 'Prime numbers', match: /\bprime/,
    idea: 'A prime has exactly two divisors: 1 and itself (2, 3, 5, 7, 11…). The logic: try dividing n by every number from 2 up to its square root. If any divides evenly (remainder 0), it’s not prime.',
    code: {
      py: 'n = 29\nis_prime = n > 1\nfor d in range(2, int(n ** 0.5) + 1):\n    if n % d == 0:\n        is_prime = False\n        break\nprint(is_prime)',
      js: 'const n = 29;\nlet isPrime = n > 1;\nfor (let d = 2; d * d <= n; d++) {\n  if (n % d === 0) { isPrime = false; break; }\n}\nconsole.log(isPrime);',
      java: 'int n = 29;\nboolean isPrime = n > 1;\nfor (int d = 2; d * d <= n; d++) {\n    if (n % d == 0) { isPrime = false; break; }\n}\nSystem.out.println(isPrime);',
    },
  },
  {
    name: 'Even or odd', match: /\b(even|odd)\b/,
    idea: 'A number is even if dividing by 2 leaves no remainder. The % operator gives the remainder, so n % 2 == 0 means even.',
    code: {
      py: 'n = 7\nprint("even" if n % 2 == 0 else "odd")',
      js: 'const n = 7;\nconsole.log(n % 2 === 0 ? "even" : "odd");',
      java: 'int n = 7;\nSystem.out.println(n % 2 == 0 ? "even" : "odd");',
    },
  },
  {
    name: 'Reversing a list', match: /revers(e|ing)\b.{0,20}\b(lists?|arrays?)\b|\b(lists?|arrays?)\b.{0,20}\brevers/,
    idea: 'Read the items from the last one to the first. Most languages have a built-in that does it for you, or you can make a reversed copy and keep the original.',
    code: {
      py: 'loot = ["coin", "gem", "map"]\nprint(loot[::-1])   # a reversed copy\nloot.reverse()      # or reverse it in place\nprint(loot)         # [\'map\', \'gem\', \'coin\']',
      js: 'const loot = ["coin", "gem", "map"];\nconsole.log([...loot].reverse()); // a reversed copy\nloot.reverse();                    // or reverse it in place\nconsole.log(loot);',
      java: 'List<String> loot = new ArrayList<>(List.of("coin", "gem", "map"));\nCollections.reverse(loot);\nSystem.out.println(loot); // [map, gem, coin]',
    },
  },
  {
    name: 'Reversing a string', match: /revers(e|ing) (a |the )?(string|word|text)/,
    idea: 'Walk through the text from the last character to the first and build a new string, or use the language’s built-in reverse.',
    code: {
      py: 'text = "hello"\nprint(text[::-1])  # olleh',
      js: 'const text = "hello";\nconsole.log(text.split("").reverse().join(""));',
      java: 'String text = "hello";\nSystem.out.println(new StringBuilder(text).reverse());',
    },
  },
  {
    name: 'Sum of digits', match: /sum of (the )?digits|digit sum/,
    idea: 'Take the last digit with n % 10, add it to a total, then chop it off with whole-number division n // 10. Repeat until n is 0.',
    code: {
      py: 'n = 1234\ntotal = 0\nwhile n > 0:\n    total += n % 10\n    n //= 10\nprint(total)  # 10',
      js: 'let n = 1234, total = 0;\nwhile (n > 0) {\n  total += n % 10;\n  n = Math.floor(n / 10);\n}\nconsole.log(total); // 10',
      java: 'int n = 1234, total = 0;\nwhile (n > 0) {\n    total += n % 10;\n    n /= 10;\n}\nSystem.out.println(total); // 10',
    },
  },
  {
    name: 'FizzBuzz', match: /fizz ?buzz/,
    idea: 'Count from 1 to 100. Multiples of both 3 and 5 say “FizzBuzz”, multiples of 3 say “Fizz”, multiples of 5 say “Buzz”, the rest print the number. Check the “both” case first, or it never gets a turn.',
    code: {
      py: 'for i in range(1, 101):\n    if i % 15 == 0: print("FizzBuzz")\n    elif i % 3 == 0: print("Fizz")\n    elif i % 5 == 0: print("Buzz")\n    else: print(i)',
      js: 'for (let i = 1; i <= 100; i++) {\n  if (i % 15 === 0) console.log("FizzBuzz");\n  else if (i % 3 === 0) console.log("Fizz");\n  else if (i % 5 === 0) console.log("Buzz");\n  else console.log(i);\n}',
      java: 'for (int i = 1; i <= 100; i++) {\n    if (i % 15 == 0) System.out.println("FizzBuzz");\n    else if (i % 3 == 0) System.out.println("Fizz");\n    else if (i % 5 == 0) System.out.println("Buzz");\n    else System.out.println(i);\n}',
    },
  },
  {
    name: 'Biggest number in a list', match: /\b(max|maximum|largest|biggest|smallest|minimum)\b/,
    idea: 'Start by assuming the first item is the biggest. Walk through the rest; whenever you find a bigger one, remember it instead.',
    code: {
      py: 'nums = [4, 9, 2, 7]\nbiggest = nums[0]\nfor n in nums:\n    if n > biggest:\n        biggest = n\nprint(biggest)  # 9',
      js: 'const nums = [4, 9, 2, 7];\nlet biggest = nums[0];\nfor (const n of nums) if (n > biggest) biggest = n;\nconsole.log(biggest); // 9',
      java: 'int[] nums = {4, 9, 2, 7};\nint biggest = nums[0];\nfor (int n : nums) if (n > biggest) biggest = n;\nSystem.out.println(biggest); // 9',
    },
  },
  {
    name: 'Swapping two variables', match: /\bswap/,
    idea: 'To swap a and b you need somewhere to park one value: copy a into temp, put b into a, then temp into b. Python and JavaScript can also swap in one line.',
    code: {
      py: 'a, b = 1, 2\na, b = b, a\nprint(a, b)  # 2 1',
      js: 'let a = 1, b = 2;\n[a, b] = [b, a];\nconsole.log(a, b); // 2 1',
      java: 'int a = 1, b = 2;\nint temp = a;\na = b;\nb = temp;',
    },
  },
  {
    name: 'Bubble sort', match: /bubble sort|\bsort(ing)?\b/,
    idea: 'Sorting puts items in order. Bubble sort is the simplest to picture: walk the list comparing neighbours and swap any pair that’s in the wrong order. Repeat; the biggest values “bubble” to the end.',
    code: {
      py: 'nums = [5, 2, 9, 1]\nfor i in range(len(nums)):\n    for j in range(len(nums) - 1 - i):\n        if nums[j] > nums[j + 1]:\n            nums[j], nums[j + 1] = nums[j + 1], nums[j]\nprint(nums)',
      js: 'const nums = [5, 2, 9, 1];\nfor (let i = 0; i < nums.length; i++)\n  for (let j = 0; j < nums.length - 1 - i; j++)\n    if (nums[j] > nums[j + 1]) [nums[j], nums[j + 1]] = [nums[j + 1], nums[j]];\nconsole.log(nums);',
      java: 'int[] nums = {5, 2, 9, 1};\nfor (int i = 0; i < nums.length; i++)\n    for (int j = 0; j < nums.length - 1 - i; j++)\n        if (nums[j] > nums[j + 1]) { int t = nums[j]; nums[j] = nums[j + 1]; nums[j + 1] = t; }',
    },
  },
  {
    name: 'Binary search', match: /binary search/,
    idea: 'In a sorted list, look at the middle item. If it’s your target, done. If the target is smaller, throw away the right half; if bigger, the left half. Repeat. Each step halves the search, so it’s very fast.',
    code: {
      py: 'nums = [1, 3, 5, 7, 9, 11]\ntarget = 7\nlo, hi = 0, len(nums) - 1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if nums[mid] == target: print("found at", mid); break\n    if nums[mid] < target: lo = mid + 1\n    else: hi = mid - 1',
      js: 'const nums = [1, 3, 5, 7, 9, 11], target = 7;\nlet lo = 0, hi = nums.length - 1;\nwhile (lo <= hi) {\n  const mid = Math.floor((lo + hi) / 2);\n  if (nums[mid] === target) { console.log("found at", mid); break; }\n  if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;\n}',
      java: 'int[] nums = {1, 3, 5, 7, 9, 11};\nint target = 7, lo = 0, hi = nums.length - 1;\nwhile (lo <= hi) {\n    int mid = (lo + hi) / 2;\n    if (nums[mid] == target) { System.out.println("found at " + mid); break; }\n    if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;\n}',
    },
  },
  {
    name: 'Recursion', match: /recurs/,
    idea: 'A recursive function calls itself on a smaller version of the problem, and has a base case where it stops. Factorial: n! = n × (n−1)!, and 1! is just 1.',
    code: {
      py: 'def fact(n):\n    if n <= 1:\n        return 1          # base case\n    return n * fact(n - 1)\nprint(fact(5))',
      js: 'function fact(n) {\n  if (n <= 1) return 1;   // base case\n  return n * fact(n - 1);\n}\nconsole.log(fact(5));',
      java: 'static int fact(int n) {\n    if (n <= 1) return 1;   // base case\n    return n * fact(n - 1);\n}',
    },
  },
  {
    name: 'Printing', match: /\b(print|output|display|show) (something|text|a message|on (the )?screen)|\bhow (do i|to) print\b|hello,? world/, basic: true,
    idea: 'Printing shows text on the screen. Put words inside quotes; numbers and variables can go without quotes.',
    code: {
      py: 'print("Hello, world!")\nname = "Ada"\nprint("Hi", name)',
      js: 'console.log("Hello, world!");\nconst name = "Ada";\nconsole.log("Hi", name);',
      java: 'System.out.println("Hello, world!");\nString name = "Ada";\nSystem.out.println("Hi " + name);',
    },
  },
  {
    name: 'Getting input', match: /\b(input|read (a |the )?(number|name|value)|ask the user|user enters?|scanner|prompt\()/, basic: true,
    idea: 'Input lets the person running the program type something in. It always arrives as text, so turn it into a number before doing maths with it. (In the Workshop, type it in the Input box.)',
    code: {
      py: 'name = input("What is your name? ")\nage = int(input("How old are you? "))\nprint(name, "will be", age + 1, "next year")',
      js: '// In a web page:\nconst name = prompt("What is your name?");\nconst age = Number(prompt("How old are you?"));\nconsole.log(name, "will be", age + 1, "next year");',
      java: 'Scanner in = new Scanner(System.in);\nString name = in.nextLine();\nint age = in.nextInt();\nSystem.out.println(name + " will be " + (age + 1) + " next year");',
    },
  },
  {
    name: 'Comments', match: /\bcomments?\b/, basic: true,
    idea: 'A comment is a note for humans. The computer skips it. Use comments to explain why your code does something.',
    code: { py: '# This line is a comment\nprint("This line runs")', js: '// This line is a comment\nconsole.log("This line runs");', java: '// This line is a comment\nSystem.out.println("This line runs");' },
  },
  {
    name: 'Maths and remainders', match: /\b(modulo|modulus|remainder|operators?|divide|division|multiply|multiplication|add two numbers|sum of two)\b|%/, basic: true,
    idea: '+ adds, - subtracts, * multiplies, / divides. % gives the remainder after dividing, which is handy for checking even numbers or every 3rd item.',
    code: {
      py: 'print(7 + 3, 7 - 3, 7 * 3)\nprint(7 / 2)   # 3.5\nprint(7 // 2)  # 3 (whole part)\nprint(7 % 2)   # 1 (remainder)',
      js: 'console.log(7 + 3, 7 - 3, 7 * 3);\nconsole.log(7 / 2);            // 3.5\nconsole.log(Math.floor(7 / 2)); // 3\nconsole.log(7 % 2);            // 1',
      java: 'System.out.println(7 + 3);\nSystem.out.println(7 / 2);   // 3 (int division)\nSystem.out.println(7.0 / 2); // 3.5\nSystem.out.println(7 % 2);   // 1',
    },
  },
  {
    name: 'Multiplication table', match: /(multiplication|times) table|\btable of\b/,
    idea: 'Loop from 1 to 10 and print the number times the loop counter on each line.',
    code: {
      py: 'n = 7\nfor i in range(1, 11):\n    print(n, "x", i, "=", n * i)',
      js: 'const n = 7;\nfor (let i = 1; i <= 10; i++) {\n  console.log(`${n} x ${i} = ${n * i}`);\n}',
      java: 'int n = 7;\nfor (int i = 1; i <= 10; i++) {\n    System.out.println(n + " x " + i + " = " + (n * i));\n}',
    },
  },
  {
    name: 'Average of numbers', match: /\b(average|mean)\b/,
    idea: 'Add all the numbers up, then divide by how many there are.',
    code: {
      py: 'marks = [72, 85, 90, 64]\nprint(sum(marks) / len(marks))',
      js: 'const marks = [72, 85, 90, 64];\nconst total = marks.reduce((a, b) => a + b, 0);\nconsole.log(total / marks.length);',
      java: 'int[] marks = {72, 85, 90, 64};\nint total = 0;\nfor (int m : marks) total += m;\nSystem.out.println((double) total / marks.length);',
    },
  },
  {
    name: 'Counting vowels', match: /\bvowels?\b|count (the )?(letters|characters)/,
    idea: 'Go through the text one letter at a time and add one to a counter whenever the letter is a, e, i, o or u.',
    code: {
      py: 'text = "programming is fun"\ncount = 0\nfor ch in text.lower():\n    if ch in "aeiou":\n        count += 1\nprint(count)',
      js: 'const text = "programming is fun";\nlet count = 0;\nfor (const ch of text.toLowerCase()) {\n  if ("aeiou".includes(ch)) count++;\n}\nconsole.log(count);',
      java: 'String text = "programming is fun";\nint count = 0;\nfor (char ch : text.toLowerCase().toCharArray()) {\n    if ("aeiou".indexOf(ch) >= 0) count++;\n}\nSystem.out.println(count);',
    },
  },
  {
    name: 'Leap years', match: /leap year/,
    idea: 'A year is a leap year if it divides by 4, except years that divide by 100, unless they also divide by 400. So 2024 and 2000 are leap years, 1900 is not.',
    code: {
      py: 'year = 2024\nleap = (year % 4 == 0 and year % 100 != 0) or year % 400 == 0\nprint(leap)',
      js: 'const year = 2024;\nconst leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;\nconsole.log(leap);',
      java: 'int year = 2024;\nboolean leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;\nSystem.out.println(leap);',
    },
  },
  {
    name: 'Temperature conversion', match: /celsius|fahrenheit|temperature/,
    idea: 'To go from Celsius to Fahrenheit, multiply by 9, divide by 5, then add 32. Going back, do the opposite steps in reverse order.',
    code: {
      py: 'c = 30\nf = c * 9 / 5 + 32\nprint(f)  # 86.0',
      js: 'const c = 30;\nconst f = c * 9 / 5 + 32;\nconsole.log(f); // 86',
      java: 'double c = 30;\ndouble f = c * 9 / 5 + 32;\nSystem.out.println(f); // 86.0',
    },
  },
  {
    name: 'Greatest common divisor (GCD/HCF)', match: /\b(gcd|hcf|greatest common|highest common)/,
    idea: 'Euclid’s trick: replace the pair (a, b) with (b, a % b) until b is 0. Whatever a is then, that is the GCD.',
    code: {
      py: 'a, b = 48, 18\nwhile b:\n    a, b = b, a % b\nprint(a)  # 6',
      js: 'let a = 48, b = 18;\nwhile (b) [a, b] = [b, a % b];\nconsole.log(a); // 6',
      java: 'int a = 48, b = 18;\nwhile (b != 0) { int t = a % b; a = b; b = t; }\nSystem.out.println(a); // 6',
    },
  },
  {
    name: 'Armstrong numbers', match: /armstrong/,
    idea: 'An Armstrong number equals the sum of its digits, each raised to the power of how many digits it has. 153 = 1³ + 5³ + 3³.',
    code: {
      py: 'n = 153\ndigits = str(n)\ntotal = sum(int(d) ** len(digits) for d in digits)\nprint(total == n)',
      js: 'const n = 153;\nconst digits = String(n);\nlet total = 0;\nfor (const d of digits) total += Number(d) ** digits.length;\nconsole.log(total === n);',
      java: 'int n = 153;\nString digits = String.valueOf(n);\nint total = 0;\nfor (char d : digits.toCharArray()) total += Math.pow(d - \'0\', digits.length());\nSystem.out.println(total == n);',
    },
  },
  {
    name: 'A simple calculator', match: /calculator/,
    idea: 'Read two numbers and an operator, then use if / else to pick which sum to do.',
    code: {
      py: 'a, op, b = 8, "*", 3\nif op == "+":\n    print(a + b)\nelif op == "-":\n    print(a - b)\nelif op == "*":\n    print(a * b)\nelif op == "/":\n    print(a / b)\nelse:\n    print("Unknown operator")',
      js: 'const a = 8, op = "*", b = 3;\nif (op === "+") console.log(a + b);\nelse if (op === "-") console.log(a - b);\nelse if (op === "*") console.log(a * b);\nelse if (op === "/") console.log(a / b);\nelse console.log("Unknown operator");',
      java: 'int a = 8, b = 3; char op = \'*\';\nswitch (op) {\n    case \'+\': System.out.println(a + b); break;\n    case \'-\': System.out.println(a - b); break;\n    case \'*\': System.out.println(a * b); break;\n    case \'/\': System.out.println(a / b); break;\n    default: System.out.println("Unknown operator");\n}',
    },
  },
  {
    name: 'Random numbers', match: /\brandom\b|dice|guess(ing)? (the )?number/,
    idea: 'A random number is picked by the computer each time the program runs, which is great for games like dice or guess-the-number.',
    code: {
      py: 'import random\ndice = random.randint(1, 6)\nprint("You rolled", dice)',
      js: 'const dice = Math.floor(Math.random() * 6) + 1;\nconsole.log("You rolled", dice);',
      java: 'int dice = (int) (Math.random() * 6) + 1;\nSystem.out.println("You rolled " + dice);',
    },
  },
  {
    name: 'Joining text (strings)', match: /\b(concat(enat(e|ion))?|join (two )?(strings|words)|f-?strings?|format(ting)? (a )?string|template literals?)\b/,
    idea: 'You can glue pieces of text together, or drop values straight into a sentence with a format string.',
    code: {
      py: 'name, score = "Ada", 42\nprint("Hi " + name)\nprint(f"{name} scored {score} points")',
      js: 'const name = "Ada", score = 42;\nconsole.log("Hi " + name);\nconsole.log(`${name} scored ${score} points`);',
      java: 'String name = "Ada"; int score = 42;\nSystem.out.println("Hi " + name);\nSystem.out.println(String.format("%s scored %d points", name, score));',
    },
  },
  {
    name: 'Length, upper and lower case', match: /\b(length of|len\(|how long is|uppercase|upper case|lowercase|lower case|capitali[sz]e)\b/,
    idea: 'Text has built-in tools: its length, and copies of it in UPPER or lower case.',
    code: {
      py: 'word = "Bitborne"\nprint(len(word))      # 8\nprint(word.upper())   # BITBORNE\nprint(word.lower())   # bitborne',
      js: 'const word = "Bitborne";\nconsole.log(word.length);        // 8\nconsole.log(word.toUpperCase()); // BITBORNE\nconsole.log(word.toLowerCase()); // bitborne',
      java: 'String word = "Bitborne";\nSystem.out.println(word.length());      // 8\nSystem.out.println(word.toUpperCase()); // BITBORNE',
    },
  },
  {
    name: 'Handling errors', match: /\btry\b.{0,14}\b(except|catch)\b|\bexceptions?\b|\bhandle (an |the )?errors?\b/,
    idea: 'Wrap risky code in try. If something goes wrong, the program jumps to the except / catch part instead of crashing.',
    code: {
      py: 'try:\n    age = int("ten")\nexcept ValueError:\n    print("That is not a number")',
      js: 'try {\n  JSON.parse("{oops");\n} catch (err) {\n  console.log("That was not valid JSON");\n}',
      java: 'try {\n    int age = Integer.parseInt("ten");\n} catch (NumberFormatException e) {\n    System.out.println("That is not a number");\n}',
    },
  },
  {
    name: 'Star patterns (nested loops)', match: /\b(star patterns?|patterns? of stars|pyramid|triangle|nested loops?)\b/,
    idea: 'An outer loop picks the row; an inner loop (or repeating text) prints that many stars on the row.',
    code: {
      py: 'rows = 4\nfor i in range(1, rows + 1):\n    print("*" * i)',
      js: 'const rows = 4;\nfor (let i = 1; i <= rows; i++) {\n  console.log("*".repeat(i));\n}',
      java: 'int rows = 4;\nfor (int i = 1; i <= rows; i++) {\n    for (int j = 0; j < i; j++) System.out.print("*");\n    System.out.println();\n}',
    },
  },
  {
    name: 'True and false (booleans)', match: /\b(booleans?|true or false|true and false|and\/or|logical operators?)\b/,
    idea: 'A boolean is either true or false. Combine them with and (both must be true), or (at least one) and not (flips it).',
    code: {
      py: 'sunny, warm = True, False\nprint(sunny and warm)  # False\nprint(sunny or warm)   # True\nprint(not sunny)       # False',
      js: 'const sunny = true, warm = false;\nconsole.log(sunny && warm); // false\nconsole.log(sunny || warm); // true\nconsole.log(!sunny);        // false',
      java: 'boolean sunny = true, warm = false;\nSystem.out.println(sunny && warm); // false\nSystem.out.println(sunny || warm); // true',
    },
  },
  {
    name: 'Fixing common errors', match: /\b(syntax ?error|indentation ?error|name ?error|type ?error|undefined is not|is not defined|unexpected (token|indent|eof)|nullpointer)/,
    idea: 'SyntaxError: something is typed wrong (a missing bracket, quote or colon). IndentationError: the spaces at the start of a line don’t line up. NameError / "is not defined": a variable or function name is misspelled or used before it was made. TypeError: mixing types, like adding text to a number (turn one into the other first). Read the line number in the error and look just above it too.',
  },
  {
    name: 'Loops', match: /\b(loops?|for loop|while loop|iterat)/, basic: true,
    idea: 'A loop repeats code. Use a for loop when you know how many times (or want each item of a list), and a while loop to keep going until a condition becomes false.',
    code: {
      py: 'for i in range(3):\n    print("Ahoy", i)\n\ncount = 3\nwhile count > 0:\n    print(count)\n    count -= 1',
      js: 'for (let i = 0; i < 3; i++) console.log("Ahoy", i);\n\nlet count = 3;\nwhile (count > 0) { console.log(count); count--; }',
      java: 'for (int i = 0; i < 3; i++) System.out.println("Ahoy " + i);\n\nint count = 3;\nwhile (count > 0) { System.out.println(count); count--; }',
    },
  },
  {
    name: 'Variables', match: /\bvariables?\b/, basic: true,
    idea: 'A variable is a labelled box that holds a value. You can read it, and put a new value in it later.',
    code: { py: 'gold = 10\ngold = gold + 5\nprint(gold)  # 15', js: 'let gold = 10;\ngold = gold + 5;\nconsole.log(gold); // 15', java: 'int gold = 10;\ngold = gold + 5;\nSystem.out.println(gold); // 15' },
  },
  {
    name: 'Functions', match: /\b(functions?|methods?|def\b)/, basic: true,
    idea: 'A function is a named, reusable recipe. You give it inputs (parameters), it does its steps, and it can hand back a result with return.',
    code: { py: 'def greet(name):\n    return "Ahoy, " + name\n\nprint(greet("Sam"))', js: 'function greet(name) {\n  return "Ahoy, " + name;\n}\nconsole.log(greet("Sam"));', java: 'static String greet(String name) {\n    return "Ahoy, " + name;\n}' },
  },
  {
    name: 'If / else', match: /\b(if ?\/? ?else|if statements?|conditions?|conditionals?)\b/, basic: true,
    idea: 'if runs code only when a condition is true; else runs when it’s false; elif / else if checks more conditions in order.',
    code: { py: 'age = 12\nif age >= 13:\n    print("teen")\nelse:\n    print("kid")', js: 'const age = 12;\nif (age >= 13) console.log("teen");\nelse console.log("kid");', java: 'int age = 12;\nif (age >= 13) System.out.println("teen");\nelse System.out.println("kid");' },
  },
  {
    name: 'Lists and arrays', match: /\b(lists?|arrays?)\b/, basic: true,
    idea: 'A list (array) keeps many values in order. Positions start at 0, so the first item is [0].',
    code: { py: 'loot = ["coin", "gem", "map"]\nprint(loot[0])     # coin\nloot.append("key")\nprint(len(loot))   # 4', js: 'const loot = ["coin", "gem", "map"];\nconsole.log(loot[0]);   // coin\nloot.push("key");\nconsole.log(loot.length); // 4', java: 'String[] loot = {"coin", "gem", "map"};\nSystem.out.println(loot[0]);     // coin\nSystem.out.println(loot.length); // 3' },
  },
  {
    name: 'Dictionaries and objects', match: /\b(dict(ionar(y|ies))?|objects?|hash ?maps?|key.?value)\b/, basic: true,
    idea: 'A dictionary (object, map) stores values by name instead of by position: look things up with a key.',
    code: { py: 'pirate = {"name": "Patch", "gold": 50}\nprint(pirate["gold"])', js: 'const pirate = { name: "Patch", gold: 50 };\nconsole.log(pirate.gold);', java: 'Map<String, Integer> gold = new HashMap<>();\ngold.put("Patch", 50);\nSystem.out.println(gold.get("Patch"));' },
  },
  {
    name: 'Classes', match: /\b(class(es)?|oop|object.oriented)\b/, basic: true,
    idea: 'A class is a blueprint; objects are things built from it. The class lists the data each object holds and the things it can do (methods).',
    code: { py: 'class Ship:\n    def __init__(self, name):\n        self.name = name\n    def sail(self):\n        print(self.name, "sets sail!")\n\nShip("Pearl").sail()', js: 'class Ship {\n  constructor(name) { this.name = name; }\n  sail() { console.log(this.name, "sets sail!"); }\n}\nnew Ship("Pearl").sail();', java: 'class Ship {\n    String name;\n    Ship(String name) { this.name = name; }\n    void sail() { System.out.println(name + " sets sail!"); }\n}' },
  },
];

const codeKey = (lang: Language | null): keyof Code => (lang === 'js' || lang === 'html' || lang === 'css' ? 'js' : lang === 'java' || lang === 'c' || lang === 'cpp' ? 'java' : 'py');
const label: Record<keyof Code, string> = { py: 'Python', js: 'JavaScript', java: 'Java' };

/** True when only broad notes ("Functions", "Loops") match, not one written for this exact question. */
export function onlyBasicConcepts(text: string): boolean {
  return !CONCEPTS.some(c => !c.basic && c.match.test(text));
}

/** Explanations for every concept the message asks about (up to three), or null if none match. */
export function explainConcepts(text: string, lang: Language | null): string | null {
  const all = CONCEPTS.filter(c => c.match.test(text));
  const specific = all.filter(c => !c.basic);
  const hits = (specific.length ? specific : all).slice(0, 3);
  if (!hits.length) return null;
  const asked: Language | null = /\bpython\b/i.test(text) ? 'python' : /\b(javascript|js)\b/i.test(text) ? 'js'
    : /\bc\+\+|\bcpp\b/i.test(text) ? 'cpp' : /\bjava\b/i.test(text) ? 'java' : /\bc\b(?!\+)/.test(text) && /\bin c\b/i.test(text) ? 'c' : null;
  if (asked) lang = asked;
  const k = codeKey(lang);
  const note = lang === 'c' || lang === 'cpp' ? ' (C and C++ look very similar)' : '';
  return hits.map(c => `${c.name}\n${c.idea}${c.code ? `\n\nIn ${label[k]}${note}:\n\`\`\`\n${c.code[k]}\n\`\`\`` : ''}`).join('\n\n');
}
