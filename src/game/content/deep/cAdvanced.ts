import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens } from '../kit.ts';

/** C Advanced, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const cAdvancedDeep: Deepening = {
  title: 'C Advanced in 14 Days',
  summary: 'Memory you control: pointers, pointers to pointers, the heap, structs, strings on the heap, files, const and void pointers, and the tools that catch memory bugs, ending with an address book.',
  extra: {
    1: {
      slides: [slide('&x gives x’s address; *p reads or writes the value at the address in p. A pointer must point somewhere real before you use *.', undefined, 'int x = 3;\nint *p = &x;\n*p = 8;   // x is now 8')],
      tasks: [
        quiz('Change through it', 'What does this print?', 'int x = 3;\nint *p = &x;\n*p = 8;\nprintf("%d\\n", x);', ['8', '3', 'An address', '0'], 0, '*p is x.'),
        quiz('Re-pointed', 'What does this print?', 'int a = 1, b = 2;\nint *p = &a;\np = &b;\n*p = 9;\nprintf("%d %d\\n", a, b);', ['1 9', '9 2', '9 9', '1 2'], 0, 'p was moved to b before the 9 was written.'),
        spot('Pointing nowhere', 'This crashes. Tap the line.', 'int *p;\n*p = 5;', 2, 'p doesn’t point anywhere yet. Point it at a real variable first.'),
      ],
    },
    2: {
      slides: [slide('Always check what malloc returns, free each block exactly once, and set the pointer to NULL afterwards so a mistaken later use is easy to catch.', undefined, 'int *a = malloc(10 * sizeof *a);\nif (a == NULL) return 1;\n/* … */\nfree(a);\na = NULL;')],
      tasks: [
        quiz('Bytes', 'If an int is 4 bytes, how many bytes does malloc(5 * sizeof(int)) ask for?', undefined, ['20', '5', '4', '9'], 0, '5 ints × 4 bytes.'),
        quiz('After free', 'Why set p = NULL after free(p)?', undefined, ['So a later mistake is easy to spot, and free(NULL) is harmless', 'It frees it again', 'It is required', 'It saves memory'], 0, 'A NULL pointer can’t be confused with valid memory.'),
        lines('Allocate and free', 'Allocate 10 ints, check, use one, then free.', ['int *a = malloc(10 * sizeof *a);', 'if (a == NULL) return 1;', 'a[0] = 42;', 'free(a);', 'a = NULL;'], ['free(a[0]);'], 'free takes the pointer you got from malloc.'),
      ],
    },
    3: {
      slides: [slide('Assigning one struct to another copies every field. Afterwards the two are completely separate.', undefined, 'struct P { int x; };\nstruct P a = {1};\nstruct P b = a;   // a copy\nb.x = 5;          // a.x is still 1')],
      tasks: [
        quiz('A copy', 'What does this print?', 'struct P { int x; };\nstruct P a = {1};\nstruct P b = a;\nb.x = 5;\nprintf("%d\\n", a.x);', ['1', '5', '0', '6'], 0, 'b is a separate copy.'),
        quiz('Padding', 'Can sizeof(struct S) be bigger than the sum of its fields’ sizes?', undefined, ['Yes: the compiler may add padding between fields', 'No, never', 'Only for chars', 'Only on phones'], 0, 'Fields are lined up on boundaries the CPU likes.'),
        lines('A point', 'Define a Point and make one at (3, 4).', ['struct Point {', '    int x;', '    int y;', '};', 'struct Point p = {3, 4};'], ['struct Point p = (3, 4);'], 'Initialisers use curly brackets.'),
      ],
    },
    4: {
      slides: [slide('p + n moves n ITEMS, not n bytes. a[i] is exactly the same as *(a + i).', undefined, 'int a[] = {10, 20, 30};\nint *p = a + 1;   // points at 20\nprintf("%d\\n", *(p + 1));   // 30')],
      tasks: [
        quiz('The same thing', 'a[2] is the same as…', undefined, ['*(a + 2)', '*a + 2', '&a[2]', 'a + 2'], 0, 'Move two items along, then read.'),
        quiz('Read and add', 'What does this print?', 'int a[] = {10, 20, 30};\nint *p = a + 1;\nprintf("%d\\n", *p + 1);', ['21', '30', '11', '20'], 0, '*p is 20; then + 1.'),
        spot('Past the end', 'Tap the line that reads outside the array.', 'int a[3] = {1, 2, 3};\nint *p = a + 3;\nprintf("%d\\n", *p);', 3, 'a + 3 is one past the end: you may point there but not read it.'),
      ],
    },
    5: {
      slides: [slide('realloc may move the block to a new address. Always catch its result in a temporary, so a failure doesn’t lose your only pointer.', undefined, 'int *tmp = realloc(a, newcap * sizeof *a);\nif (tmp == NULL) { free(a); return 1; }\na = tmp;')],
      tasks: [
        quiz('Moved', 'After p2 = realloc(p, bigger), can p2 be a different address from p?', undefined, ['Yes: realloc may move the data', 'No, never', 'Only when shrinking', 'Only for chars'], 0, 'The old address may no longer be valid.'),
        quiz('Doubling', 'Why grow the capacity by doubling instead of adding 1 each time?', undefined, ['Far fewer reallocs, so appending stays fast on average', 'It uses less memory', 'It is required', 'It is slower but safer'], 0, 'Copies get rarer as the array grows.'),
        lines('Safe realloc', 'Grow the array safely.', ['int *tmp = realloc(a, newcap * sizeof *a);', 'if (tmp == NULL) { free(a); return 1; }', 'a = tmp;', 'cap = newcap;'], ['a = realloc(a, newcap * sizeof *a);'], 'If realloc fails, the old block is still yours.'),
      ],
    },
    6: {
      slides: [slide('fgets reads one line safely into a buffer; fprintf writes formatted text into a file, just like printf.', undefined, 'char line[100];\nwhile (fgets(line, sizeof line, f)) {\n    printf("%s", line);\n}')],
      tasks: [
        quiz('Add to the end', 'Which mode adds to the end of an existing file?', undefined, ['"a"', '"w"', '"r"', '"x"'], 0, '"w" would wipe it first.'),
        quiz('fgets', 'Why use fgets(buf, sizeof buf, f) to read lines?', undefined, ['It never writes past the buffer', 'It is faster than everything', 'It reads numbers', 'It closes the file'], 0, 'The size stops overflows.'),
        lines('Write a file', 'Write two lines to notes.txt.', ['FILE *f = fopen("notes.txt", "w");', 'if (f == NULL) return 1;', 'fprintf(f, "Line 1\\nLine 2\\n");', 'fclose(f);'], ['fclose("notes.txt");'], 'fclose takes the FILE pointer.'),
      ],
    },
  },
  days: [
    // ───────────────────────── Pointers to pointers ─────────────────────────
    {
      title: 'Pointers to pointers', key: 8,
      lesson: [
        slide('A pointer is a variable too, so it has an address. A pointer to a pointer (int **pp) holds the address of a pointer.', undefined, 'int x = 5;\nint *p = &x;\nint **pp = &p;\nprintf("%d\\n", **pp);   // 5'),
        slide('An array of strings is an array of char pointers. argv is exactly that.', undefined, 'const char *names[] = {"Ada", "Bo", "Cy"};\nprintf("%s %c\\n", names[1], names[2][0]);   // Bo C'),
        slide('To let a function change the caller’s POINTER (for example to give it new memory), pass the pointer’s address.', undefined, 'void make(int **out) {\n    *out = malloc(sizeof **out);\n    if (*out) **out = 7;\n}\nint *p = NULL;\nmake(&p);   // p now points at 7'),
      ],
      tasks: [
        quiz('Two stars', 'What does this print?', 'int x = 5;\nint *p = &x;\nint **pp = &p;\n**pp = 9;\nprintf("%d\\n", x);', ['9', '5', 'An address', '0'], 0, '**pp is *p, which is x.',
          { teach: { text: 'Each * follows one pointer. ** follows two.', code: 'int **pp = &p;   // **pp is the int' } }),
        quiz('From the list', 'What does this print?', 'const char *names[] = {"Ada", "Bo", "Cy"};\nprintf("%s\\n", names[2]);', ['Cy', 'Bo', 'C', 'Ada'], 0, 'Position 2 is the third name.'),
        quiz('One letter', 'What does this print?', 'const char *names[] = {"Ada", "Bo", "Cy"};\nprintf("%c\\n", names[0][1]);', ['d', 'A', 'a', 'B'], 0, 'names[0] is "Ada"; its letter 1 is d.'),
        quiz('Why two stars?', 'Why does make take int **out instead of int *out?', undefined, ['So it can change the caller’s pointer itself', 'It is faster', 'To make two ints', 'It doesn’t matter'], 0, 'With int *out it would only change its own copy.'),
        quiz('argv', 'What type is argv in int main(int argc, char *argv[])?', undefined, ['An array of char pointers (strings)', 'A single string', 'An int', 'A char'], 0, 'One string per word typed.'),
        spot('Lost update', 'p is still NULL after the call. Tap the line.', 'void make(int *out) {\n    out = malloc(sizeof(int));\n}\nint *p = NULL;\nmake(p);', 1, 'The function only gets a copy of p. Take int **out, write *out = malloc(…), and call make(&p).'),
        spot('One star short', 'This prints an address instead of 5. Tap the line.', 'int x = 5;\nint *p = &x;\nint **pp = &p;\nprintf("%d\\n", *pp);', 4, '*pp is p, an address. The value needs **pp.'),
        lines('Allocate for the caller', 'Write make so the caller’s pointer ends up at a new int holding 7.', ['void make(int **out) {', '    *out = malloc(sizeof **out);', '    if (*out) **out = 7;', '}'], ['    out = malloc(sizeof(int));'], 'Assign through the double pointer.'),
        lines('Every name', 'Print every name in the list.', ['const char *names[] = {"Ada", "Bo", "Cy"};', 'int n = sizeof names / sizeof names[0];', 'for (int i = 0; i < n; i++)', '    printf("%s\\n", names[i]);'], ['    printf("%c\\n", names[i]);'],
          '%s prints a whole string.'),
        tokens('Pointer to pointer', 'Declare pp pointing at the pointer p.', ['int', '**pp', '=', '&p', ';'], ['*pp', '&&p'], 'Two stars in the declaration.'),
      ],
    },
    // ───────────────────────── Structs in depth ─────────────────────────
    {
      title: 'Structs in depth', key: 9,
      lesson: [
        slide('An array of structs holds a list of records. Loop through it like any array.', undefined, 'struct Pet { char name[10]; int age; };\nstruct Pet pets[2] = {{"Rex", 3}, {"Tom", 5}};\nfor (int i = 0; i < 2; i++) printf("%s %d\\n", pets[i].name, pets[i].age);'),
        slide('Pass structs to functions by pointer: nothing big is copied, and the function can update them. Reach fields through a pointer with ->.', undefined, 'void birthday(struct Pet *p) {\n    p->age++;\n}\nbirthday(&pets[0]);'),
        slide('Designated initialisers name the fields, so the order doesn’t matter, and any field you leave out becomes 0. Structs can hold other structs.', undefined,
          'struct Point { int x, y; };\nstruct Rect { struct Point corner; int w, h; };\nstruct Rect r = { .w = 4, .h = 2, .corner = { .x = 1 } };   // corner.y is 0'),
      ],
      tasks: [
        quiz('Through a pointer', 'What does this print?', 'struct Pet { int age; };\nvoid birthday(struct Pet *p) { p->age++; }\n/* … in main: */\nstruct Pet rex = {3};\nbirthday(&rex);\nprintf("%d\\n", rex.age);', ['4', '3', '0', 'An address'], 0,
          'The function changed the real rex.', { teach: { text: 'Pass structs by pointer to change them; use -> through the pointer.', code: 'p->age++;   /* same as (*p).age++ */' } }),
        quiz('By value', 'What does this print?', 'struct Pet { int age; };\nvoid birthday(struct Pet p) { p.age++; }\n/* … in main: */\nstruct Pet rex = {3};\nbirthday(rex);\nprintf("%d\\n", rex.age);', ['3', '4', '0', 'An error'], 0, 'The function aged a copy.'),
        quiz('Left out', 'In struct Point q = { .y = 5 };, what is q.x?', undefined, ['0', '5', 'Garbage', 'An error'], 0, 'Fields you don’t name are set to 0.'),
        quiz('Nested', 'How do you read the x of r’s corner?', undefined, ['r.corner.x', 'r.x', 'r->corner->x', 'corner.r.x'], 0, 'Dot into corner, then dot into x.'),
        quiz('A record', 'What does this print?', 'struct Pet { char name[10]; int age; };\nstruct Pet pets[2] = {{"Rex", 3}, {"Tom", 5}};\nprintf("%s\\n", pets[1].name);', ['Tom', 'Rex', '5', 'pets'], 0, 'pets[1] is the second record.'),
        spot('Dot on a pointer', 'Tap the line the compiler rejects.', 'void grow(struct Pet *p) {\n    p.age++;\n}', 2, 'p is a pointer: use p->age.'),
        spot('Ageing a copy', 'The pet never gets older. Tap the line.', 'void birthday(struct Pet p) {\n    p.age++;\n}', 1, 'It receives a copy. Take struct Pet *p and use p->age++.'),
        lines('Oldest pet', 'Find the oldest of n pets.', ['int best = 0;', 'for (int i = 1; i < n; i++)', '    if (pets[i].age > pets[best].age) best = i;', 'printf("%s\\n", pets[best].name);'], ['    if (pets[i] > pets[best]) best = i;'], 'Compare a field, not whole structs.'),
        lines('A rectangle', 'Make a Rect at corner (1, 2), 4 wide and 3 tall, naming the fields.', ['struct Rect r = {', '    .corner = { .x = 1, .y = 2 },', '    .w = 4,', '    .h = 3', '};'], ['    corner = (1, 2),'], 'Named fields start with a dot.'),
        tokens('The arrow', 'Set the age to 6 through the pointer p.', ['p', '->', 'age', '= 6', ';'], ['.', '*p.age'], 'p->age means (*p).age.'),
      ],
    },
    // ───────────────────────── Heap strings ─────────────────────────
    {
      title: 'Strings on the heap', key: 10,
      lesson: [
        slide('When you don’t know how long a string will be, allocate it on the heap: its length plus 1 byte for the \\0.', undefined, 'char *copy = malloc(strlen(src) + 1);\nif (copy) strcpy(copy, src);'),
        slide('strdup does that in one call (standard from C23 and available on most systems before). Whoever receives it must free it.', undefined, 'char *name = strdup("Ada");\n/* … */\nfree(name);'),
        slide('To join two strings, allocate room for both plus one, then copy and add.', undefined, 'char *join(const char *a, const char *b) {\n    char *s = malloc(strlen(a) + strlen(b) + 1);\n    if (!s) return NULL;\n    strcpy(s, a);\n    strcat(s, b);\n    return s;\n}'),
      ],
      tasks: [
        quiz('Plus one', 'How many bytes must you allocate to copy "cat"?', undefined, ['4', '3', '5', '8'], 0, 'Three letters and the \\0.',
          { teach: { text: 'Heap strings: strlen + 1 bytes, and the receiver frees them.', code: 'char *c = malloc(strlen(s) + 1);' } }),
        quiz('Who frees?', 'A function returns a string it got from malloc. Who must free it?', undefined, ['The caller, when it is finished with it', 'Nobody', 'The function, before returning', 'The operating system, every time'], 0, 'The function can’t free memory it hands out.'),
        quiz('strdup', 'What does strdup("hi") give back?', undefined, ['A new heap copy of "hi"', 'A pointer to the original text', 'Its length', 'Nothing'], 0, 'A fresh copy you own.'),
        quiz('Join size', 'How many bytes does join("ab", "cde") allocate?', undefined, ['6', '5', '7', '2'], 0, '2 + 3 + 1.'),
        quiz('Local array', 'What is wrong with returning a local char buf[20] from a function?', undefined, ['buf disappears when the function returns, so the pointer dangles', 'Nothing', 'It is too small', 'It copies twice'], 0, 'Local arrays live only as long as the call.'),
        spot('No room for the end', 'This copy sometimes prints junk after the name. Tap the line.', 'char *copy = malloc(strlen(src));\nstrcpy(copy, src);', 1, 'There’s no room for the \\0. Allocate strlen(src) + 1.'),
        spot('Dangling', 'Tap the line that returns memory that is about to disappear.', 'char *greet(void) {\n    char buf[20] = "hello";\n    return buf;\n}', 3, 'buf is gone after the return. Allocate with malloc (or strdup) instead.'),
        lines('my_strdup', 'Write your own strdup.', ['char *my_strdup(const char *s) {', '    char *c = malloc(strlen(s) + 1);', '    if (c) strcpy(c, s);', '    return c;', '}'], ['    char c[100];'], 'Heap memory outlives the function.'),
        lines('Use and free', 'Join two strings, print the result, then free it.', ['char *s = join("sun", "flower");', 'if (s == NULL) return 1;', 'printf("%s\\n", s);', 'free(s);'], ['free("sunflower");'], 'free the pointer you were given.'),
        tokens('Room for a copy', 'Allocate room to copy name.', ['char *c', '=', 'malloc(', 'strlen(name) + 1', ');'], ['sizeof(name)', 'strlen(name)'], 'Length plus one.'),
      ],
    },
    // ───────────────────────── Memory debugging ─────────────────────────
    {
      title: 'Finding memory bugs', key: 11,
      lesson: [
        slide('Memory bugs often don’t crash straight away: the program just goes wrong later. Tools find them for you.', { kind: 'list', name: 'common memory bugs', items: ['leak: memory never freed', 'use after free', 'double free', 'reading past the end of a block', 'using a value that was never set'] }),
        slide('AddressSanitizer is built into gcc and clang. Compile with -fsanitize=address -g and it stops at the exact line of the bug.', undefined, 'gcc -fsanitize=address -g game.c -o game\n./game'),
        slide('Valgrind runs your program and reports leaks and bad reads at the end. The rule: every malloc needs exactly one free, on every path through the code.', undefined, 'valgrind --leak-check=full ./game'),
      ],
      tasks: [
        quiz('Leak', 'What is a memory leak?', undefined, ['Memory you allocated but never freed', 'A crash', 'Reading a file', 'A slow loop'], 0, 'Long-running programs slowly run out of memory.',
          { teach: { text: 'Let the tools find memory bugs: AddressSanitizer while you test, Valgrind for leaks.', code: 'gcc -fsanitize=address -g app.c -o app' } }),
        quiz('Switch it on', 'Which flag turns on AddressSanitizer?', undefined, ['-fsanitize=address', '-Wall', '-O2', '-leaks'], 0, 'It adds checks around every memory access.'),
        quiz('-g', 'Why add -g when using sanitizers?', undefined, ['So reports show file names and line numbers', 'To make it faster', 'To skip warnings', 'It hides bugs'], 0, '-g keeps debugging information.'),
        quiz('Every path', 'A function mallocs, then returns early on an error. What must the early return do?', undefined, ['Free the memory first', 'Nothing', 'Call malloc again', 'Print a message'], 0, 'Otherwise that path leaks.'),
        quiz('Double free', 'What happens if you free the same pointer twice?', undefined, ['Undefined behaviour: it may crash or corrupt memory', 'Nothing', 'It frees it twice as fast', 'A compile error'], 0, 'Setting pointers to NULL after free helps avoid this.'),
        spot('Leaky early return', 'This leaks when the file can’t be opened. Tap the line.', 'char *buf = malloc(100);\nFILE *f = fopen("data.txt", "r");\nif (f == NULL) return 1;\n/* … */\nfree(buf);', 3, 'The early return skips free(buf). Free it before returning.'),
        spot('Use after free', 'Tap the line that uses freed memory.', 'int *a = malloc(3 * sizeof *a);\na[0] = 1;\nfree(a);\nprintf("%d\\n", a[0]);', 4, 'After free, a points at memory you no longer own.'),
        lines('Clean exit', 'Free everything on the error path too.', ['char *buf = malloc(100);', 'if (buf == NULL) return 1;', 'FILE *f = fopen("data.txt", "r");', 'if (f == NULL) { free(buf); return 1; }', '/* use buf and f */', 'fclose(f);', 'free(buf);'],
          ['if (f == NULL) return 1;'], 'Every exit releases what was taken.'),
        tokens('Sanitizer build', 'Compile game.c with AddressSanitizer and debug information.', ['gcc', '-fsanitize=address', '-g', 'game.c', '-o game'], ['-Wall-asan', '--leaks'], 'Both flags together.'),
        quiz('Which tool?', 'You want a report of every leak when the program ends. Which command?', undefined, ['valgrind --leak-check=full ./game', 'gcc -Wall game.c', './game --leaks', 'free ./game'], 0, 'Valgrind watches the program as it runs.'),
      ],
    },
    // ───────────────────────── const and void* ─────────────────────────
    {
      title: 'const and void pointers', key: 12,
      lesson: [
        slide('Where const sits matters.', { kind: 'boxes', boxes: [['const int *p', 'the value is read-only'], ['int *const p', 'the pointer can’t move'], ['const int *const p', 'both']] }),
        slide('Mark a parameter const when the function only reads it. It documents the promise and the compiler enforces it.', undefined, 'size_t count_spaces(const char *s);'),
        slide('void * is a pointer to "anything". malloc returns one, and memcpy and qsort use them to work on any type.', undefined,
          'int a[3] = {1, 2, 3}, b[3];\nmemcpy(b, a, sizeof a);\n\nint cmp(const void *x, const void *y) {\n    int a = *(const int *)x, b = *(const int *)y;\n    return (a > b) - (a < b);\n}'),
      ],
      tasks: [
        quiz('Read-only value', 'Given const int *p = &x;, which line is NOT allowed?', undefined, ['*p = 5;', 'p = &y;', 'int v = *p;', 'printf("%d", *p);'], 0, 'The value can’t be changed through p.',
          { teach: { text: 'const before the * protects the value; after the * it fixes the pointer.', code: 'const int *p;   /* can’t write *p */\nint *const q = &x;   /* can’t move q */' } }),
        quiz('Fixed pointer', 'Given int *const p = &x;, which line is NOT allowed?', undefined, ['p = &y;', '*p = 5;', 'int v = *p;', 'printf("%d", *p);'], 0, 'The pointer itself is const.'),
        quiz('A promise', 'Why write size_t len(const char *s)?', undefined, ['It promises len won’t change the text', 'It makes it faster', 'It copies the string', 'It is required'], 0, 'Callers can pass text they don’t want changed.'),
        quiz('void *', 'What is a void * pointer?', undefined, ['A pointer to data of any type', 'A pointer that points nowhere', 'A function', 'An error'], 0, 'You must cast it before reading through it.'),
        quiz('memcpy', 'What does memcpy(b, a, sizeof a) do?', undefined, ['Copies all of a’s bytes into b', 'Compares a and b', 'Moves a into b and deletes a', 'Prints a'], 0, 'A fast byte-for-byte copy.'),
        spot('Broken promise', 'Tap the line the compiler rejects.', 'void shout(const char *s) {\n    s[0] = \'H\';\n}', 2, 's is const char *, so its characters can’t be changed.'),
        spot('No cast', 'This compare function won’t compile. Tap the line.', 'int cmp(const void *x, const void *y) {\n    return *x - *y;\n}', 2, 'You can’t read through a void *. Cast first: *(const int *)x.'),
        lines('Compare for qsort', 'Write a compare function that sorts ints from small to big.', ['int cmp(const void *x, const void *y) {', '    int a = *(const int *)x, b = *(const int *)y;', '    return (a > b) - (a < b);', '}'], ['    return x - y;'],
          '(a > b) - (a < b) gives -1, 0 or 1, and can’t overflow.'),
        quiz('Big first', 'How do you make that compare function sort from big to small?', undefined, ['Swap the roles: return (b > a) - (b < a);', 'Add 1', 'Use void *', 'It can’t be done'], 0, 'Reverse the comparison.'),
        tokens('Copy an array', 'Copy the array src into dst (same size).', ['memcpy(', 'dst,', 'src,', 'sizeof src', ');'], ['strcpy(', 'sizeof dst[0]'], 'Destination first, then source, then bytes.'),
      ],
    },
    // ───────────────────────── Binary files ─────────────────────────
    {
      title: 'Binary files', key: 13,
      lesson: [
        slide('Text files store numbers as digits; binary files store the raw bytes. Open binary files with "rb" and "wb".', { kind: 'boxes', boxes: [['text: 1234', '4 characters'], ['binary int', '4 raw bytes'], ['"rb" / "wb"', 'read / write binary']] }),
        slide('fwrite and fread move whole blocks: the address, the size of one item, how many, and the file. They return how many items they managed.', undefined, 'struct Score s = {"Ada", 95};\nFILE *f = fopen("scores.bin", "wb");\nfwrite(&s, sizeof s, 1, f);\nfclose(f);'),
        slide('fseek jumps to a position and ftell tells you where you are. Jump to record i with fseek(f, i * sizeof(record), SEEK_SET).', undefined, 'fseek(f, 0, SEEK_END);\nlong bytes = ftell(f);   // the file’s size'),
      ],
      tasks: [
        quiz('Binary mode', 'Which mode reads a binary file?', undefined, ['"rb"', '"r"', '"b"', '"w"'], 0, 'r for read, b for binary.',
          { teach: { text: 'fwrite/fread move raw records; check what they return.', code: 'while (fread(&s, sizeof s, 1, f) == 1) { … }' } }),
        quiz('Nothing read', 'fread(&s, sizeof s, 1, f) returns 0. What does that mean?', undefined, ['Nothing was read: end of file or an error', 'It read one item', 'It read 0 bytes successfully', 'It crashed'], 0, 'It returns how many whole items it read.'),
        quiz('Size', 'After fseek(f, 0, SEEK_END), what does ftell(f) give?', undefined, ['The file’s size in bytes', '0', 'The number of lines', 'The first byte'], 0, 'You are at the very end.'),
        quiz('Jump', 'How do you jump to the record at index 2 of a file of struct Score records?', undefined, ['fseek(f, 2 * sizeof(struct Score), SEEK_SET)', 'fseek(f, 2, SEEK_SET)', 'fseek(f, 3, SEEK_END)', 'ftell(f, 2)'], 0, 'Positions are counted in bytes.'),
        quiz('Another computer', 'Why might a binary file written on one computer read wrongly on another?', undefined, ['Type sizes, padding and byte order can differ', 'Binary files expire', 'They need a password', 'They are always text'], 0, 'That is why many formats use text, like JSON.'),
        spot('Half a record', 'Only part of the record is saved. Tap the line.', 'struct Score s = {"Ada", 95};\nFILE *f = fopen("scores.bin", "wb");\nfwrite(&s, sizeof(int), 1, f);', 3, 'Write the whole struct: sizeof s.'),
        spot('Text mode', 'Tap the line that opens a binary file in text mode.', 'FILE *f = fopen("image.bin", "r");\nfread(buf, 1, 512, f);', 1, 'Binary files should be opened with "rb".'),
        lines('Save a record', 'Save one score record safely.', ['FILE *f = fopen("scores.bin", "wb");', 'if (f == NULL) return 1;', 'fwrite(&s, sizeof s, 1, f);', 'fclose(f);'], ['fprintf(f, s);'], 'Open, check, write, close.'),
        lines('Read them all', 'Read records until the end of the file.', ['struct Score s;', 'while (fread(&s, sizeof s, 1, f) == 1) {', '    printf("%s %d\\n", s.name, s.points);', '}'], ['while (!feof(f)) {'],
          'Loop on fread’s result; feof only turns true after a read has already failed.'),
        tokens('File size', 'Find the file’s size.', ['fseek(f, 0, SEEK_END);', 'long size', '=', 'ftell(f);'], ['SEEK_START', 'sizeof(f)'], 'Jump to the end, then ask where you are.'),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: an address book', key: 14,
      lesson: [
        slide('Project: an address book that grows as you add people and saves to a file, using structs, the heap, realloc, strings and binary files.'),
        slide('Build it one function at a time:', { kind: 'list', name: 'the plan', items: ['the types: Contact and Book', 'add(), growing by doubling', 'find() by name', 'save() to a binary file', 'load() it back', 'main, freeing everything'] }),
        slide('A Book owns its items array, so freeing the book means freeing that array exactly once.'),
      ],
      tasks: [
        quiz('Who owns it?', 'The Book’s items array comes from realloc. When must it be freed?', undefined, ['Once, when the book is no longer needed', 'After every add', 'Never', 'Before every save'], 0, 'One allocation lifetime, one free.',
          { teach: 'Design the data first, then one function per job, and decide who frees what.' }),
        lines('Step 1: the types', 'Declare the types and an empty book.', ['struct Contact { char name[32]; char phone[16]; };', 'struct Book { struct Contact *items; int count, cap; };', 'struct Book book = {NULL, 0, 0};'], ['struct Book book = {0, NULL, 0};'],
          'Fields are filled in order: items, count, cap.'),
        lines('Step 2: add', 'Write add: grow by doubling when full, then copy the contact in.', ['int add(struct Book *b, const char *name, const char *phone) {', '    if (b->count == b->cap) {', '        int newcap = b->cap ? b->cap * 2 : 4;', '        struct Contact *tmp = realloc(b->items, newcap * sizeof *tmp);', '        if (tmp == NULL) return 0;', '        b->items = tmp;', '        b->cap = newcap;', '    }',
          '    snprintf(b->items[b->count].name, sizeof b->items[0].name, "%s", name);', '    snprintf(b->items[b->count].phone, sizeof b->items[0].phone, "%s", phone);', '    b->count++;', '    return 1;', '}'], ['        b->items = realloc(b->items, newcap);'],
          'realloc(NULL, …) works like malloc, so the first add needs no special case.'),
        quiz('First growth', 'The book starts with cap 0. What capacity does the first add choose?', undefined, ['4', '0', '8', '1'], 0, 'b->cap ? … : 4 picks 4 when cap is 0.'),
        lines('Step 3: find', 'Write find: the phone number for a name, or NULL.', ['const char *find(const struct Book *b, const char *name) {', '    for (int i = 0; i < b->count; i++)', '        if (strcmp(b->items[i].name, name) == 0) return b->items[i].phone;', '    return NULL;', '}'],
          ['        if (b->items[i].name == name) return b->items[i].phone;'], 'Compare text with strcmp.'),
        lines('Step 4: save', 'Write save: the count, then all the contacts.', ['int save(const struct Book *b, const char *path) {', '    FILE *f = fopen(path, "wb");', '    if (f == NULL) return 0;', '    fwrite(&b->count, sizeof b->count, 1, f);', '    fwrite(b->items, sizeof b->items[0], b->count, f);', '    fclose(f);', '    return 1;', '}'],
          ['    fwrite(b, sizeof b, 1, f);'], 'Saving the Book struct would save a pointer, not the contacts.'),
        spot('Lost array', 'This "clear" function leaks the whole array. Tap the line.', 'void clear(struct Book *b) {\n    b->items = NULL;\n    b->count = b->cap = 0;\n}', 2, 'Setting items to NULL loses the only pointer to the array. free(b->items) first.'),
        lines('Step 5: load', 'Write load: read the count, then add each contact.', ['int load(struct Book *b, const char *path) {', '    FILE *f = fopen(path, "rb");', '    if (f == NULL) return 0;', '    int n = 0;', '    if (fread(&n, sizeof n, 1, f) == 1) {', '        for (int i = 0; i < n; i++) {', '            struct Contact c;',
          '            if (fread(&c, sizeof c, 1, f) != 1) break;', '            add(b, c.name, c.phone);', '        }', '    }', '    fclose(f);', '    return 1;', '}'], ['    FILE *f = fopen(path, "r");'], 'Read in the same order as save wrote.'),
        quiz('Growing', 'With newcap = cap ? cap * 2 : 4, what is cap after 5 contacts have been added?', undefined, ['8', '5', '4', '10'], 0, '4 fits the first four; the fifth doubles it to 8.'),
        lines('Step 6: main', 'Tie it together and free everything.', ['int main(void) {', '    struct Book book = {NULL, 0, 0};', '    add(&book, "Ada", "555-0101");', '    add(&book, "Bo", "555-0199");', '    printf("%s\\n", find(&book, "Bo"));', '    save(&book, "book.bin");', '    free(book.items);', '    return 0;', '}'],
          ['    free(&book);'], 'book itself lives on the stack; only its items came from the heap.', { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 8, 2, 3, 9, 4, 10, 5, 11, 12, 6, 13, 14, 7],
};
