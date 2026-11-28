import type { Deepening } from '../kit.ts';
import { lines, quiz, slide, spot, tokens } from '../kit.ts';

const REPORT = '#include <stdio.h>\n\n#define N 4\n\ndouble average(const int s[], int n) {\n    int total = 0;\n    for (int i = 0; i < n; i++) total += s[i];\n    return (double)total / n;\n}\n\nint best(const int s[], int n) {\n    int b = 0;\n    for (int i = 1; i < n; i++) if (s[i] > s[b]) b = i;\n    return b;\n}\n\nint main(void) {\n    char names[N][10] = {"Ada", "Bo", "Cy", "Di"};\n    int scores[N] = {72, 95, 64, 89};\n    printf("Average: %.1f\\n", average(scores, N));\n    printf("Top: %s\\n", names[best(scores, N)]);\n    return 0;\n}';

/** C Intermediate, deepened to 14 days. Original days keep d01–d07; new days are d08–d14. */
export const cIntermediateDeep: Deepening = {
  title: 'C Intermediate in 14 Days',
  summary: 'Arrays, strings done safely, functions, recursion, grids, enums, multi-file programs, sorting, command-line tools and random numbers, ending with a class report program.',
  extra: {
    1: {
      slides: [slide('sizeof(a) / sizeof(a[0]) counts an array’s items: the whole size divided by the size of one item.', undefined, 'int a[5];\nsize_t count = sizeof(a) / sizeof(a[0]);   // 5')],
      tasks: [
        quiz('Count with sizeof', 'What does this print?', 'int a[5];\nprintf("%zu\\n", sizeof(a) / sizeof(a[0]));', ['5', '20', '4', '1'], 0, '20 bytes ÷ 4 bytes per int (on most machines) = 5 items.'),
        quiz('Passing an array', 'When you pass an array to a function, what does the function get?', undefined, ['A pointer to the first item, so it can change the original', 'A full copy', 'Only the first item', 'Its length'], 0, 'Arrays are never copied when passed.'),
        lines('Copy an array', 'Copy 5 numbers from a into b.', ['for (int i = 0; i < 5; i++) {', '    b[i] = a[i];', '}'], ['b = a;'], 'Arrays can’t be assigned with =; copy item by item (or use memcpy).'),
      ],
    },
    2: {
      slides: [slide('strcmp(a, b) gives 0 when the strings are equal, a negative number when a comes first in dictionary order, and a positive number when it comes after.', { kind: 'boxes', boxes: [['strcmp("cat", "cat")', '0'], ['strcmp("ant", "bee")', 'negative'], ['strcmp("bee", "ant")', 'positive']] })],
      tasks: [
        quiz('Equal', 'What does strcmp return for two equal strings?', undefined, ['0', '1', '-1', 'true'], 0, '0 means "no difference".'),
        quiz('== on text', 'What does a == b compare for two char arrays?', undefined, ['Their addresses, not their letters', 'Every letter', 'Their lengths', 'Nothing'], 0, 'Use strcmp to compare the letters.'),
        spot('== on strings', 'Typing yes never says match. Tap the line.', 'char answer[10];\nscanf("%9s", answer);\nif (answer == "yes") printf("match\\n");', 3, 'Compare text with strcmp(answer, "yes") == 0.'),
      ],
    },
    3: {
      slides: [slide('A function that receives an array can change the caller’s array, because it gets the array’s address, not a copy.', undefined, 'void zero(int a[]) { a[0] = 0; }   // changes the caller’s array')],
      tasks: [
        quiz('The change sticks', 'What does this print?', 'void zero(int a[]) { a[0] = 0; }\n\nint main(void) {\n    int n[2] = {5, 6};\n    zero(n);\n    printf("%d\\n", n[0]);\n    return 0;\n}', ['0', '5', '6', 'An error'], 0,
          'The function worked on the real array.'),
        quiz('Prototype', 'Why write int square(int x); above main?', undefined, ['So main can call square before its full definition appears', 'To run it twice', 'To make it faster', 'To print the result'], 0, 'The compiler reads top to bottom.'),
        lines('Declare first', 'Order a program that uses a function defined after main.', ['int square(int x);', 'int main(void) {', '    printf("%d\\n", square(3));', '    return 0;', '}', 'int square(int x) { return x * x; }'], ['square(int x);'],
          'Prototype, main, then the definition.'),
      ],
    },
    4: {
      slides: [slide('Each call waits for the call it makes to finish. Printing before the recursive call counts down; printing after it counts up.', undefined, 'void down(int n) { if (n == 0) return; printf("%d", n); down(n - 1); }   // 321\nvoid up(int n)   { if (n == 0) return; up(n - 1); printf("%d", n); }     // 123')],
      tasks: [
        quiz('Down', 'What does down(3) print?', 'void down(int n) {\n    if (n == 0) return;\n    printf("%d", n);\n    down(n - 1);\n}', ['321', '123', '3210', '0123'], 0, 'It prints before going deeper.'),
        quiz('Up', 'What does up(3) print?', 'void up(int n) {\n    if (n == 0) return;\n    up(n - 1);\n    printf("%d", n);\n}', ['123', '321', '0123', '3'], 0, 'It prints on the way back out, smallest first.'),
        lines('Digit sum', 'Write a recursive sum of a number’s digits.', ['int digits(int n) {', '    if (n < 10) return n;', '    return n % 10 + digits(n / 10);', '}'], ['    return digits(n);'], 'Take the last digit, then recurse on the rest.'),
      ],
    },
    5: {
      slides: [slide('grid[row][col]: the first index picks the row, the second the column. Two loops visit every cell.', undefined, 'for (int r = 0; r < 3; r++)\n    for (int c = 0; c < 4; c++)\n        grid[r][c] = 0;')],
      tasks: [
        quiz('Corner', 'For int g[3][4], which is the bottom-right cell?', undefined, ['g[2][3]', 'g[3][4]', 'g[4][3]', 'g[3][2]'], 0, 'Rows 0–2, columns 0–3.'),
        quiz('How many?', 'How many ints does int g[3][4] hold?', undefined, ['12', '7', '34', '3'], 0, '3 rows of 4.'),
        lines('Column sum', 'Add up column 1 of a 3-row grid.', ['int sum = 0;', 'for (int r = 0; r < 3; r++) {', '    sum += g[r][1];', '}'], ['    sum += g[1][r];'], 'The row changes; the column stays 1.'),
      ],
    },
    6: {
      slides: [slide('Binary search only works on sorted data: it looks at the middle and throws away the half that can’t hold the value.')],
      tasks: [
        quiz('Sorted first', 'Which array can binary search search?', undefined, ['{1, 4, 7, 9}', '{4, 1, 9, 7}', '{9, 1, 4, 7}', 'Any array'], 0, 'It must be in order.'),
        quiz('Steps', 'About how many steps does binary search need for 1,000 sorted items?', undefined, ['10', '500', '1,000', '100'], 0, 'Halving 1,000 ten times reaches 1.'),
        spot('Lost value', 'After this swap both items are the same. Tap the line.', 'int t = a[i];\na[i] = a[j];\na[j] = a[i];', 3, 'a[i] was already overwritten. Use the saved copy: a[j] = t;'),
      ],
    },
  },
  days: [
    // ───────────────────────── Safe strings ─────────────────────────
    {
      title: 'Strings, done safely', key: 8,
      lesson: [
        slide('<string.h> has tools for text. They don’t check sizes, so the destination must have room.', { kind: 'boxes', boxes: [['strlen(s)', 'length, without the \\0'], ['strcpy(d, s)', 'copy s into d'], ['strcat(d, s)', 'add s to the end of d'], ['strcmp(a, b)', '0 if equal']] }),
        slide('snprintf builds text safely: it never writes more than the size you give, and always ends the text with \\0.', undefined, 'char msg[20];\nsnprintf(msg, sizeof msg, "Level %d", 3);   // "Level 3"'),
        slide('sscanf reads values out of a string, the way scanf reads from the keyboard. It returns how many values it managed to read.', undefined, 'int a, b;\nint n = sscanf("12 34", "%d %d", &a, &b);   // n is 2'),
      ],
      tasks: [
        quiz('Length', 'What does strlen("robot") give?', undefined, ['5', '6', '4', '0'], 0, 'It counts letters, not the hidden \\0.',
          { teach: { text: 'Know how big your buffers are, and prefer snprintf for building text.', code: 'snprintf(buf, sizeof buf, "%s-%d", name, n);' } }),
        quiz('Join', 'What does this print?', 'char s[20] = "sea";\nstrcat(s, "side");\nprintf("%s\\n", s);', ['seaside', 'sea', 'side', 'sea side'], 0, 'strcat adds to the end, with no space.'),
        quiz('Dictionary order', 'What does strcmp("apple", "banana") give?', undefined, ['A negative number (apple comes first)', '0', 'A positive number', 'An error'], 0, 'a comes before b.'),
        quiz('snprintf', 'What text does msg hold?', 'char msg[20];\nsnprintf(msg, sizeof msg, "%d-%d", 3, 4);', ['"3-4"', '"%d-%d"', '"34"', '"7"'], 0, 'The placeholders are filled in, just like printf.'),
        quiz('How many read?', 'What does n hold?', 'int a, b;\nint n = sscanf("7 x", "%d %d", &a, &b);', ['1', '2', '0', '7'], 0, 'It reads 7, then x is not a number, so it stops after one.'),
        spot('No room', 'This writes past the end of the array. Tap the line.', 'char name[4];\nstrcpy(name, "Alexander");', 2, '"Alexander" needs 10 chars (with \\0), but name has 4.'),
        spot('Backwards test', 'This welcomes people when the passwords DON’T match. Tap the line.', 'if (strcmp(typed, secret)) {\n    printf("Welcome!\\n");\n}', 1, 'strcmp gives 0 (false) for a match. Test strcmp(typed, secret) == 0.'),
        lines('Build a label', 'Safely build the text "Player 2: 50 pts".', ['char label[32];', 'int player = 2, points = 50;', 'snprintf(label, sizeof label, "Player %d: %d pts", player, points);', 'printf("%s\\n", label);'], ['sprintf(label, "Player %d", player);'],
          'snprintf never writes past sizeof label.'),
        lines('Read a date', 'Pull day, month and year out of "25/12/2026".', ['int d, m, y;', 'if (sscanf("25/12/2026", "%d/%d/%d", &d, &m, &y) == 3) {', '    printf("Month %d\\n", m);', '}'], ['sscanf("25/12/2026", "%d %d %d", d, m, y);'],
          'The pattern matches the slashes, and every value needs &.'),
        tokens('Copy safely', 'Copy src into dst without overflowing dst.', ['snprintf(', 'dst,', 'sizeof dst,', '"%s",', 'src', ');'], ['strcpy(', 'sizeof src'], 'The size limit is the destination’s.'),
      ],
    },
    // ───────────────────────── enum ─────────────────────────
    {
      title: 'enum and typedef', key: 9,
      lesson: [
        slide('An enum gives names to a set of choices. Underneath they are ints, counting from 0.', undefined, 'enum Day { MON, TUE, WED };   // MON is 0, TUE 1, WED 2\nenum Day today = TUE;'),
        slide('You can pick the numbers yourself; the names after carry on counting.', undefined, 'enum Level { EASY = 1, MEDIUM, HARD };   // 1, 2, 3'),
        slide('typedef gives a type a new, shorter name. Enums and switch go together perfectly.', undefined,
          'typedef enum { RED, GREEN, BLUE } Color;\nColor c = GREEN;\nswitch (c) {\n    case RED: printf("stop\\n"); break;\n    case GREEN: printf("go\\n"); break;\n    default: printf("wait\\n");\n}'),
      ],
      tasks: [
        quiz('From 0', 'In enum Day { MON, TUE, WED };, what number is WED?', undefined, ['2', '3', '1', '0'], 0, 'MON 0, TUE 1, WED 2.',
          { teach: { text: 'enum names a set of choices; typedef gives a type a short name.', code: 'typedef enum { EASY, HARD } Level;' } }),
        quiz('Carrying on', 'In enum Level { EASY = 1, MEDIUM, HARD };, what is HARD?', undefined, ['3', '2', '1', '0'], 0, 'EASY 1, MEDIUM 2, HARD 3.'),
        quiz('Why?', 'Why use an enum instead of the numbers 0, 1, 2?', undefined, ['The names say what each value means', 'They are faster', 'They use less memory', 'Numbers aren’t allowed'], 0, 'case RED is clearer than case 0.'),
        quiz('typedef', 'After typedef unsigned int Score;, what is Score?', undefined, ['Another name for unsigned int', 'A new variable', 'A function', 'A struct'], 0, 'A nickname for a type.'),
        quiz('Switch on a colour', 'What does this print?', 'typedef enum { RED, GREEN, BLUE } Color;\nColor c = BLUE;\nswitch (c) {\n    case RED: printf("stop\\n"); break;\n    case GREEN: printf("go\\n"); break;\n    default: printf("wait\\n");\n}', ['wait', 'go', 'stop', 'Nothing'], 0,
          'BLUE has no case, so default runs.'),
        quiz('Its value', 'What does this print?', 'enum Size { SMALL = 10, MEDIUM, LARGE };\nprintf("%d\\n", LARGE);', ['12', '11', '2', '10'], 0, '10, 11, 12.'),
        spot('Missing break', 'Picking EASY prints both messages. Tap the line.', 'switch (level) {\n    case EASY: printf("Relax\\n");\n    case HARD: printf("Focus!\\n"); break;\n}', 2, 'case EASY needs a break.'),
        spot('Unknown name', 'Tap the line the compiler rejects.', 'enum Dir { UP, DOWN, LEFT, RIGHT };\nenum Dir d = FORWARD;', 2, 'FORWARD isn’t one of Dir’s names.'),
        lines('Traffic light', 'Make a Light type and a variable holding AMBER.', ['typedef enum {', '    RED, AMBER, GREEN', '} Light;', 'Light now = AMBER;'], ['Light now = "AMBER";'], 'Enum values are names, not text.'),
        tokens('An enum', 'Declare enum Pet with CAT, DOG and FISH.', ['enum Pet', '{', 'CAT, DOG, FISH', '}', ';'], ['enum Pet =', '"CAT"'], 'Don’t forget the semicolon after the brace.'),
      ],
    },
    // ───────────────────────── Several files ─────────────────────────
    {
      title: 'Programs in several files', key: 10,
      lesson: [
        slide('Big programs are split into files. A header (.h) declares what a file offers; its .c file defines it.', undefined,
          '// maths.h\nint square(int x);\n\n// maths.c\n#include "maths.h"\nint square(int x) { return x * x; }\n\n// main.c\n#include "maths.h"'),
        slide('Your own headers use quotes; system headers use angle brackets. Compile all the .c files together.', undefined, '#include <stdio.h>   // the system’s\n#include "maths.h"   // yours\n\ngcc main.c maths.c -o app'),
        slide('Include guards stop a header being pasted in twice. extern declares a global variable that is defined in another file.', undefined, '#ifndef MATHS_H\n#define MATHS_H\nint square(int x);\nextern int calls;\n#endif'),
      ],
      tasks: [
        quiz('In a header', 'What usually goes in a header file?', undefined, ['Declarations: which functions and types exist', 'The full code of every function', 'main', 'Only comments'], 0, 'Headers are the menu; .c files are the kitchen.',
          { teach: { text: 'Declare in .h, define in .c, compile the .c files together.', code: 'gcc main.c maths.c -o app' } }),
        quiz('Quotes or brackets', 'Which includes your own header util.h?', undefined, ['#include "util.h"', '#include <util.h>', '#import util.h', 'include util'], 0, 'Quotes search your project folder first.'),
        quiz('Build both', 'main.c uses a function from util.c. Which command builds the program?', undefined, ['gcc main.c util.c -o app', 'gcc main.c -o app', 'gcc util.h -o app', 'gcc main.c util.h'], 0, 'Every .c file must be compiled.'),
        quiz('Guards', 'What do #ifndef / #define / #endif in a header prevent?', undefined, ['The header being included twice', 'Compiling at all', 'Warnings', 'Using its functions'], 0, 'Twice would mean duplicate declarations.'),
        quiz('extern', 'What does extern int score; in a header mean?', undefined, ['score is defined in some other .c file', 'Make a new score', 'score is constant', 'Delete score'], 0, 'It promises the variable exists somewhere.'),
        spot('No end', 'The compiler complains at the end of the file. Tap the line that needs a partner.', '#ifndef SHAPES_H\n#define SHAPES_H\nint area(int w, int h);', 1, '#ifndef needs a matching #endif at the end.'),
        spot('Not linked', 'The build fails with "undefined reference to area" (area is in shapes.c). Tap the wrong command.', 'gcc main.c -o app', 1, 'Compile shapes.c too: gcc main.c shapes.c -o app.'),
        lines('A header', 'Write a guarded header for shapes.', ['#ifndef SHAPES_H', '#define SHAPES_H', 'int area(int w, int h);', '#endif'], ['#define SHAPES_H;'], 'No semicolons on # lines.'),
        lines('Using it', 'Write a main.c that uses shapes.h.', ['#include <stdio.h>', '#include "shapes.h"', 'int main(void) {', '    printf("%d\\n", area(3, 4));', '    return 0;', '}'], ['#include <shapes.h>'], 'Your own header goes in quotes.'),
        tokens('Build it', 'Build a program called game from main.c and board.c.', ['gcc', 'main.c', 'board.c', '-o game'], ['board.h', '-c'], 'Headers are never listed on the command line.'),
      ],
    },
    // ───────────────────────── More sorting ─────────────────────────
    {
      title: 'Selection and insertion sort', key: 11,
      lesson: [
        slide('Selection sort: find the smallest item, swap it to the front, then repeat on the rest.', { kind: 'list', name: '[5, 3, 8, 1]', items: ['smallest is 1 → [1, 3, 8, 5]', 'next smallest is 3 → [1, 3, 8, 5]', 'then 5 → [1, 3, 5, 8]'] }),
        slide('Insertion sort: take each item and slide it left into place among the sorted ones, like sorting cards in your hand.', undefined,
          'for (int i = 1; i < n; i++) {\n    int x = a[i], j = i - 1;\n    while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }\n    a[j + 1] = x;\n}'),
        slide('Both need about n × n steps for n items. For big arrays use qsort, which needs about n × log n.'),
      ],
      tasks: [
        quiz('One swap', 'Selection sort on [5, 3, 8, 1]: what is the array after the first swap?', undefined, ['[1, 3, 8, 5]', '[3, 5, 8, 1]', '[1, 5, 3, 8]', '[5, 3, 1, 8]'], 0, '1 is the smallest; it swaps places with 5.',
          { teach: { text: 'Selection sort picks the smallest each time; insertion sort slides each item into place.', code: 'if (a[j] < a[min]) min = j;' } }),
        quiz('Insertion', 'Insertion sort on [4, 2, 3]: what is the array once 2 has been placed?', undefined, ['[2, 4, 3]', '[2, 3, 4]', '[4, 3, 2]', '[3, 2, 4]'], 0, '2 slides in front of 4; 3 hasn’t moved yet.'),
        quiz('Cost', 'Sorting 1,000 items with selection sort takes roughly how many comparisons?', undefined, ['About 500,000', 'About 1,000', 'About 10', 'About 1,000,000,000'], 0, '1,000 × 999 ÷ 2.'),
        quiz('Nearly sorted', 'Which sort is very fast when the array is already almost sorted?', undefined, ['Insertion sort', 'Selection sort', 'Both equally', 'Neither'], 0, 'Items barely move, so the inner loop stops at once.'),
        quiz('A million', 'Which is best for sorting a million numbers in C?', undefined, ['qsort', 'Selection sort', 'Insertion sort', 'Bubble sort'], 0, 'n × n would be a trillion steps.'),
        spot('Wrong way round', 'This sorts from biggest to smallest by mistake. Tap the line.', 'int min = i;\nfor (int j = i + 1; j < n; j++)\n    if (a[j] > a[min]) min = j;', 3, 'It finds the biggest. Use a[j] < a[min].'),
        spot('Off the front', 'Insertion sort reads a[-1]. Tap the line.', 'int x = a[i], j = i - 1;\nwhile (a[j] > x) {\n    a[j + 1] = a[j];\n    j--;\n}', 2, 'It must stop at the start: while (j >= 0 && a[j] > x).'),
        lines('Selection sort', 'Put selection sort together.', ['for (int i = 0; i < n - 1; i++) {', '    int min = i;', '    for (int j = i + 1; j < n; j++) if (a[j] < a[min]) min = j;', '    int t = a[i]; a[i] = a[min]; a[min] = t;', '}'], ['    int min = 0;'],
          'Each pass starts searching at i.'),
        quiz('Stable', 'A sort is stable if equal items keep their original order. Which is stable?', undefined, ['Insertion sort', 'Selection sort (the usual swapping version)', 'Both', 'Neither'], 0, 'Selection sort’s long-distance swaps can reorder equal items.'),
        tokens('qsort it', 'Sort the n ints in a with qsort and a compare function cmp.', ['qsort(', 'a,', 'n,', 'sizeof a[0],', 'cmp', ');'], ['sizeof n', '&cmp('], 'Array, count, size of one item, compare function.'),
      ],
    },
    // ───────────────────────── Command line ─────────────────────────
    {
      title: 'Command-line programs', key: 12,
      lesson: [
        slide('main can receive the words typed after the program’s name: argc counts them and argv holds them as strings. argv[0] is the program itself.', undefined,
          'int main(int argc, char *argv[]) {\n    printf("%d\\n", argc);\n    for (int i = 1; i < argc; i++) printf("%s\\n", argv[i]);\n    return 0;\n}'),
        slide('Running ./greet Ada Max gives argc = 3.', { kind: 'boxes', boxes: [['argv[0]', '"./greet"'], ['argv[1]', '"Ada"'], ['argv[2]', '"Max"']] }),
        slide('Arguments are text. atoi turns "42" into 42 (and gives 0 for text that isn’t a number). Return a non-zero code from main when something went wrong.', undefined,
          'if (argc < 2) {\n    printf("usage: ./square N\\n");\n    return 1;\n}\nint n = atoi(argv[1]);'),
      ],
      tasks: [
        quiz('Counting words', 'You run ./app hi there. What is argc?', undefined, ['3', '2', '1', '0'], 0, 'The program’s own name counts too.',
          { teach: { text: 'argc counts the words, argv holds them; atoi turns text into numbers.', code: 'int main(int argc, char *argv[])' } }),
        quiz('First word', 'You run ./app hi there. What is argv[1]?', undefined, ['"hi"', '"./app"', '"there"', '2'], 0, 'argv[0] is the program.'),
        quiz('Text to number', 'What does atoi("42") give?', undefined, ['42', '"42"', '4', '0'], 0, 'It returns an int.'),
        quiz('Not a number', 'What does atoi("abc") give?', undefined, ['0', 'abc', 'An error', '-1'], 0, 'atoi can’t report errors; it just gives 0.'),
        quiz('Exit code', 'What does return 1; from main usually mean?', undefined, ['Something went wrong', 'Success', 'Loop again', 'Print 1'], 0, '0 means success.'),
        spot('Unchecked', 'Running ./square with no number crashes. Tap the line that needs a check before it.', 'int main(int argc, char *argv[]) {\n    int n = atoi(argv[1]);\n    printf("%d\\n", n * n);\n    return 0;\n}', 2,
          'With no arguments argv[1] doesn’t exist. Check if (argc < 2) first.'),
        spot('Maths on text', 'This won’t compile. Tap the line.', 'int main(int argc, char *argv[]) {\n    int total = argv[1] + argv[2];\n    return 0;\n}', 2, 'Convert first: atoi(argv[1]) + atoi(argv[2]).'),
        lines('Add two', 'Add the two numbers given on the command line.', ['int main(int argc, char *argv[]) {', '    if (argc < 3) return 1;', '    printf("%d\\n", atoi(argv[1]) + atoi(argv[2]));', '    return 0;', '}'],
          ['    printf("%d\\n", argv[1] + argv[2]);'], 'Check the count, convert, then add.'),
        quiz('Backwards', 'You run ./echo Hi Bo. What does this print?', 'for (int i = argc - 1; i >= 1; i--)\n    printf("%s ", argv[i]);', ['Bo Hi', 'Hi Bo', './echo Hi Bo', 'Bo Hi ./echo'], 0, 'It goes from the last word down to argv[1].'),
        tokens('main with arguments', 'Write main so it can receive arguments.', ['int main(', 'int argc,', 'char *argv[]', ')'], ['string args[]', 'int argv,'], 'argc first, then the array of strings.'),
      ],
    },
    // ───────────────────────── Random ─────────────────────────
    {
      title: 'Random numbers', key: 13,
      lesson: [
        slide('rand() gives a big random-looking number. % and + squeeze it into the range you want: rand() % 6 + 1 is a dice roll.', undefined, '#include <stdlib.h>\nint roll = rand() % 6 + 1;   // 1 to 6'),
        slide('rand() gives the SAME sequence every run unless you seed it once with srand, usually from the clock.', undefined, '#include <time.h>\nsrand(time(NULL));   // once, at the start of main'),
        slide('For a range from low to high: rand() % (high - low + 1) + low.', { kind: 'boxes', boxes: [['rand() % 6 + 1', '1 to 6'], ['rand() % 10', '0 to 9'], ['rand() % 11 + 20', '20 to 30']] }),
      ],
      tasks: [
        quiz('Dice', 'Which gives a dice roll from 1 to 6?', undefined, ['rand() % 6 + 1', 'rand() % 6', 'rand() % 7', 'rand(6)'], 0, '% 6 gives 0 to 5; + 1 shifts it.',
          { teach: { text: 'Seed once with srand(time(NULL)), then use rand() % size + start.', code: 'int roll = rand() % 6 + 1;' } }),
        quiz('Same every time', 'A game uses rand() but never calls srand. What happens?', undefined, ['It gets the same "random" numbers every run', 'It crashes', 'It is more random', 'It only gives 0'], 0, 'Handy for testing, boring for playing.'),
        quiz('Seed once', 'Where should srand(time(NULL)) go?', undefined, ['Once, at the start of main', 'Before every rand()', 'Inside every loop', 'Nowhere'], 0, 'Seeding again restarts the sequence.'),
        quiz('Range', 'Which gives a number from 20 to 30?', undefined, ['rand() % 11 + 20', 'rand() % 30 + 20', 'rand() % 10 + 20', 'rand() % 20 + 10'], 0, '11 possible values, starting at 20.'),
        quiz('Coin', 'What can rand() % 2 be?', undefined, ['0 or 1', '1 or 2', '0, 1 or 2', 'Only 1'], 0, 'The remainder after dividing by 2.'),
        spot('Re-seeded', 'Rolling in a quick loop gives the same number again and again. Tap the line.', 'for (int i = 0; i < 5; i++) {\n    srand(time(NULL));\n    printf("%d\\n", rand() % 6 + 1);\n}', 2,
          'Seeding every round restarts the sequence (the time is the same within a second). Seed once, before the loop.'),
        spot('A zero', 'This dice can roll a 0. Tap the line.', 'int roll = rand() % 6;\nprintf("You rolled %d\\n", roll);', 1, 'rand() % 6 is 0 to 5. Add 1.'),
        lines('Two dice', 'Roll two dice and print the total.', ['srand(time(NULL));', 'int a = rand() % 6 + 1;', 'int b = rand() % 6 + 1;', 'printf("Total: %d\\n", a + b);'], ['int a = rand(6);'], 'Seed, roll twice, add.'),
        quiz('Totals', 'Two dice are added together. Which totals are possible?', undefined, ['2 to 12', '1 to 12', '0 to 12', '2 to 6'], 0, '1 + 1 up to 6 + 6.'),
        tokens('Random letter', 'Pick a random capital letter.', ['char c', '=', '\'A\'', '+ rand() % 26', ';'], ['\'Z\'', 'rand() % 27'], '26 letters after A, counting A itself.'),
      ],
    },
    // ───────────────────────── Project ─────────────────────────
    {
      title: 'Project: a class report', key: 14,
      lesson: [
        slide('Project: a program that reports on a class: the average score and the top student. It uses arrays, strings, functions and a constant.'),
        slide('Build it one piece at a time:', { kind: 'list', name: 'the plan', items: ['the data: names and scores', 'average(scores, n)', 'best(scores, n)', 'main prints the report'] }),
        slide('The finished program:', undefined, REPORT),
      ],
      tasks: [
        quiz('Why functions?', 'Why put average and best in their own functions?', undefined, ['Each can be written, tested and reused on its own', 'C requires it', 'It runs faster', 'To use more memory'], 0, 'Small, named pieces are easy to check.',
          { teach: 'Data first, then one function per job, then main ties them together.' }),
        lines('Step 1: the data', 'Set up the names and scores.', ['#define N 4', 'char names[N][10] = {"Ada", "Bo", "Cy", "Di"};', 'int scores[N] = {72, 95, 64, 89};'], ['char names[N] = {"Ada", "Bo", "Cy", "Di"};'],
          'Several names need a 2D char array: N names of up to 9 letters.'),
        lines('Step 2: average', 'Write the average function.', ['double average(const int s[], int n) {', '    int total = 0;', '    for (int i = 0; i < n; i++) total += s[i];', '    return (double)total / n;', '}'], ['    return total / n;'],
          'Cast to double, or the decimals are lost.'),
        quiz('The average', 'What does average return for {72, 95, 64, 89}?', undefined, ['80.0', '79.75', '320', '4'], 0, '320 ÷ 4.'),
        lines('Step 3: best', 'Write best: it returns the POSITION of the top score.', ['int best(const int s[], int n) {', '    int b = 0;', '    for (int i = 1; i < n; i++) if (s[i] > s[b]) b = i;', '    return b;', '}'], ['    return s[b];'],
          'Returning the position lets main look up the name.'),
        quiz('Top student', 'Which name does the program print as Top?', undefined, ['Bo', 'Ada', 'Di', 'Cy'], 0, '95 is the highest score, at position 1.'),
        spot('Lost decimals', 'The average is always a whole number. Tap the line.', 'double average(const int s[], int n) {\n    int total = 0;\n    for (int i = 0; i < n; i++) total += s[i];\n    return total / n;\n}', 4, 'int ÷ int. Write (double)total / n.'),
        quiz('const', 'Why is the parameter written const int s[]?', undefined, ['It promises the function won’t change the scores', 'It makes it faster', 'It copies the array', 'It is required'], 0, 'The compiler stops any accidental change.'),
        quiz('First line', 'What is the first line the program prints?', undefined, ['Average: 80.0', 'Average: 80', 'Top: Bo', 'Average: 79.8'], 0, '%.1f always shows one decimal.'),
        lines('Step 4: main', 'Put main in order.', ['int main(void) {', '    char names[N][10] = {"Ada", "Bo", "Cy", "Di"};', '    int scores[N] = {72, 95, 64, 89};', '    printf("Average: %.1f\\n", average(scores, N));', '    printf("Top: %s\\n", names[best(scores, N)]);', '    return 0;', '}'],
          ['    printf("Top: %s\\n", best(scores, N));'], 'best gives a position; names[…] turns it into a name.', { kind: 'challenge' }),
      ],
    },
  ],
  order: [1, 2, 8, 3, 9, 10, 4, 5, 11, 6, 12, 13, 14, 7],
};
