import type { Growth } from '../kit.ts';
import { lines, quiz, slide, spot, tokens } from '../kit.ts';

// ─────────────────────── C Intermediate ───────────────────────

export const cIntermediateGrowth: Growth = {
  days: [
    {
      lesson: [
        slide('An array is a row of same-type values in one block of memory. Its size is fixed when you create it.', { kind: 'list', name: 'int a[4]', items: ['3', '1', '4', '1'] }, 'int a[4] = {3, 1, 4, 1};'),
        slide('C never checks positions. a[4] on a 4-item array reads memory that is not yours: a silent, dangerous bug.', { kind: 'boxes', boxes: [['a[0]…a[3]', 'yours'], ['a[4]', 'someone else’s memory']] }),
        slide('sizeof(a) / sizeof(a[0]) gives the number of items, but only where the array was declared.'),
      ],
      more: [
        quiz('Partly filled', 'What is a[3]?', 'int a[5] = {1, 2};', ['2', '0', 'garbage', 'error'], 1, 'Missing values in an initialiser become 0.'),
        quiz('Count', 'What does this print?', 'int a[6];\nprintf("%zu\\n", sizeof(a) / sizeof(a[0]));', ['4', '6', '24', '1'], 1, 'Total bytes divided by bytes per item.'),
        quiz('Biggest', 'What does this print?', 'int a[] = {4, 9, 2};\nint m = a[0];\nfor (int i = 1; i < 3; i++) if (a[i] > m) m = a[i];\nprintf("%d\\n", m);', ['4', '9', '2', '15'], 1, 'The largest value.'),
        tokens('Declare', 'Make an array of 10 doubles called temps.', ['double', 'temps[10]', ';'], ['temps(10)', 'double[10]'], 'Type, name, size in brackets.'),
        spot('Reading past the end', 'Tap the line that reads outside the array.', 'int a[3] = {1, 2, 3};\nint s = 0;\nfor (int i = 0; i <= 3; i++) s += a[i];', 3, 'Use i < 3.'),
        lines('Reverse print', 'Print the 5 items from last to first.', ['for (int i = 4; i >= 0; i--) {', '    printf("%d\\n", a[i]);', '}'], ['for (int i = 5; i > 0; i--) {'], 'Positions 4 down to 0.'),
        quiz('Average', 'What does this print?', 'int a[] = {2, 4, 6};\nprintf("%d\\n", (a[0] + a[1] + a[2]) / 3);', ['4', '12', '4.0', '3'], 0, '12 / 3.'),
      ],
    },
    {
      lesson: [
        slide('A C string is an array of chars ending with a hidden zero character, \\0. That zero marks the end.', { kind: 'list', name: 'char s[] = "cat"', items: ["'c'", "'a'", "'t'", "'\\0'"] }),
        slide('string.h has helpers: strlen counts characters (not the zero), strcpy copies, strcmp compares, strcat joins.', { kind: 'boxes', boxes: [['strlen("cat")', '3'], ['strcmp("a", "a")', '0 (equal)'], ['sizeof("cat")', '4']] }),
        slide('Never compare strings with ==: that compares addresses. Use strcmp(a, b) == 0.'),
      ],
      more: [
        quiz('strlen', 'What does strlen("hello") return?', undefined, ['4', '5', '6', 'hello'], 1, 'Five characters; the \\0 is not counted.'),
        quiz('sizeof string', 'What is sizeof("hi")?', undefined, ['2', '3', '4', '8'], 1, 'h, i, and the \\0.'),
        quiz('Equal', 'What does strcmp return for equal strings?', undefined, ['1', '0', '-1', 'true'], 1, '0 means equal.'),
        tokens('Copy', 'Copy src into dst.', ['strcpy(', 'dst', ',', 'src', ');'], ['dst = src;', 'copy('], 'Destination first.'),
        spot('Too small', 'Tap the line whose array is too small for "hello".', 'char a[6] = "hello";\nchar b[5] = "hello";', 2, '"hello" needs 6 bytes including \\0.'),
        lines('Count a letter', 'Count the a characters in s.', ['int n = 0;', 'for (int i = 0; s[i] != \'\\0\'; i++)', '    if (s[i] == \'a\') n++;'], ['for (int i = 0; i < 100; i++)'], 'Stop at the zero.'),
        quiz('First char', 'What does this print?', 'char s[] = "Zed";\nprintf("%c\\n", s[0]);', ['Z', 'Zed', 'e', '90'], 0, '%c prints one char.'),
      ],
    },
    {
      lesson: [
        slide('C passes arguments BY VALUE: the function gets copies. Changing a parameter does not change the caller’s variable.', {
          kind: 'trace', code: 'void add1(int n) { n++; }\nint main(void) {\n    int x = 5;\n    add1(x);\n    printf("%d\\n", x);\n}',
          steps: [{ line: 3, vars: [['x', '5']] }, { line: 1, vars: [['x', '5'], ['n', '6']], note: 'Only the copy changes.' }, { line: 5, vars: [['x', '5']], out: '5' }],
        }),
        slide('A function must be declared before it is used. A prototype at the top tells the compiler its shape.', undefined, 'int square(int n);   // prototype\nint main(void) { printf("%d\\n", square(3)); }\nint square(int n) { return n * n; }'),
        slide('Arrays are the exception: a function receives the array’s address, so it CAN change the items.'),
      ],
      more: [
        quiz('Copy', 'What does this print?', 'void zero(int n) { n = 0; }\n// main:\nint a = 7;\nzero(a);\nprintf("%d\\n", a);', ['0', '7', 'garbage', 'error'], 1, 'zero got a copy.'),
        quiz('Array param', 'What does this print?', 'void zero(int a[]) { a[0] = 0; }\n// main:\nint v[2] = {5, 6};\nzero(v);\nprintf("%d\\n", v[0]);', ['5', '0', '6', 'error'], 1, 'Arrays are passed by address.'),
        quiz('Prototype', 'What is a prototype?', undefined, ['A first draft', 'A declaration of a function’s name, return type and parameters', 'A macro', 'A test'], 1, 'It ends with a semicolon, no body.'),
        tokens('Prototype', 'Declare max2 taking two ints and returning an int.', ['int', 'max2(int a, int b)', ';'], ['{ }', 'void'], 'No body, just a semicolon.'),
        spot('Used before declared', 'Tap the line the compiler complains about.', 'int main(void) {\n    printf("%d\\n", triple(3));\n}\nint triple(int n) { return 3 * n; }', 2, 'triple is used before any declaration. Add a prototype above main.'),
        lines('Max of two', 'Write max2.', ['int max2(int a, int b) {', '    return a > b ? a : b;', '}'], ['    return a < b ? a : b;'], 'The ternary picks the bigger.'),
        quiz('Ternary', 'What does this print?', 'int x = 4;\nprintf("%s\\n", x % 2 == 0 ? "even" : "odd");', ['even', 'odd', '0', '4'], 0, '4 is even.'),
      ],
    },
  ],
  added: [
    {
      title: 'Recursion',
      lesson: [
        slide('A recursive function calls itself on a smaller problem until it reaches a base case it can answer directly.', undefined, 'int fact(int n) {\n    if (n <= 1) return 1;\n    return n * fact(n - 1);\n}'),
        slide('Each call waits for the smaller call, then finishes its own work.', {
          kind: 'trace', code: 'int sum(int n) {\n    if (n == 0) return 0;\n    return n + sum(n - 1);\n}\n// sum(3)',
          steps: [{ line: 3, vars: [['n', '3']], note: '3 + sum(2)' }, { line: 3, vars: [['n', '2']], note: '2 + sum(1)' }, { line: 3, vars: [['n', '1']], note: '1 + sum(0)' }, { line: 2, vars: [['n', '0']], note: 'base case: 0 → total 6' }],
        }),
        slide('Without a base case it never stops, and the program crashes with a stack overflow.'),
      ],
      tasks: [
        quiz('fact', 'What does fact(5) return?', 'int fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }', ['25', '120', '15', '5'], 1, '5 × 4 × 3 × 2 × 1.'),
        quiz('sum', 'What does s(4) return?', 'int s(int n) { return n == 0 ? 0 : n + s(n - 1); }', ['4', '10', '24', '6'], 1, '4 + 3 + 2 + 1.'),
        quiz('Power', 'What does p(3, 3) return?', 'int p(int b, int e) { return e == 0 ? 1 : b * p(b, e - 1); }', ['9', '27', '6', '81'], 1, '3³.'),
        quiz('Base case', 'What is the base case for?', undefined, ['Speed', 'Stopping the recursion', 'Printing', 'Memory'], 1, 'The smallest case, answered directly.'),
        quiz('Digits', 'What does d(4071) return?', 'int d(int n) { return n < 10 ? 1 : 1 + d(n / 10); }', ['3', '4', '5', '7'], 1, 'Four digits.'),
        spot('Never stops', 'Tap the line that makes this recurse forever.', 'int down(int n) {\n    if (n == 0) return 0;\n    return down(n + 1);\n}', 3, 'n grows away from 0. Use n - 1.'),
        spot('No base case', 'Tap where the base case is missing.', 'int fib(int n) {\n    return fib(n - 1) + fib(n - 2);\n}', 2, 'It needs: if (n < 2) return n;'),
        lines('fib', 'Write fib recursively.', ['int fib(int n) {', '    if (n < 2) return n;', '    return fib(n - 1) + fib(n - 2);', '}'], ['    return fib(n) + 1;'], 'Base case first.'),
        tokens('Recursive call', 'Return n times fact of n minus one.', ['return', 'n * fact(n - 1)', ';'], ['fact(n)', 'n * fact(n + 1)'], 'Smaller each time.'),
        quiz('fib(6)', 'What does fib(6) return (fib(0)=0, fib(1)=1)?', undefined, ['5', '8', '13', '6'], 1, '0,1,1,2,3,5,8.'),
      ],
    },
    {
      title: 'Two-dimensional arrays',
      lesson: [
        slide('A 2D array is a grid: rows and columns. grid[row][col] picks one cell.', { kind: 'boxes', boxes: [['grid[0][0]', '1'], ['grid[0][1]', '2'], ['grid[1][0]', '3'], ['grid[1][1]', '4']] }, 'int grid[2][2] = {{1, 2}, {3, 4}};'),
        slide('Two nested loops visit every cell: the outer one picks the row, the inner one the column.', { kind: 'loop', counter: 'r', values: ['0', '1'], body: 'row {r}: col 0, col 1' }),
        slide('Game boards, images and spreadsheets are all 2D arrays.'),
      ],
      tasks: [
        quiz('Pick a cell', 'What does this print?', 'int g[2][3] = {{1, 2, 3}, {4, 5, 6}};\nprintf("%d\\n", g[1][2]);', ['2', '5', '6', '3'], 2, 'Row 1, column 2.'),
        quiz('Rows', 'int g[3][5] has how many rows?', undefined, ['3', '5', '15', '8'], 0, 'The first number is rows.'),
        quiz('Cells', 'How many cells does int g[3][5] have?', undefined, ['8', '15', '35', '53'], 1, '3 × 5.'),
        quiz('Sum all', 'What does this print?', 'int g[2][2] = {{1, 2}, {3, 4}};\nint s = 0;\nfor (int r = 0; r < 2; r++)\n    for (int c = 0; c < 2; c++) s += g[r][c];\nprintf("%d\\n", s);', ['4', '10', '24', '7'], 1, '1 + 2 + 3 + 4.'),
        quiz('Diagonal', 'What does this print?', 'int g[3][3] = {{1,2,3},{4,5,6},{7,8,9}};\nprintf("%d\\n", g[0][0] + g[1][1] + g[2][2]);', ['15', '12', '18', '45'], 0, '1 + 5 + 9.'),
        spot('Swapped bounds', 'This reads outside a 2×3 grid. Tap the line.', 'int g[2][3];\nfor (int r = 0; r < 3; r++)\n    for (int c = 0; c < 2; c++) g[r][c] = 0;', 2, 'Rows go to 2, not 3 (and columns to 3).'),
        lines('Print a grid', 'Print each row on its own line.', ['for (int r = 0; r < 2; r++) {', '    for (int c = 0; c < 3; c++) printf("%d ", g[r][c]);', '    printf("\\n");', '}'], ['    printf("%d\\n", g[r]);'], 'New line after each row.'),
        tokens('Declare a board', 'Make a 3×3 char board.', ['char', 'board[3][3]', ';'], ['board[9][9]', 'board(3,3)'], 'Rows then columns.'),
        quiz('Row sum', 'What does this print?', 'int g[2][3] = {{1, 1, 1}, {2, 2, 2}};\nint s = 0;\nfor (int c = 0; c < 3; c++) s += g[1][c];\nprintf("%d\\n", s);', ['3', '6', '9', '2'], 1, 'Row 1: 2 + 2 + 2.'),
        spot('Wrong order', 'Tap the line that indexes column first by mistake.', 'int g[2][4];\nint row = 1, col = 3;\ng[col][row] = 7;', 3, 'It should be g[row][col].'),
      ],
    },
    {
      title: 'Sorting and searching',
      lesson: [
        slide('Bubble sort walks the array again and again, swapping neighbours that are in the wrong order.', {
          kind: 'trace', code: 'int a[3] = {3, 1, 2};\n// compare 3,1: swap\n// compare 3,2: swap\n// now {1, 2, 3}',
          steps: [{ line: 1, vars: [['a', '{3,1,2}']] }, { line: 2, vars: [['a', '{1,3,2}']] }, { line: 3, vars: [['a', '{1,2,3}']] }, { line: 4, vars: [['a', '{1,2,3}']], note: 'Sorted.' }],
        }),
        slide('Swapping needs a temporary variable, or the first value is lost.', undefined, 'int t = a[i];\na[i] = a[i + 1];\na[i + 1] = t;'),
        slide('Binary search finds a value in a SORTED array by halving the search area each step.'),
      ],
      tasks: [
        quiz('Swap', 'Why use a temporary variable to swap?', undefined, ['Speed', 'Otherwise one value is overwritten and lost', 'C requires three lines', 'It is not needed'], 1, 'a = b destroys a’s old value.'),
        quiz('Bubble cost', 'Bubble sort on n items takes about…', undefined, ['n steps', 'n² steps', 'log n steps', '1 step'], 1, 'Nested passes.'),
        quiz('Sorted first', 'Binary search needs the array to be…', undefined, ['sorted', 'short', 'positive', 'unique'], 0, 'Order lets it discard halves.'),
        quiz('Middle', 'lo = 0, hi = 9. mid = (lo + hi) / 2 is…', undefined, ['4', '4.5', '5', '9'], 0, 'Integer division.'),
        quiz('Halvings', 'About how many checks for 1,000,000 sorted items?', undefined, ['20', '1000', '500000', '1'], 0, '2²⁰ ≈ 1 million.'),
        spot('Lost value', 'This swap loses a value. Tap the line.', 'int t = a[0];\na[0] = a[1];\na[1] = a[0];', 3, 'It should be a[1] = t;.'),
        lines('Swap neighbours', 'Swap a[i] and a[i + 1] if they are out of order.', ['if (a[i] > a[i + 1]) {', '    int t = a[i];', '    a[i] = a[i + 1];', '    a[i + 1] = t;', '}'], ['    a[i] = t;'], 'Classic three-line swap.'),
        tokens('qsort compare', 'Return the comparison of two ints for qsort.', ['return', '(*(int*)x > *(int*)y) - (*(int*)x < *(int*)y)', ';'], ['x - y', 'x > y'], 'Gives 1, 0 or -1 without overflow.'),
        spot('Infinite search', 'This binary search can loop forever. Tap the line.', 'while (lo <= hi) {\n    int mid = (lo + hi) / 2;\n    if (a[mid] < x) lo = mid;\n    else hi = mid - 1;\n}', 3, 'lo = mid can stay the same; use mid + 1.'),
        quiz('Linear search', 'What does this print?', 'int a[] = {5, 8, 2};\nint pos = -1;\nfor (int i = 0; i < 3; i++) if (a[i] == 2) pos = i;\nprintf("%d\\n", pos);', ['2', '-1', '0', '3'], 0, '2 is at position 2.'),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Buffer Basilisk lives where arrays overflow and strings lose their zero.'),
      slide('Every array has a size; every string needs room for \\0; every loop must stop before the end.', { kind: 'boxes', boxes: [['char s[5]', 'max 4 letters'], ['i < n', 'not i <= n'], ['strcmp', 'not ==']] }),
      slide('Five strikes win the fight. Read each one carefully.'),
    ],
    warmups: [
      quiz('Warm-up: room', 'How many letters fit in char s[8] as a string?', undefined, ['8', '7', '9', '16'], 1, 'One byte for \\0.'),
      quiz('Warm-up: compare', 'Which checks if two strings are equal?', undefined, ['a == b', 'strcmp(a, b) == 0', 'a.equals(b)', 'strlen(a) == strlen(b)'], 1, 'strcmp returns 0 for equal.'),
      quiz('Warm-up: last index', 'Last valid index of int a[10]?', undefined, ['10', '9', '11', '0'], 1, '0 to 9.'),
      spot('Warm-up: overflow', 'Tap the line that writes past the end.', 'char s[4];\nstrcpy(s, "four");', 2, '"four" needs 5 bytes.'),
      spot('Warm-up: <=', 'Tap the off-by-one loop.', 'int a[5];\nfor (int i = 0; i <= 5; i++) a[i] = i;', 2, 'Use i < 5.'),
      tokens('Warm-up: safe copy', 'Copy at most size - 1 chars.', ['strncpy(', 'dst, src, size - 1', ');'], ['strcpy(', 'dst, src, size'], 'strncpy limits the copy.'),
      lines('Warm-up: length', 'Count characters until the zero.', ['int n = 0;', 'while (s[n] != \'\\0\') n++;'], ['while (s[n] != 0.0) n++;'], 'Stop at the terminator.'),
      quiz('Warm-up: strlen', 'strlen of "basilisk"?', undefined, ['7', '8', '9', '0'], 1, 'Eight letters.'),
      quiz('Warm-up: array copy', 'Can you copy an array with a = b; in C?', undefined, ['Yes', 'No, copy item by item (or memcpy)', 'Only for strings', 'Only for ints'], 1, 'Arrays cannot be assigned.'),
    ],
  },
};

// ─────────────────────── C Advanced ───────────────────────

export const cAdvancedGrowth: Growth = {
  days: [
    {
      lesson: [
        slide('A pointer holds an ADDRESS: where a value lives in memory. & gives an address; * follows a pointer to the value.', { kind: 'boxes', boxes: [['x', '5'], ['&x', 'address of x'], ['p = &x', 'p points at x'], ['*p', '5']] }),
        slide('Writing through a pointer changes the original variable. That is how a function can change the caller’s values.', {
          kind: 'trace', code: 'int x = 5;\nint *p = &x;\n*p = 9;\nprintf("%d\\n", x);',
          steps: [{ line: 1, vars: [['x', '5']] }, { line: 2, vars: [['x', '5'], ['p', '&x']] }, { line: 3, vars: [['x', '9'], ['p', '&x']] }, { line: 4, vars: [['x', '9']], out: '9' }],
        }),
        slide('NULL means "points at nothing". Following a NULL pointer crashes the program.'),
      ],
      more: [
        quiz('Follow', 'What does this print?', 'int a = 3;\nint *p = &a;\nprintf("%d\\n", *p + 1);', ['3', '4', 'an address', 'error'], 1, '*p is 3.'),
        quiz('Change through', 'What does this print?', 'int a = 1;\nint *p = &a;\n*p = *p * 10;\nprintf("%d\\n", a);', ['1', '10', '11', '0'], 1, 'a itself changed.'),
        quiz('NULL', 'What happens when you write *p = 5 and p is NULL?', undefined, ['Nothing', 'The program crashes (undefined behaviour)', 'p becomes 5', 'It prints 5'], 1, 'There is no memory there.'),
        tokens('Point at', 'Make p point at count.', ['int', '*p', '=', '&count', ';'], ['*count', 'p = count'], '& takes the address.'),
        spot('Missing &', 'Tap the line that stores a number where an address belongs.', 'int n = 4;\nint *p = n;\n*p = 7;', 2, 'It should be int *p = &n;.'),
        lines('Swap', 'Swap through pointers.', ['void swap(int *a, int *b) {', '    int t = *a;', '    *a = *b;', '    *b = t;', '}'], ['    a = b;'], 'Follow the pointers with *.'),
        quiz('Call swap', 'How do you call swap on x and y?', undefined, ['swap(x, y)', 'swap(&x, &y)', 'swap(*x, *y)', 'swap(x&, y&)'], 1, 'Pass their addresses.'),
      ],
    },
    {
      lesson: [
        slide('malloc asks for memory on the heap that lasts until you free it. It returns a pointer, or NULL if it fails.', undefined, 'int *a = malloc(10 * sizeof(int));\nif (a == NULL) return 1;\n// … use a …\nfree(a);'),
        slide('Every malloc needs exactly one free. Forget it and you leak memory; free twice and the program may crash.', { kind: 'boxes', boxes: [['malloc, no free', 'leak'], ['free twice', 'crash'], ['use after free', 'crash']] }),
        slide('After free, set the pointer to NULL so you cannot accidentally use it again.'),
      ],
      more: [
        quiz('Size', 'Which allocates room for 5 doubles?', undefined, ['malloc(5)', 'malloc(5 * sizeof(double))', 'malloc(double * 5)', 'new double[5]'], 1, 'Count times the size of each.'),
        quiz('Fail', 'What does malloc return when it fails?', undefined, ['0 bytes', 'NULL', '-1', 'It crashes'], 1, 'Always check for NULL.'),
        quiz('Leak', 'What is a memory leak?', undefined, ['Using too little memory', 'Memory that is never freed', 'Reading past an array', 'A slow loop'], 1, 'It piles up while the program runs.'),
        tokens('Free it', 'Release the memory and clear the pointer.', ['free(p);', 'p = NULL;'], ['delete p;', 'p = 0.0;'], 'free, then NULL.'),
        spot('Use after free', 'Tap the line that uses freed memory.', 'int *p = malloc(sizeof(int));\n*p = 5;\nfree(p);\nprintf("%d\\n", *p);', 4, 'p was freed on line 3.'),
        lines('Allocate safely', 'Allocate n ints and check.', ['int *a = malloc(n * sizeof(int));', 'if (a == NULL) {', '    return 1;', '}'], ['if (a = NULL) {'], '== to compare.'),
        quiz('calloc', 'How is calloc different from malloc?', undefined, ['It is faster', 'It sets the memory to zero', 'It never fails', 'It frees itself'], 1, 'calloc zero-fills.'),
      ],
    },
    {
      lesson: [
        slide('A struct groups related values under one name, like a record.', undefined, 'struct Player {\n    char name[20];\n    int hp;\n};'),
        slide('Use . on a struct and -> on a pointer to a struct. p->hp is short for (*p).hp.', { kind: 'boxes', boxes: [['hero.hp', 'struct variable'], ['ptr->hp', 'pointer to struct']] }),
        slide('typedef gives a type a shorter name: typedef struct Player Player; then just write Player.'),
      ],
      more: [
        quiz('Dot', 'What does this print?', 'struct P { int x; int y; };\nstruct P p = {2, 7};\nprintf("%d\\n", p.y);', ['2', '7', '9', 'error'], 1, 'y is the second member.'),
        quiz('Arrow', 'What does this print?', 'struct P { int x; };\nstruct P a = {4};\nstruct P *q = &a;\nprintf("%d\\n", q->x);', ['4', 'an address', '0', 'error'], 0, '-> follows the pointer.'),
        quiz('typedef', 'After typedef struct Node Node;, how do you declare one?', undefined, ['struct Node n; only', 'Node n;', 'typedef n;', 'new Node'], 1, 'The short name works.'),
        tokens('Member through pointer', 'Set the hp of the struct p points at to 100.', ['p->hp', '=', '100', ';'], ['p.hp', '*p.hp'], 'Use -> on a pointer.'),
        spot('Dot on a pointer', 'Tap the line that will not compile.', 'struct P { int x; };\nstruct P a;\nstruct P *q = &a;\nq.x = 3;', 4, 'q is a pointer: q->x = 3;.'),
        lines('A point type', 'Define a Point with x and y using typedef.', ['typedef struct {', '    int x;', '    int y;', '} Point;'], ['} Point', 'typedef Point {'], 'typedef struct { … } Point;'),
        quiz('Copying structs', 'Can you copy a struct with b = a;?', undefined, ['No, never', 'Yes, it copies every member', 'Only with pointers', 'Only with typedef'], 1, 'Unlike arrays, structs can be assigned.'),
      ],
    },
  ],
  added: [
    {
      title: 'Pointer arithmetic',
      lesson: [
        slide('An array’s name works like a pointer to its first item. p + 1 points at the NEXT item, not the next byte.', { kind: 'list', name: 'p, p + 1, p + 2', items: ['10', '20', '30'], highlight: 1 }),
        slide('*(p + i) is the same as p[i]. Moving a pointer through an array is a common C pattern.', {
          kind: 'trace', code: 'int a[3] = {10, 20, 30};\nint *p = a;\np++;\nprintf("%d\\n", *p);',
          steps: [{ line: 2, vars: [['*p', '10']] }, { line: 3, vars: [['*p', '20']], note: 'Moved one item.' }, { line: 4, out: '20' }],
        }),
        slide('Moving past the end of the array is undefined behaviour, just like indexing past it.'),
      ],
      tasks: [
        quiz('Next item', 'What does this print?', 'int a[] = {4, 8, 15};\nint *p = a;\nprintf("%d\\n", *(p + 2));', ['4', '8', '15', '6'], 2, 'Two items along.'),
        quiz('Same thing', '*(a + 3) is the same as…', undefined, ['a + 3', 'a[3]', '&a[3]', '*a + 3'], 1, 'Index and pointer forms match.'),
        quiz('Difference', 'What does this print?', 'int a[5];\nint *p = &a[1];\nint *q = &a[4];\nprintf("%td\\n", q - p);', ['3', '12', '4', '1'], 0, 'Three items apart.'),
        quiz('Not +1 byte', 'For an int pointer, p + 1 moves by…', undefined, ['1 byte', 'sizeof(int) bytes', '8 bytes always', 'nothing'], 1, 'One whole int.'),
        quiz('Plus first', 'What does this print?', 'int a[] = {3, 9};\nprintf("%d\\n", *a + 1);', ['9', '4', '10', 'an address'], 1, '* first: 3, then + 1.'),
        spot('Too far', 'Tap the line that reads outside the array.', 'int a[3] = {1, 2, 3};\nint *p = a + 3;\nprintf("%d\\n", *p);', 3, 'a + 3 is one past the end; reading it is undefined.'),
        lines('Walk with a pointer', 'Sum an array using a pointer.', ['int s = 0;', 'for (int *p = a; p < a + n; p++)', '    s += *p;'], ['    s += p;'], 'Follow p with *.'),
        tokens('Third item', 'Read the third item through pointer p.', ['*(p + 2)'], ['*p + 2', 'p[3]'], 'Index 2 is the third.'),
        spot('Value, not position', 'This should print the SECOND item (9) but prints 6. Tap the line.', 'int a[] = {5, 9};\nint *p = a;\n(*p)++;\nprintf("%d\\n", *p);', 3, '(*p)++ adds 1 to the value 5. To move to the next item, write p++.'),
        quiz('String walk', 'What does this print?', 'char *s = "dog";\nprintf("%c\\n", *(s + 1));', ['d', 'o', 'g', 'dog'], 1, 'The second character.'),
      ],
    },
    {
      title: 'Growing arrays',
      lesson: [
        slide('realloc grows (or shrinks) memory you got from malloc, keeping the old contents.', undefined, 'int *a = malloc(4 * sizeof(int));\n// … full …\nint *bigger = realloc(a, 8 * sizeof(int));\nif (bigger) a = bigger;'),
        slide('A dynamic array keeps a size and a capacity. When size reaches capacity, double the capacity.', { kind: 'boxes', boxes: [['size', 'items used'], ['capacity', 'room available'], ['full?', 'realloc ×2']] }),
        slide('Assign realloc’s result to a temporary first: if it fails it returns NULL, and you must not lose the old pointer.'),
      ],
      tasks: [
        quiz('Keeps data', 'Does realloc keep the old values?', undefined, ['No', 'Yes, up to the smaller size', 'Only the first one', 'Only if shrinking'], 1, 'Contents are preserved.'),
        quiz('Fails', 'What does realloc return on failure?', undefined, ['The old pointer', 'NULL (old memory untouched)', '-1', 'It frees everything'], 1, 'Hence the temporary.'),
        quiz('Doubling', 'Why double the capacity instead of adding 1?', undefined, ['It looks nicer', 'Fewer reallocs: appends stay fast on average', 'It is required', 'Less memory'], 1, 'Amortised O(1) appends.'),
        quiz('Capacity', 'Capacity 4, size 4, append once with doubling. New capacity?', undefined, ['5', '8', '16', '4'], 1, 'Doubled.'),
        quiz('Free', 'How many free calls does a realloc’d array need at the end?', undefined, ['0', '1', 'one per realloc', '2'], 1, 'One free for the final block.'),
        spot('Lost pointer', 'Tap the line that leaks memory if realloc fails.', 'int *a = malloc(4 * sizeof(int));\na = realloc(a, 8 * sizeof(int));', 2, 'If realloc returns NULL, the old block is lost. Use a temporary.'),
        lines('Safe grow', 'Grow a safely.', ['int *tmp = realloc(a, cap * 2 * sizeof(int));', 'if (tmp == NULL) return -1;', 'a = tmp;', 'cap *= 2;'], ['a = realloc(a, cap);'], 'Check before replacing.'),
        tokens('Append', 'Store x at the end and grow size.', ['a[size++]', '=', 'x', ';'], ['a[++size]', 'a[size]++'], 'Use size, then increment.'),
        spot('Grow too late', 'This writes past the end before growing. Tap the line.', 'if (size > cap) grow();\na[size++] = x;', 1, 'Grow when size == cap, before writing.'),
        quiz('Shrink', 'Can realloc make a block smaller?', undefined, ['No', 'Yes', 'Only to zero', 'Only with free'], 1, 'Any new size.'),
      ],
    },
    {
      title: 'Files',
      lesson: [
        slide('fopen opens a file and returns a FILE pointer, or NULL if it cannot. The mode says what you want: "r" read, "w" write, "a" append.', undefined, 'FILE *f = fopen("scores.txt", "w");\nif (!f) return 1;\nfprintf(f, "%d\\n", 42);\nfclose(f);'),
        slide('fprintf writes to a file like printf; fgets reads one line safely into a buffer.', { kind: 'boxes', boxes: [['"r"', 'read'], ['"w"', 'write (empties the file!)'], ['"a"', 'add to the end']] }),
        slide('Always fclose what you fopen, so the data is saved and the file is released.'),
      ],
      tasks: [
        quiz('Mode', 'Which mode adds to the end without erasing?', undefined, ['"r"', '"w"', '"a"', '"x"'], 2, 'Append.'),
        quiz('Danger', 'What does "w" do to an existing file?', undefined, ['Adds to it', 'Empties it first', 'Reads it', 'Nothing'], 1, 'w truncates.'),
        quiz('Missing file', 'fopen("nope.txt", "r") on a missing file returns…', undefined, ['an empty file', 'NULL', '0 bytes', 'it creates it'], 1, 'Check for NULL.'),
        quiz('Close', 'Why call fclose?', undefined, ['To delete the file', 'To save buffered data and release the file', 'To rename it', 'It is optional'], 1, 'Buffers are flushed.'),
        tokens('Write a number', 'Write score and a new line to f.', ['fprintf(', 'f', ',', '"%d\\n"', ',', 'score', ');'], ['printf(', 'fwrite('], 'fprintf takes the FILE first.'),
        spot('Unchecked', 'Tap the line that can crash when the file is missing.', 'FILE *f = fopen("in.txt", "r");\nchar line[100];\nfgets(line, 100, f);', 3, 'f may be NULL; check it first.'),
        lines('Read lines', 'Print every line of a file.', ['char buf[256];', 'while (fgets(buf, sizeof buf, f))', '    printf("%s", buf);'], ['while (gets(buf))'], 'fgets returns NULL at the end.'),
        tokens('Open for reading', 'Open data.txt for reading.', ['FILE *f', '=', 'fopen("data.txt", "r")', ';'], ['fopen(data.txt)', 'open("data.txt")'], 'File name and mode.'),
        spot('Never closed', 'Tap where the file should be closed.', 'FILE *f = fopen("log.txt", "a");\nfprintf(f, "hi\\n");\nreturn 0;', 3, 'Call fclose(f) before returning.'),
        quiz('gets', 'Why is gets() never used?', undefined, ['It is slow', 'It cannot limit the input size: buffer overflow', 'It only reads numbers', 'It needs a file'], 1, 'Use fgets with a size.'),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Dangling Wraith haunts pointers to memory that has already been freed.'),
      slide('A dangling pointer still holds an old address after free. Using it is undefined behaviour.', { kind: 'boxes', boxes: [['after free(p)', 'p still holds the old address'], ['safe habit', 'p = NULL']] }),
      slide('Also watch for returning the address of a local variable: it disappears when the function returns.'),
    ],
    warmups: [
      quiz('Warm-up: local address', 'Why is returning &local from a function wrong?', undefined, ['It is slow', 'The local disappears when the function returns', 'It returns NULL', 'It is fine'], 1, 'Its memory is reused.'),
      quiz('Warm-up: after free', 'After free(p), p…', undefined, ['is NULL automatically', 'still holds the old address', 'points to 0', 'is deleted'], 1, 'You must clear it yourself.'),
      quiz('Warm-up: arrow', 'p->name is the same as…', undefined, ['*p.name', '(*p).name', '&p.name', 'p.name'], 1, 'Follow, then member.'),
      spot('Warm-up: double free', 'Tap the line that frees twice.', 'char *s = malloc(10);\nfree(s);\nfree(s);', 3, 'Only free once.'),
      spot('Warm-up: local', 'Tap the line that returns a dangling pointer.', 'int *make(void) {\n    int x = 5;\n    return &x;\n}', 3, 'x vanishes when make returns.'),
      tokens('Warm-up: clear', 'Free and clear the pointer.', ['free(p);', 'p = NULL;'], ['p = free;', 'delete p;'], 'NULL after free.'),
      lines('Warm-up: heap value', 'Return a heap int safely.', ['int *make(void) {', '    int *p = malloc(sizeof(int));', '    if (p) *p = 5;', '    return p;', '}'], ['    int x = 5; return &x;'], 'Heap memory outlives the function.'),
      quiz('Warm-up: sizeof pointer', 'On a 64-bit computer, sizeof(int *) is usually…', undefined, ['4', '8', '1', '16'], 1, 'Addresses are 8 bytes.'),
      quiz('Warm-up: struct malloc', 'Which allocates one struct Player?', undefined, ['malloc(Player)', 'malloc(sizeof(struct Player))', 'new Player', 'malloc(1)'], 1, 'sizeof the struct.'),
    ],
  },
};

// ─────────────────────── C Master ───────────────────────

export const cMasterGrowth: Growth = {
  days: [
    {
      lesson: [
        slide('Bitwise operators work on the individual 1s and 0s of a number: & AND, | OR, ^ XOR, ~ NOT, << and >> shift.', { kind: 'boxes', boxes: [['6 & 3', '110 & 011 = 010 = 2'], ['6 | 3', '111 = 7'], ['6 ^ 3', '101 = 5']] }),
        slide('Shifting left by 1 doubles a number; shifting right by 1 halves it (for positive numbers).', { kind: 'boxes', boxes: [['5 << 1', '10'], ['5 << 3', '40'], ['40 >> 2', '10']] }),
        slide('Flags pack many yes/no settings into one int: set with |, clear with & ~, test with &.'),
      ],
      more: [
        quiz('AND', 'What is 12 & 10?', undefined, ['8', '14', '6', '2'], 0, '1100 & 1010 = 1000.'),
        quiz('OR', 'What is 12 | 3?', undefined, ['15', '0', '12', '9'], 0, '1100 | 0011 = 1111.'),
        quiz('XOR', 'What is 7 ^ 7?', undefined, ['14', '0', '7', '1'], 1, 'XOR of equal bits is 0.'),
        quiz('Shift', 'What is 1 << 4?', undefined, ['4', '8', '16', '5'], 2, '2⁴.'),
        tokens('Test a bit', 'Check whether bit 2 of flags is set.', ['if', '(flags & (1 << 2))'], ['(flags | 4)', '(flags == 2)'], '& with a mask.'),
        spot('Wrong operator', 'This should test bit 0, but is always true. Tap the line.', 'int odd = n | 1;\nif (odd) puts("odd");', 1, 'n | 1 sets the bit. Use n & 1 to test it.'),
        lines('Clear a bit', 'Turn bit 3 off.', ['flags &= ~(1 << 3);'], ['flags |= (1 << 3);', 'flags ^= 3;'], '& with NOT of the mask.'),
      ],
    },
    {
      lesson: [
        slide('A linked list chains nodes with pointers. Each node holds a value and a pointer to the next one; the last points to NULL.', { kind: 'list', name: 'head → … → NULL', items: ['4', '→', '7', '→', 'NULL'] }),
        slide('Pushing to the front changes the head, so the function needs a pointer TO the head pointer: Node **head.', undefined, 'void push(Node **head, int v) {\n    Node *n = malloc(sizeof *n);\n    n->value = v;\n    n->next = *head;\n    *head = n;\n}'),
        slide('Freeing a list: save next BEFORE freeing the current node.'),
      ],
      more: [
        quiz('End', 'The last node’s next is…', undefined, ['the head', 'NULL', 'itself', '0xFF'], 1, 'NULL ends the list.'),
        quiz('Double pointer', 'Why does push take Node **head?', undefined, ['Speed', 'So it can change the caller’s head pointer', 'C requires it', 'To copy the list'], 1, 'It must update head itself.'),
        quiz('Count', 'Values 3 → 1 → 2. How many steps from head to reach 2?', undefined, ['1', '2', '3', '0'], 1, 'head is 3, one step to 1, two to 2.'),
        tokens('Advance', 'Move cur to the next node.', ['cur', '=', 'cur->next', ';'], ['cur++', 'cur.next'], 'Follow the pointer.'),
        spot('Freed too soon', 'Tap the line that reads a freed node.', 'while (cur) {\n    free(cur);\n    cur = cur->next;\n}', 3, 'Save next before freeing.'),
        lines('Free a list', 'Free every node safely.', ['while (cur) {', '    Node *next = cur->next;', '    free(cur);', '    cur = next;', '}'], ['    cur = cur->next;'], 'Keep next first.'),
        quiz('Insert cost', 'Inserting at the front of a linked list is…', undefined, ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'], 1, 'No walking needed.'),
      ],
    },
    {
      lesson: [
        slide('A function pointer stores which function to call, so you can pass behaviour around.', undefined, 'int twice(int n) { return 2 * n; }\nint (*op)(int) = twice;\nprintf("%d\\n", op(5));  // 10'),
        slide('qsort sorts any array: you give it a compare function that returns negative, zero or positive.', { kind: 'boxes', boxes: [['< 0', 'a first'], ['0', 'equal'], ['> 0', 'b first']] }),
        slide('static inside a function keeps a variable alive between calls.'),
      ],
      more: [
        quiz('Call through', 'What does this print?', 'int inc(int n) { return n + 1; }\nint (*f)(int) = inc;\nprintf("%d\\n", f(f(1)));', ['1', '2', '3', '4'], 2, '1 → 2 → 3.'),
        quiz('static count', 'What does the third call print?', 'void tick(void) {\n    static int n = 0;\n    n++;\n    printf("%d\\n", n);\n}', ['1', '2', '3', '0'], 2, 'n survives between calls.'),
        quiz('Descending', 'For descending order, the compare should return…', undefined, ['a - b', 'b - a', '0', 'a * b'], 1, 'Reverse the subtraction (watch for overflow).'),
        tokens('Declare', 'Declare f as a pointer to a function taking an int and returning an int.', ['int', '(*f)(int)', ';'], ['int *f(int)', 'f(int)*'], 'The brackets around *f matter.'),
        spot('Missing brackets', 'Tap the line that declares a FUNCTION returning int*, not a pointer.', 'int *g(int);\nint (*h)(int);', 1, 'int *g(int) is a function; int (*g)(int) is a pointer.'),
        lines('Apply', 'Apply f to every item.', ['void apply(int *a, int n, int (*f)(int)) {', '    for (int i = 0; i < n; i++)', '        a[i] = f(a[i]);', '}'], ['        a[i] = *f;'], 'Call f like a function.'),
        quiz('Callback', 'Passing a function to another function is called a…', undefined, ['macro', 'callback', 'struct', 'header'], 1, 'Callbacks.'),
      ],
    },
  ],
  added: [
    {
      title: 'Stacks and queues',
      lesson: [
        slide('A stack is last-in, first-out: push on top, pop from the top. Like a pile of plates.', { kind: 'list', name: 'stack (top on the right)', items: ['1', '2', '3'], highlight: 2 }),
        slide('A queue is first-in, first-out: join at the back, leave from the front. Like a line at a shop.', { kind: 'list', name: 'queue (front on the left)', items: ['1', '2', '3'], highlight: 0 }),
        slide('An array plus a top index makes a stack. A circular buffer with head and tail indices makes a fast queue.'),
      ],
      tasks: [
        quiz('Stack', 'Push 1, 2, 3, then pop. What comes out?', undefined, ['1', '2', '3', 'all'], 2, 'Last in, first out.'),
        quiz('Queue', 'Enqueue 1, 2, 3, then dequeue. What comes out?', undefined, ['1', '2', '3', 'all'], 0, 'First in, first out.'),
        quiz('Undo', 'Which fits an "undo" history?', undefined, ['queue', 'stack', 'array sorted', 'tree'], 1, 'Undo takes the most recent first.'),
        quiz('Print jobs', 'Which fits a printer waiting list?', undefined, ['stack', 'queue', 'hash table', 'heap'], 1, 'First come, first served.'),
        quiz('Wrap around', 'In a circular buffer of size 8, after index 7 comes…', undefined, ['8', '0', '-1', '7'], 1, '(i + 1) % 8.'),
        tokens('Push', 'Push x onto the array stack.', ['stack[top++]', '=', 'x', ';'], ['stack[--top]', 'stack[top]++'], 'Store, then grow top.'),
        tokens('Pop', 'Pop the top value.', ['int', 'v', '=', 'stack[--top]', ';'], ['stack[top--]', 'stack[top]'], 'Shrink top, then read.'),
        spot('Underflow', 'Tap the line that can read before the start.', 'int pop(void) {\n    return stack[--top];\n}', 2, 'Check top > 0 first.'),
        lines('Next index', 'Advance the queue tail in a ring.', ['tail = (tail + 1) % SIZE;'], ['tail = tail + 1;', 'tail = (tail - 1) % SIZE;'], 'Modulo wraps around.'),
        spot('Overflow', 'Tap the line that can write past the end.', 'void push(int x) {\n    stack[top++] = x;\n}', 2, 'Check top < SIZE first.'),
      ],
    },
    {
      title: 'Hash tables',
      lesson: [
        slide('A hash table finds a key in about one step: a hash function turns the key into a bucket number.', { kind: 'boxes', boxes: [['"cat"', 'hash → bucket 3'], ['"dog"', 'hash → bucket 7']] }),
        slide('Two keys can land in the same bucket: a collision. Chaining keeps a small linked list in each bucket.', { kind: 'list', name: 'bucket 3', items: ['"cat"', '→', '"act"', '→', 'NULL'] }),
        slide('A good hash spreads keys evenly; the table grows when it gets too full.'),
      ],
      tasks: [
        quiz('Speed', 'A good hash table lookup takes about…', undefined, ['O(1)', 'O(n)', 'O(n²)', 'O(log n) always'], 0, 'One bucket, a few items.'),
        quiz('Collision', 'What is a collision?', undefined, ['A crash', 'Two keys in the same bucket', 'A missing key', 'A full table'], 1, 'Same hash.'),
        quiz('Bucket', 'With 10 buckets, a key whose hash is 47 goes in bucket…', undefined, ['4', '7', '47', '0'], 1, '47 % 10.'),
        quiz('Bad hash', 'A hash that returns 0 for every key makes lookups…', undefined, ['faster', 'O(n): everything in one bucket', 'impossible', 'random'], 1, 'One long chain.'),
        quiz('Load', 'When should the table grow?', undefined, ['Never', 'When it gets too full (high load factor)', 'Every insert', 'When empty'], 1, 'Keep chains short.'),
        tokens('Bucket index', 'Pick the bucket for hash h with n buckets.', ['int', 'b', '=', 'h % n', ';'], ['h / n', 'n % h'], 'Modulo keeps it in range.'),
        lines('Simple hash', 'A classic string hash.', ['unsigned long h = 5381;', 'for (const char *p = s; *p; p++)', '    h = h * 33 + (unsigned char)*p;'], ['    h = h + 33;'], 'djb2: multiply and add each char.'),
        spot('Negative bucket', 'Tap the line that can give a negative bucket.', 'int h = hash(key);\nint b = h % SIZE;', 1, 'An int hash can be negative; use unsigned.'),
        quiz('Chaining', 'In chaining, each bucket holds…', undefined, ['one key only', 'a linked list of entries', 'the whole table', 'a number'], 1, 'Collisions share the list.'),
        lines('Find in a bucket', 'Look for key in its chain.', ['for (Entry *e = table[b]; e; e = e->next)', '    if (strcmp(e->key, key) == 0)', '        return e->value;'], ['    if (e->key == key)'], 'Compare strings with strcmp.'),
      ],
    },
    {
      title: 'Undefined behaviour',
      lesson: [
        slide('Undefined behaviour means C makes NO promise about what happens. It might work today and crash tomorrow.', { kind: 'boxes', boxes: [['a[10] in int a[10]', 'UB'], ['signed overflow', 'UB'], ['uninitialised read', 'UB']] }),
        slide('Common ones: reading past arrays, using freed memory, signed integer overflow, reading uninitialised variables.'),
        slide('Compiler warnings and sanitizers (-Wall -fsanitize=address,undefined) catch many of these for you.'),
      ],
      tasks: [
        quiz('Overflow', 'INT_MAX + 1 with signed ints is…', undefined, ['INT_MIN always', 'undefined behaviour', '0', 'an error message'], 1, 'Signed overflow is UB in C.'),
        quiz('Unsigned', 'UINT_MAX + 1 with unsigned ints is…', undefined, ['0 (it wraps)', 'undefined', 'UINT_MAX', 'an error'], 0, 'Unsigned arithmetic wraps.'),
        quiz('Garbage', 'Reading int x; before giving it a value is…', undefined, ['0', 'undefined behaviour', 'NULL', '-1'], 1, 'Its value is indeterminate.'),
        quiz('Sanitizer', 'Which flag helps catch memory errors at run time?', undefined, ['-O3', '-fsanitize=address', '-std=c89', '-g only'], 1, 'AddressSanitizer.'),
        quiz('Warnings', 'Which flag turns on many useful warnings?', undefined, ['-w', '-Wall', '-quiet', '-O0'], 1, '-Wall (plus -Wextra).'),
        spot('Uninitialised', 'Tap the line that reads garbage.', 'int total;\nfor (int i = 0; i < 3; i++) total += i;\nprintf("%d\\n", total);', 1, 'total needs = 0.'),
        spot('Modified twice', 'Tap the line with undefined behaviour.', 'int i = 1;\ni = i++ + 1;', 2, 'i is changed twice without a sequence point.'),
        lines('Safe add', 'Check before adding to avoid overflow.', ['if (a > INT_MAX - b) {', '    return -1;', '}', 'return a + b;'], ['if (a + b > INT_MAX) {'], 'a + b would already overflow.'),
        tokens('Initialise', 'Declare count starting at 0.', ['int', 'count', '=', '0', ';'], ['int count;', 'count == 0'], 'Always initialise.'),
        quiz('Bounds', 'Does C stop you writing a[100] in int a[10]?', undefined, ['Yes, always', 'No: undefined behaviour', 'Only in debug', 'Only for strings'], 1, 'No bounds checks.'),
      ],
    },
  ],
  boss: {
    lesson: [
      slide('Boss day! The Bit Hydra has six heads: bits, pointers, lists, function pointers and more. Six strikes to win.'),
      slide('Remember: & tests bits, | sets them, & ~ clears them, and shifts move them.', { kind: 'boxes', boxes: [['x & 1', 'is it odd?'], ['x | (1 << k)', 'set bit k'], ['x & ~(1 << k)', 'clear bit k']] }),
      slide('Take it one head at a time.'),
    ],
    warmups: [
      quiz('Warm-up: odd', 'n & 1 is 1 when n is…', undefined, ['even', 'odd', 'zero', 'negative'], 1, 'The last bit.'),
      quiz('Warm-up: power of two', 'Which tests if n (> 0) is a power of two?', undefined, ['(n & (n - 1)) == 0', 'n % 2 == 0', 'n | 1', 'n ^ n'], 0, 'A power of two has one 1 bit.'),
      quiz('Warm-up: shift', 'What is 3 << 2?', undefined, ['6', '12', '5', '1'], 1, '3 × 4.'),
      quiz('Warm-up: list', 'What does a NULL head mean?', undefined, ['A broken list', 'An empty list', 'One node', 'A cycle'], 1, 'No nodes.'),
      spot('Warm-up: set vs test', 'Tap the line that changes flags instead of testing.', 'if (flags |= MUTE) {\n    puts("muted");\n}', 1, '|= sets the bit. Test with flags & MUTE.'),
      tokens('Warm-up: set bit', 'Set bit k of x.', ['x', '|=', '(1 << k)', ';'], ['&=', '(1 >> k)'], '| with a mask.'),
      lines('Warm-up: count bits', 'Count the 1 bits in n.', ['int c = 0;', 'while (n) {', '    c += n & 1;', '    n >>= 1;', '}'], ['    n <<= 1;'], 'Shift right until zero.'),
      quiz('Warm-up: function pointer', 'int (*f)(int) holds…', undefined, ['an int', 'the address of a function', 'an array', 'a string'], 1, 'A function’s address.'),
      quiz('Warm-up: XOR swap', 'a ^= b; b ^= a; a ^= b; does what?', undefined, ['Clears both', 'Swaps a and b', 'Adds them', 'Nothing'], 1, 'The XOR swap trick.'),
    ],
  },
};
