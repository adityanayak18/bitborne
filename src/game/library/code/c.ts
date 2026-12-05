import type { Example } from '../types.ts';

/** C examples: complete programs. C has no classes, exceptions or built-in maps, so those show the C way. */
export const C: Record<string, Example> = {
  program: {
    code: '#include <stdio.h>\n\nint main(void) {          /* the program starts here */\n    printf("Step 1: wake up\\n");\n    printf("Step 2: brush teeth\\n");\n    printf("Step 3: write code!\\n");\n    return 0;             /* 0 means "finished fine" */\n}',
    output: 'Step 1: wake up\nStep 2: brush teeth\nStep 3: write code!',
  },
  output: {
    code: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, world!\\n");     /* \\n starts a new line */\n    printf("%d\\n", 42);            /* %d is filled with a whole number */\n    printf("Coins: %d\\n", 15);\n    printf("%s has %.1f stars\\n", "Sam", 4.5);  /* %s text, %f decimal */\n    return 0;\n}',
    output: 'Hello, world!\n42\nCoins: 15\nSam has 4.5 stars',
  },
  comments: {
    code: '#include <stdio.h>\n\nint main(void) {\n    // This line is a comment: C skips it\n    printf("Comments are for humans\\n"); /* so is this */\n    /* A comment\n       over several lines */\n    return 0;\n}',
    output: 'Comments are for humans',
  },
  variables: {
    code: '#include <stdio.h>\n\nint main(void) {\n    int score = 0;           /* type, name, value */\n    char name[] = "Sam";     /* text is an array of characters */\n    printf("%s has %d points\\n", name, score);\n\n    score = score + 10;\n    score += 5;\n    printf("%s now has %d points\\n", name, score);\n    return 0;\n}',
    output: 'Sam has 0 points\nSam now has 15 points',
  },
  types: {
    code: '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int age = 12;            /* whole number */\n    double height = 1.45;    /* decimal */\n    char grade = \'A\';        /* one character */\n    int isPlayer = 1;        /* C uses 1 for true, 0 for false */\n\n    printf("%d %.2f %c %d\\n", age, height, grade, isPlayer);\n    printf("%d\\n", atoi("5") + 5);    /* text to number */\n    printf("%d\\n", 7 / 2);           /* int / int gives an int */\n    printf("%.1f\\n", 7 / 2.0);       /* a decimal gives 3.5 */\n    return 0;\n}',
    output: '12 1.45 A 1\n10\n3\n3.5',
  },
  input: {
    code: '#include <stdio.h>\n\nint main(void) {\n    char name[50];\n    int age;\n    printf("What is your name? ");\n    scanf("%49s", name);          /* reads one word */\n    printf("How old are you? ");\n    scanf("%d", &age);            /* & gives scanf the address of age */\n    printf("Hi %s!\\n", name);\n    printf("Next year you will be %d\\n", age + 1);\n    return 0;\n}',
    stdin: 'Sam\n11',
    output: 'What is your name? How old are you? Hi Sam!\nNext year you will be 12',
    note: 'The answers typed here were Sam and 11.',
  },
  maths: {
    code: '#include <stdio.h>\n\nint main(void) {\n    printf("%d %d %d\\n", 7 + 3, 7 - 3, 7 * 3);\n    printf("%d\\n", 7 / 2);       /* whole-number division */\n    printf("%.1f\\n", 7.0 / 2);   /* decimal division */\n    printf("%d\\n", 7 % 3);       /* remainder */\n    printf("%d %d\\n", 2 + 3 * 4, (2 + 3) * 4);\n\n    int n = 10;\n    printf("%d is even? %s\\n", n, n % 2 == 0 ? "yes" : "no");\n    return 0;\n}',
    output: '10 4 21\n3\n3.5\n1\n14 20\n10 is even? yes',
  },
  strings: {
    code: '#include <stdio.h>\n#include <string.h>\n#include <ctype.h>\n\nint main(void) {\n    char word[] = "Hello";\n    int len = strlen(word);\n    printf("%d\\n", len);\n    printf("%c %c\\n", word[0], word[len - 1]);\n\n    for (int i = 0; i < len; i++) printf("%c", toupper(word[i]));\n    printf("\\n");\n\n    for (int i = len - 1; i >= 0; i--) printf("%c", word[i]);  /* reversed */\n    printf("\\n");\n\n    printf("%d\\n", strcmp(word, "Hello") == 0);  /* compare with strcmp */\n    return 0;\n}',
    output: '5\nH o\nHELLO\nolleH\n1',
  },
  booleans: {
    code: '#include <stdio.h>\n#include <stdbool.h>\n\nint main(void) {\n    int coins = 50;\n    printf("%d\\n", coins > 30);     /* 1 means true */\n    printf("%d\\n", coins == 40);    /* 0 means false */\n    printf("%d\\n", coins != 40);\n\n    bool hasTicket = true;\n    bool tallEnough = false;\n    printf("%d\\n", hasTicket && tallEnough);\n    printf("%d\\n", hasTicket || tallEnough);\n    printf("%d\\n", !hasTicket);\n    return 0;\n}',
    output: '1\n0\n1\n0\n1\n0',
  },
  ifelse: {
    code: '#include <stdio.h>\n\nint main(void) {\n    int marks = 72;\n    if (marks >= 90) {\n        printf("Grade A\\n");\n    } else if (marks >= 70) {\n        printf("Grade B\\n");\n    } else if (marks >= 50) {\n        printf("Grade C\\n");\n    } else {\n        printf("Keep practising!\\n");\n    }\n\n    int health = 0;\n    if (health <= 0) printf("Game over\\n");\n    return 0;\n}',
    output: 'Grade B\nGame over',
  },
  switch: {
    code: '#include <stdio.h>\n\nint main(void) {\n    int choices[] = {1, 3, 9};\n    for (int i = 0; i < 3; i++) {\n        int c = choices[i];\n        printf("%d -> ", c);\n        switch (c) {\n            case 1:  printf("Start game\\n"); break;\n            case 2:  printf("Settings\\n"); break;\n            case 3:  printf("Quit\\n"); break;\n            default: printf("Not an option\\n");\n        }\n    }\n    return 0;\n}',
    output: '1 -> Start game\n3 -> Quit\n9 -> Not an option',
  },
  forloop: {
    code: '#include <stdio.h>\n\nint main(void) {\n    for (int i = 0; i < 5; i++) {\n        printf("Push-up %d\\n", i + 1);\n    }\n\n    const char *fruits[] = {"apple", "mango", "kiwi"};\n    for (int i = 0; i < 3; i++) {\n        printf("I like %s\\n", fruits[i]);\n    }\n\n    for (int n = 2; n < 11; n += 4) printf("%d\\n", n);\n    return 0;\n}',
    output: 'Push-up 1\nPush-up 2\nPush-up 3\nPush-up 4\nPush-up 5\nI like apple\nI like mango\nI like kiwi\n2\n6\n10',
  },
  whileloop: {
    code: '#include <stdio.h>\n\nint main(void) {\n    int fuel = 3;\n    while (fuel > 0) {\n        printf("Flying... fuel left: %d\\n", fuel);\n        fuel--;\n    }\n    printf("Out of fuel, landing!\\n");\n\n    int n = 1;\n    while (n < 100) n *= 2;\n    printf("First power of 2 over 100: %d\\n", n);\n    return 0;\n}',
    output: 'Flying... fuel left: 3\nFlying... fuel left: 2\nFlying... fuel left: 1\nOut of fuel, landing!\nFirst power of 2 over 100: 128',
  },
  breakcontinue: {
    code: '#include <stdio.h>\n\nint main(void) {\n    for (int n = 1; n < 10; n++) {\n        if (n % 2 == 0) continue;   /* skip even numbers */\n        if (n > 7) break;           /* stop completely */\n        printf("%d\\n", n);\n    }\n    printf("Done\\n");\n    return 0;\n}',
    output: '1\n3\n5\n7\nDone',
  },
  nested: {
    code: '#include <stdio.h>\n\nint main(void) {\n    for (int row = 1; row <= 3; row++) {\n        for (int col = 0; col < row; col++) printf("*");\n        printf("\\n");\n    }\n\n    for (int a = 1; a <= 2; a++) {\n        for (int b = 1; b <= 3; b++) {\n            printf("%d x %d = %d\\n", a, b, a * b);\n        }\n    }\n    return 0;\n}',
    output: '*\n**\n***\n1 x 1 = 1\n1 x 2 = 2\n1 x 3 = 3\n2 x 1 = 2\n2 x 2 = 4\n2 x 3 = 6',
  },
  lists: {
    code: '#include <stdio.h>\n\nint main(void) {\n    int scores[] = {40, 75, 90};               /* fixed size: 3 */\n    int count = sizeof scores / sizeof scores[0];\n    printf("%d\\n", scores[0]);\n    printf("%d\\n", count);\n\n    scores[1] = 80;\n    int total = 0, highest = scores[0];\n    for (int i = 0; i < count; i++) {\n        total += scores[i];\n        if (scores[i] > highest) highest = scores[i];\n    }\n    printf("Total: %d Highest: %d\\n", total, highest);\n    return 0;\n}',
    output: '40\n3\nTotal: 210 Highest: 90',
  },
  maps: {
    code: '#include <stdio.h>\n#include <string.h>\n\n/* C has no built-in dictionary, so we keep key-value pairs in an array of structs */\nstruct Item { const char *name; int price; };\n\nint priceOf(struct Item items[], int n, const char *name) {\n    for (int i = 0; i < n; i++) {\n        if (strcmp(items[i].name, name) == 0) return items[i].price;\n    }\n    return -1;   /* not found */\n}\n\nint main(void) {\n    struct Item prices[] = { {"apple", 3}, {"bread", 5}, {"milk", 4} };\n    printf("%d\\n", priceOf(prices, 3, "apple"));\n    prices[0].price = 2;\n    for (int i = 0; i < 3; i++) printf("%s costs %d\\n", prices[i].name, prices[i].price);\n    printf("%d\\n", priceOf(prices, 3, "cake"));\n    return 0;\n}',
    output: '3\napple costs 2\nbread costs 5\nmilk costs 4\n-1',
  },
  functions: {
    code: '#include <stdio.h>\n\nvoid greet(void) {        /* void: gives nothing back */\n    printf("Welcome, adventurer!\\n");\n    printf("Your quest begins.\\n");\n}\n\nint main(void) {\n    greet();\n    greet();\n    return 0;\n}',
    output: 'Welcome, adventurer!\nYour quest begins.\nWelcome, adventurer!\nYour quest begins.',
  },
  params: {
    code: '#include <stdio.h>\n\nint area(int width, int height) {\n    return width * height;\n}\n\nint isEven(int n) {\n    return n % 2 == 0;\n}\n\nint main(void) {\n    int room = area(4, 3);\n    printf("Room area: %d\\n", room);\n    printf("Two rooms: %d\\n", area(4, 3) + area(2, 5));\n    printf("%d %d\\n", isEven(10), isEven(7));\n    return 0;\n}',
    output: 'Room area: 12\nTwo rooms: 22\n1 0',
  },
  scope: {
    code: '#include <stdio.h>\n\nint level = 1;                 /* global: seen by every function */\n\nvoid play(void) {\n    int bonus = 50;            /* local: only inside play() */\n    printf("Level %d bonus %d\\n", level, bonus);\n}\n\nint main(void) {\n    play();\n    level++;\n    play();\n    /* printf("%d", bonus); would not compile: bonus is local to play() */\n    return 0;\n}',
    output: 'Level 1 bonus 50\nLevel 2 bonus 50',
  },
  recursion: {
    code: '#include <stdio.h>\n\nlong factorial(int n) {\n    if (n <= 1) return 1;            /* base case */\n    return n * factorial(n - 1);     /* smaller problem */\n}\n\nvoid countdown(int n) {\n    if (n == 0) {\n        printf("Lift off!\\n");\n        return;\n    }\n    printf("%d\\n", n);\n    countdown(n - 1);\n}\n\nint main(void) {\n    printf("%ld\\n", factorial(5));\n    countdown(3);\n    return 0;\n}',
    output: '120\n3\n2\n1\nLift off!',
  },
  classes: {
    code: '#include <stdio.h>\n\n/* C has no classes: a struct groups the data, and functions work on it */\nstruct Dog {\n    const char *name;\n    int age;\n};\n\nvoid bark(struct Dog d) {\n    printf("%s says woof!\\n", d.name);\n}\n\nvoid birthday(struct Dog *d) {   /* a pointer, so we change the real dog */\n    d->age++;\n}\n\nint main(void) {\n    struct Dog rex = {"Rex", 3};\n    struct Dog buddy = {"Buddy", 5};\n    bark(rex);\n    bark(buddy);\n    birthday(&rex);\n    printf("%s is now %d\\n", rex.name, rex.age);\n    return 0;\n}',
    output: 'Rex says woof!\nBuddy says woof!\nRex is now 4',
    note: 'C has no classes. A struct plus functions is the C way, and C++ adds real classes on top of it.',
  },
  errors: {
    code: '#include <stdio.h>\n\n/* C has no exceptions: a function returns a code, and the caller checks it */\nint safeDivide(int a, int b, int *result) {\n    if (b == 0) return -1;     /* -1 means "something went wrong" */\n    *result = a / b;\n    return 0;                  /* 0 means "all good" */\n}\n\nint main(void) {\n    int answer;\n    if (safeDivide(10, 2, &answer) == 0) printf("%d\\n", answer);\n    if (safeDivide(10, 0, &answer) != 0) printf("You can\'t divide by zero!\\n");\n\n    FILE *f = fopen("missing.txt", "r");\n    if (f == NULL) printf("Could not open the file\\n");\n    else fclose(f);\n    return 0;\n}',
    output: '5\nYou can\'t divide by zero!\nCould not open the file',
  },
  searching: {
    code: '#include <stdio.h>\n\nint linearSearch(int items[], int n, int target) {\n    for (int i = 0; i < n; i++) {\n        if (items[i] == target) return i;\n    }\n    return -1;\n}\n\nint binarySearch(int items[], int n, int target) {  /* items must be sorted */\n    int low = 0, high = n - 1;\n    while (low <= high) {\n        int mid = (low + high) / 2;\n        if (items[mid] == target) return mid;\n        if (items[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}\n\nint main(void) {\n    int nums[] = {3, 8, 12, 19, 25, 31};\n    printf("%d\\n", linearSearch(nums, 6, 19));\n    printf("%d\\n", binarySearch(nums, 6, 25));\n    printf("%d\\n", binarySearch(nums, 6, 7));\n    return 0;\n}',
    output: '3\n4\n-1',
  },
  sorting: {
    code: '#include <stdio.h>\n\nvoid bubbleSort(int a[], int n) {\n    for (int i = 0; i < n - 1; i++) {\n        for (int j = 0; j < n - 1 - i; j++) {\n            if (a[j] > a[j + 1]) {\n                int tmp = a[j];      /* swap using a spare box */\n                a[j] = a[j + 1];\n                a[j + 1] = tmp;\n            }\n        }\n    }\n}\n\nint main(void) {\n    int nums[] = {5, 2, 9, 1, 7};\n    bubbleSort(nums, 5);\n    for (int i = 0; i < 5; i++) printf("%d ", nums[i]);\n    printf("\\n");\n    return 0;\n}',
    output: '1 2 5 7 9 ',
  },
  bigo: {
    code: '#include <stdio.h>\n\nint main(void) {\n    int sizes[] = {10, 100};\n    for (int s = 0; s < 2; s++) {\n        int n = sizes[s];\n        int linear = 0, quadratic = 0;\n        for (int i = 0; i < n; i++) linear++;                 /* O(n) */\n        for (int i = 0; i < n; i++)\n            for (int j = 0; j < n; j++) quadratic++;          /* O(n^2) */\n        printf("%d items -> 1, %d, %d\\n", n, linear, quadratic);\n    }\n    return 0;\n}',
    output: '10 items -> 1, 10, 100\n100 items -> 1, 100, 10000',
  },
  pointers: {
    code: '#include <stdio.h>\n\nvoid swap(int *a, int *b) {   /* gets addresses, so it can change the originals */\n    int tmp = *a;\n    *a = *b;\n    *b = tmp;\n}\n\nint main(void) {\n    int x = 5;\n    int *p = &x;               /* p holds the address of x */\n    printf("x = %d\\n", x);\n    printf("*p = %d\\n", *p);  /* the value at that address */\n    *p = 20;                   /* changes x itself */\n    printf("x = %d\\n", x);\n\n    int a = 1, b = 2;\n    swap(&a, &b);\n    printf("a = %d, b = %d\\n", a, b);\n    return 0;\n}',
    output: 'x = 5\n*p = 5\nx = 20\na = 2, b = 1',
  },
  dynamic: {
    code: '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n = 5;\n    int *squares = malloc(n * sizeof(int));   /* borrow memory for 5 ints */\n    if (squares == NULL) return 1;            /* always check it worked */\n\n    for (int i = 0; i < n; i++) squares[i] = (i + 1) * (i + 1);\n    for (int i = 0; i < n; i++) printf("%d ", squares[i]);\n    printf("\\n");\n\n    free(squares);                            /* give it back */\n    return 0;\n}',
    output: '1 4 9 16 25 ',
  },
};
