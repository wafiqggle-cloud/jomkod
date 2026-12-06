// Modules 1-5. Block types: p, h, ul, ol, table, code, work, tip, rem, fig, check.
// code runs use [[value]] for what the user types; tests derive stdin and expected stdout from it.
const MODULES = [
{
  id: 1, title: `Computers & number systems`,
  blurb: `How a computer runs a program, the languages and translators involved, and how data is stored in binary.`,
  refs: [`SC015 Topic 1`, `SC025 Topic 1`, `CSC128 Ch 1`, `Intro to Computing`],
  lessons: [
    { title: `The computer system & IPO`, mins: 8, body: [
      ['p', `A computer takes <b>input</b>, <b>processes</b> it by following a program, <b>stores</b> data and produces <b>output</b>. Lecturers call this the IPO model, and almost every problem you solve in first year starts by naming those parts.`],
      ['table', ['Part', 'What it does', 'Examples'], [
        ['Input devices', 'Send data into the computer', 'Keyboard, mouse, scanner, microphone, sensors'],
        ['CPU', 'Runs instructions. The control unit (CU) directs each step, the arithmetic logic unit (ALU) calculates and compares, registers hold the values being worked on.', 'Intel Core, AMD Ryzen, Apple M-series'],
        ['Main memory', 'Holds the running program and its data. RAM is volatile: it is cleared when the power goes off. ROM keeps the start-up instructions.', '8 GB or 16 GB RAM'],
        ['Storage', 'Keeps files after the power is off', 'SSD, hard disk, pendrive, cloud storage'],
        ['Output devices', 'Show or send out results', 'Monitor, printer, speakers'],
      ]],
      ['h', `Hardware, software and people`],
      ['p', `Hardware is the physical parts. Software is the programs: <b>system software</b> (the operating system such as Windows, macOS, Linux or Android, plus utilities and translators) runs the machine, and <b>application software</b> (browsers, word processors, games) does jobs for users. A complete computer system also includes the data and the people who use it.`],
      ['h', `The machine cycle`],
      ['p', `The CPU repeats four steps billions of times a second: <b>fetch</b> an instruction from memory, <b>decode</b> it, <b>execute</b> it, and <b>store</b> the result.`],
      ['tip', `Exam questions often describe a device, such as a self-checkout machine, and ask you to name its input, process, output and storage. Practise on things around you: an ATM, a smart watch, a parking gate.`],
      ['check', {q: `A barcode scanner at a shop's checkout is an example of…`, o: [`An input device`, `An output device`, `Storage`, `A processor`], a: 0, why: `It reads the barcode and sends the data into the computer.`}],
    ]},
    { title: `Programming languages & translators`, mins: 9, body: [
      ['p', `A program is a set of instructions written in a programming language. Languages sit at different levels, from the CPU's own binary up to languages that read almost like English.`],
      ['table', ['Level', 'Example'], [
        ['Machine language', '<code>10110000 01100001</code>'],
        ['Assembly language', '<code>MOV AL, 61h</code>'],
        ['High-level language', '<code>total = price * qty</code>'],
        ['Fourth generation', '<code>SELECT name FROM student</code>'],
      ]],
      ['h', `Translators`],
      ['ul', [
        `<b>Assembler</b>: turns assembly language into machine code.`,
        `<b>Compiler</b>: translates the whole source program into machine code before it runs, and lists all the syntax errors it finds. C and C++ are compiled.`,
        `<b>Interpreter</b>: translates and runs one statement at a time, and stops at the first error. Python is usually interpreted.`,
        `<b>Java uses both</b>: the compiler turns <code>.java</code> files into bytecode (<code>.class</code>), and the Java Virtual Machine runs that bytecode on any device.`,
      ]],
      ['check', {q: `A program is translated and run one statement at a time, and it stops at the first error. What does the translating?`, o: [`An interpreter`, `A compiler`, `An assembler`, `A CPU`], a: 0, why: `An interpreter translates and runs one statement at a time. A compiler translates the whole program first.`}],
      ['h', `Programming paradigms`],
      ['ul', [
        `<b>Procedural (structured)</b>: a program is a sequence of steps grouped into functions. C works this way, and so do C++ and Python when used procedurally.`,
        `<b>Object-oriented</b>: a program is built from objects that hold data and behaviour. Java, C++ and Python all support it.`,
        `Others you will meet later include functional, logic and event-driven programming (for example, apps that react to button clicks).`,
      ]],
      ['h', `Three kinds of error`],
      ['ul', [
        `<b>Syntax error</b>: the code breaks the language's rules, such as a missing semicolon. The compiler or interpreter reports it.`,
        `<b>Runtime error</b>: the program crashes while running, such as dividing by zero.`,
        `<b>Logic error</b>: the program runs but gives the wrong answer, such as using + where you meant *.`,
      ]],
      ['tip', `"Compare a compiler and an interpreter" is a classic question. Cover: whole program versus one statement at a time, when errors are reported, speed when running, and whether an executable file is produced.`],
      ['check', {q: `Which translator converts the whole source program before it runs?`, o: [`Compiler`, `Interpreter`, `Assembler`, `Debugger`], a: 0, why: `A compiler translates everything first and produces an executable. An interpreter works one statement at a time.`}],
    ]},
    { title: `Number systems`, mins: 14, body: [
      ['p', `Computers store everything as bits, 0 and 1. You need to convert between four bases: <b>binary</b> (base 2), <b>octal</b> (base 8), <b>decimal</b> (base 10) and <b>hexadecimal</b> (base 16, digits 0–9 then A–F).`],
      ['h', `Any base to decimal: place values`],
      ['p', `Multiply each digit by the base raised to its position, counting from 0 on the right, then add.`],
      ['work', `1011₂  = 1×2³ + 0×2² + 1×2¹ + 1×2⁰\n       = 8 + 0 + 2 + 1\n       = 11₁₀\n\n2F₁₆   = 2×16¹ + 15×16⁰ = 32 + 15 = 47₁₀`],
      ['h', `Decimal to binary: keep dividing by 2`],
      ['p', `Divide by 2 and write down each remainder until the quotient is 0. Read the remainders from the bottom up. For octal or hexadecimal, divide by 8 or 16 instead.`],
      ['work', `25 ÷ 2 = 12  remainder 1   ↑\n12 ÷ 2 =  6  remainder 0   │\n 6 ÷ 2 =  3  remainder 0   │ read\n 3 ÷ 2 =  1  remainder 1   │ upwards\n 1 ÷ 2 =  0  remainder 1   │\n\n25₁₀ = 11001₂     check: 16 + 8 + 1 = 25`],
      ['h', `Binary to octal or hex: group the bits`],
      ['p', `One octal digit is exactly 3 bits and one hex digit is exactly 4 bits. Group from the right and pad the left with zeros.`],
      ['work', `110101110₂ → 110 101 110      → 6 5 6 → 656₈\n110101110₂ → 0001 1010 1110  → 1 A E → 1AE₁₆\n\ncheck: 256 + 128 + 32 + 8 + 4 + 2 = 430₁₀`],
      ['fig', 'converter'],
      ['table', ['Decimal', 'Binary', 'Octal', 'Hex'], [
        ['10', '1010', '12', 'A'], ['11', '1011', '13', 'B'], ['12', '1100', '14', 'C'],
        ['13', '1101', '15', 'D'], ['14', '1110', '16', 'E'], ['15', '1111', '17', 'F'],
      ]],
      ['tip', `Always show your working: the division table or the place-value sum. Marks are given for the steps, not only the final answer.`],
      ['check', {q: `What is 2F₁₆ in decimal?`, o: [`47`, `32`, `215`, `45`], a: 0, why: `2 × 16 + 15 = 47.`}],
    ]},
    { title: `Bits, bytes & coding schemes`, mins: 8, body: [
      ['p', `A <b>bit</b> is one 0 or 1, and 8 bits make a <b>byte</b>. With n bits you can make 2ⁿ different patterns, so one byte holds 256 values (0 to 255).`],
      ['table', ['Unit', 'Size'], [
        ['Nibble', '4 bits'], ['Byte', '8 bits'], ['Kilobyte (KB)', '1,024 bytes (2¹⁰)'],
        ['Megabyte (MB)', '1,024 KB'], ['Gigabyte (GB)', '1,024 MB'], ['Terabyte (TB)', '1,024 GB'],
      ]],
      ['p', `Drive makers count 1 KB as 1,000 bytes, which is why a "1 TB" drive shows about 931 GB on your laptop.`],
      ['h', `Coding schemes for text`],
      ['ul', [
        `<b>ASCII</b>: a 7-bit code for 128 characters (English letters, digits, symbols, control codes). 'A' is 65, 'a' is 97 and '0' is 48.`,
        `<b>Extended ASCII</b>: 8 bits, 256 characters, adding accented letters and symbols.`,
        `<b>EBCDIC</b>: an 8-bit code used on IBM mainframes.`,
        `<b>Unicode</b>: one number for every character in every script, including Jawi, Chinese and Tamil. UTF-8 stores each character in 1 to 4 bytes and is used by most web pages.`,
      ]],
      ['code', {
cpp: `#include <iostream>
using namespace std;

int main() {
    char letter = 'A';
    int code = letter;              // char -> int gives its code
    cout << letter << " has code " << code << endl;
    cout << "Code 97 is " << char(97) << endl;
    return 0;
}`,
java: `public class Main {
    public static void main(String[] args) {
        char letter = 'A';
        int code = letter;              // char -> int gives its code
        System.out.println(letter + " has code " + code);
        System.out.println("Code 97 is " + (char) 97);
    }
}`,
py: `letter = "A"
code = ord(letter)                  # character -> code
print(letter, "has code", code)
print("Code 97 is", chr(97))        # code -> character`
      }, {run: `A has code 65\nCode 97 is a`}],
      ['tip', `Learn the pattern: 'A' to 'Z' are 65 to 90 and 'a' to 'z' are 97 to 122, so a lowercase letter's code is its uppercase code plus 32.`],
      ['check', {q: `How many different values can 6 bits represent?`, o: [`64`, `32`, `12`, `36`], a: 0, why: `2⁶ = 64 patterns, from 000000 to 111111.`}],
    ]},
  ],
  quiz: [
    {q: `Which part of the CPU performs calculations and comparisons?`, o: [`Control unit`, `Arithmetic logic unit (ALU)`, `Register`, `RAM`], a: 1, why: `The ALU does arithmetic and logic. The control unit directs the flow of instructions.`},
    {q: `RAM is called volatile because…`, o: [`It is very fast`, `Its contents are lost when the power is off`, `It can only be read`, `It stores the start-up instructions`], a: 1, why: `Volatile memory needs power to keep its contents. ROM is non-volatile.`},
    {q: `Convert 45₁₀ to binary.`, o: [`101101`, `110101`, `101011`, `100101`], a: 0, why: `45 = 32 + 8 + 4 + 1, so the bits for 32, 8, 4 and 1 are set: 101101.`, m: 1},
    {q: `What is 1111 0000₂ in hexadecimal?`, o: [`F0`, `0F`, `E0`, `FF`], a: 0, why: `1111 is F and 0000 is 0.`, m: 1},
    {q: `Which translator runs a program one statement at a time?`, o: [`Compiler`, `Assembler`, `Interpreter`, `Linker`], a: 2, why: `An interpreter translates and executes each statement in turn.`},
  ],
},
{
  id: 2, title: `Problem solving & algorithms`,
  blurb: `Analyse a problem with IPO, design the solution in pseudocode and flowcharts, and test it with a trace table.`,
  refs: [`SC025 Topics 2–3`, `CSC128 Ch 1–2`, `SECJ1013 Ch 1`],
  lessons: [
    { title: `Steps in problem solving`, mins: 8, body: [
      ['p', `Programmers don't start by typing code. They follow the <b>program development life cycle</b>. Each syllabus names the steps slightly differently, but the order is the same:`],
      ['ol', [
        `<b>Problem analysis</b>: understand the problem. What are the inputs, the outputs and the processing in between?`,
        `<b>Design a solution</b>: write the algorithm as pseudocode or a flowchart.`,
        `<b>Implementation</b>: translate the algorithm into code.`,
        `<b>Testing and debugging</b>: run it with test data, compare with the expected results and fix the errors.`,
        `<b>Documentation and maintenance</b>: explain the program with comments and guides, and update it later.`,
      ]],
      ['h', `Analyse with an IPO chart`],
      ['p', `Example: <i>"Read three quiz marks, calculate the average, and display PASS if the average is 50 or more, otherwise FAIL."</i>`],
      ['table', ['Input', 'Process', 'Output'], [
        ['mark1, mark2, mark3', 'average = (mark1 + mark2 + mark3) / 3<br>if average ≥ 50, status = "PASS", else status = "FAIL"', 'average, status'],
      ]],
      ['tip', `In an IPO chart, write inputs and outputs as variable names and the process as formulas or short steps. Don't write program code in it.`],
      ['check', {q: `For "calculate the area of a circle", which item is the input?`, o: [`radius`, `area`, `π`, `the formula`], a: 0, why: `The user supplies the radius. π is a constant and the area is the output.`}],
    ]},
    { title: `Algorithms & pseudocode`, mins: 10, body: [
      ['p', `An <b>algorithm</b> is a finite, ordered list of clear steps that solves a problem. <b>Pseudocode</b> writes those steps in structured English. There is no strict syntax, but keep your keywords consistent.`],
      ['table', ['Purpose', 'Common keywords'], [
        ['Start and end', 'START … END (or BEGIN … END)'],
        ['Input', 'READ, GET, INPUT'],
        ['Output', 'DISPLAY, PRINT'],
        ['Calculate or assign', 'SET, CALCULATE, = or ←'],
        ['Selection', 'IF … THEN … ELSE … ENDIF'],
        ['Repetition', 'WHILE … ENDWHILE, FOR … ENDFOR, REPEAT … UNTIL'],
      ]],
      ['code', {pseudo: `START
   READ mark1, mark2, mark3
   average = (mark1 + mark2 + mark3) / 3
   IF average >= 50 THEN
      status = "PASS"
   ELSE
      status = "FAIL"
   ENDIF
   DISPLAY average, status
END`}],
      ['h', `Three control structures`],
      ['p', `Every algorithm is built from three structures. This idea is called structured programming.`],
      ['fig', 'structures'],
      ['h', `What makes a good algorithm`],
      ['ul', [
        `<b>Finite</b>: it stops after a limited number of steps.`,
        `<b>Definite</b>: each step has exactly one meaning.`,
        `<b>Input and output</b>: it takes zero or more inputs and produces at least one output.`,
        `<b>Effective</b>: every step can actually be carried out.`,
      ]],
      ['check', {q: `Which control structure does REPEAT … UNTIL represent?`, o: [`Sequence`, `Selection`, `Repetition`, `Function`], a: 2, why: `It repeats the steps until the condition becomes true.`}],
    ]},
    { title: `Flowcharts`, mins: 10, body: [
      ['p', `A flowchart draws an algorithm with standard symbols joined by flow lines.`],
      ['fig', 'symbols'],
      ['p', `Here is the quiz-average algorithm from the last lesson as a flowchart:`],
      ['fig', 'flowchart'],
      ['ul', [
        `One Start and one End.`,
        `Flow lines go top to bottom, or left to right, with arrowheads.`,
        `A decision has exactly two exits, labelled Yes and No (or True and False).`,
        `Use connectors instead of crossing lines.`,
      ]],
      ['tip', `Missing Yes/No labels and missing Start or End symbols are the most common mark deductions. Draw neatly and label both exits of every decision.`],
      ['check', {q: `Which symbol is used for "READ radius"?`, o: [`Rectangle`, `Parallelogram`, `Diamond`, `Oval`], a: 1, why: `Input and output use the parallelogram. Rectangles are for processing.`}],
    ]},
    { title: `Trace tables & desk checking`, mins: 9, body: [
      ['p', `Test your algorithm by hand before you code it, and again when a program misbehaves. A <b>trace table</b> has a column for each variable, and you record values as they change.`],
      ['p', `Trace this algorithm with input n = 4:`],
      ['code', {pseudo: `START
   READ n
   sum = 0
   i = 1
   WHILE i <= n
      sum = sum + i
      i = i + 1
   ENDWHILE
   DISPLAY sum
END`}],
      ['table', ['Pass', 'i at start', 'i <= n ?', 'sum after', 'i after'], [
        ['1', '1', 'true', '1', '2'], ['2', '2', 'true', '3', '3'], ['3', '3', 'true', '6', '4'],
        ['4', '4', 'true', '10', '5'], ['–', '5', 'false: loop ends', '10', ''],
      ]],
      ['p', `The output is <b>10</b> (1 + 2 + 3 + 4). When you choose test data, use normal values, boundary values (n = 1 and n = 0) and invalid values (n = −3), and decide what the algorithm should do with each.`],
      ['tip', `"What is the output of this code?" appears in almost every programming exam. Draw the table; don't do it in your head.`],
      ['check', {q: `In the algorithm above, what is displayed when n = 0?`, o: [`0`, `1`, `Nothing`, `An error`], a: 0, why: `The condition 1 <= 0 is false at once, so the loop never runs and sum stays 0.`}],
    ]},
  ],
  quiz: [
    {q: `Which step comes straight after problem analysis?`, o: [`Implementation`, `Designing the algorithm`, `Testing`, `Documentation`], a: 1, why: `Analyse, design, implement, test, then document and maintain.`},
    {q: `Which flowchart symbol represents a decision?`, o: [`Rectangle`, `Diamond`, `Parallelogram`, `Oval`], a: 1, why: `A diamond holds a yes/no question with two exits.`},
    {q: `For "convert RM to US dollars using a given exchange rate", which item is the output?`, o: [`Amount in RM`, `Exchange rate`, `Amount in USD`, `The formula`], a: 2, why: `The amount and the rate are inputs; the converted amount is the output.`},
    {q: `Which is NOT a feature of a good algorithm?`, o: [`It finishes after a finite number of steps`, `Each step is unambiguous`, `It must be written in C++`, `It produces output`], a: 2, why: `An algorithm is independent of any programming language.`},
    {q: `REPEAT … UNTIL checks its condition…`, o: [`Before the first pass`, `After each pass, so the body runs at least once`, `Only once`, `Never`], a: 1, why: `It is a post-test loop, like do-while.`},
  ],
},
{
  id: 3, title: `Program basics`,
  blurb: `Your first programs: structure, identifiers, data types, input and output, operators and expressions.`,
  refs: [`SC025 4.1–4.2`, `CSC128 Ch 2`, `SECJ1013 Ch 2`, `WIX1002 L01–L02`],
  lessons: [
    { title: `Your first program`, mins: 8, body: [
      ['p', `Here is the same program in the three languages you are most likely to meet. Switch with the tabs above the code; your choice is remembered across the site.`],
      ['code', {
cpp: `// My first C++ program
#include <iostream>        // library for input and output
using namespace std;

int main() {               // the program starts here
    cout << "Hello, World!" << endl;
    cout << "Ready for semester one." << endl;
    return 0;              // 0 means it finished without errors
}`,
java: `// My first Java program
public class Main {                              // saved as Main.java
    public static void main(String[] args) {     // the program starts here
        System.out.println("Hello, World!");
        System.out.println("Ready for semester one.");
    }
}`,
py: `# My first Python program
print("Hello, World!")
print("Ready for semester one.")`
      }, {run: `Hello, World!\nReady for semester one.`}],
      ['h', `What each part does`],
      ['ul', [
        `<b>Comments</b> (<code>//</code> in C++ and Java, <code>#</code> in Python) are notes for people. The computer ignores them.`,
        `<code>#include &lt;iostream&gt;</code> brings in C++'s input and output library. Java uses <code>import</code>, for example <code>import java.util.Scanner;</code>.`,
        `<code>main</code> is where a C++ or Java program starts. Python simply runs from the top line down.`,
        `C++ and Java statements end with a semicolon. Python ends a statement at the end of the line and uses indentation to group code.`,
        `<code>endl</code>, <code>println</code> and <code>print</code> move to a new line after printing.`,
      ]],
      ['tip', `C++, Java and Python are case-sensitive: <code>Main</code>, <code>main</code> and <code>MAIN</code> are three different names.`],
      ['check', {q: `Which line is a correct Java output statement?`, o: [`System.out.println("Hi");`, `system.out.println("Hi");`, `System.out.println("Hi")`, `print("Hi");`], a: 0, why: `Java is case-sensitive (System has a capital S) and the statement needs a semicolon.`, m: 1}],
    ]},
    { title: `Identifiers, variables & data types`, mins: 12, body: [
      ['p', `A <b>variable</b> is a named memory location whose value can change. A <b>constant</b> is a named value that cannot change. The names themselves are <b>identifiers</b>.`],
      ['h', `Rules for identifiers`],
      ['ul', [
        `Use letters, digits and the underscore <code>_</code> only. Java also allows <code>$</code>.`,
        `Don't start with a digit: <code>3rdNumber</code> is invalid, <code>number3</code> is fine.`,
        `No spaces or other symbols: <code>full name</code> and <code>total-fees</code> are invalid, <code>total_fees</code> is fine.`,
        `Don't use a reserved word such as <code>int</code>, <code>class</code> or <code>if</code>.`,
        `Names are case-sensitive: <code>Total</code> and <code>total</code> are different variables.`,
      ]],
      ['h', `Common data types`],
      ['table', ['Kind', 'C++', 'Java', 'Python', 'Example'], [
        ['Whole number', 'int', 'int', 'int', '18'],
        ['Decimal number', 'double, float', 'double, float', 'float', '3.75'],
        ['One character', 'char', 'char', 'str', "'A'"],
        ['Text', 'string', 'String', 'str', '"Aisyah"'],
        ['True or false', 'bool', 'boolean', 'bool', 'true / True'],
      ]],
      ['code', {
cpp: `#include <iostream>
#include <string>
using namespace std;

int main() {
    const double PI = 3.14159;     // constant: cannot change
    string name = "Aisyah";
    int age = 18;
    double cgpa = 3.75;
    char grade = 'A';

    cout << "Name: " << name << endl;
    cout << "Age: " << age << endl;
    cout << "CGPA: " << cgpa << endl;
    cout << "Grade: " << grade << endl;
    cout << "PI: " << PI << endl;
    return 0;
}`,
java: `public class Main {
    public static void main(String[] args) {
        final double PI = 3.14159;     // constant: cannot change
        String name = "Aisyah";
        int age = 18;
        double cgpa = 3.75;
        char grade = 'A';

        System.out.println("Name: " + name);
        System.out.println("Age: " + age);
        System.out.println("CGPA: " + cgpa);
        System.out.println("Grade: " + grade);
        System.out.println("PI: " + PI);
    }
}`,
py: `PI = 3.14159        # capitals mean "treat as a constant"
name = "Aisyah"
age = 18
cgpa = 3.75
grade = "A"

print("Name:", name)
print("Age:", age)
print("CGPA:", cgpa)
print("Grade:", grade)
print("PI:", PI)`
      }, {run: `Name: Aisyah\nAge: 18\nCGPA: 3.75\nGrade: A\nPI: 3.14159`}],
      ['rem', `Python works out the type from the value (dynamic typing). C++ and Java make you declare the type, and the compiler stops you from putting text into an <code>int</code>.`],
      ['tip', `A favourite task: "Determine whether each identifier is valid." Check the rules in order: allowed characters, the first character, spaces and symbols, reserved words.`],
      ['check', {q: `Which identifier is valid in C++?`, o: [`_part_2`, `3rdNumber`, `total-fees`, `double`], a: 0, why: `It uses only letters, digits and underscores and doesn't start with a digit. double is a reserved word.`, m: 1}],
    ]},
    { title: `Input & output`, mins: 10, body: [
      ['table', ['Task', 'C++', 'Java', 'Python'], [
        ['Print, stay on the line', '<code>cout &lt;&lt; x;</code>', '<code>System.out.print(x);</code>', '<code>print(x, end="")</code>'],
        ['Print, then new line', '<code>cout &lt;&lt; x &lt;&lt; endl;</code>', '<code>System.out.println(x);</code>', '<code>print(x)</code>'],
        ['Read a whole number', '<code>cin &gt;&gt; n;</code>', '<code>n = input.nextInt();</code>', '<code>n = int(input())</code>'],
        ['Read a decimal', '<code>cin &gt;&gt; d;</code>', '<code>d = input.nextDouble();</code>', '<code>d = float(input())</code>'],
        ['Read a line of text', '<code>getline(cin, s);</code>', '<code>s = input.nextLine();</code>', '<code>s = input()</code>'],
      ]],
      ['code', {
cpp: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string name;
    int age;

    cout << "Enter your full name: ";
    getline(cin, name);            // reads the whole line, spaces included
    cout << "Enter your age: ";
    cin >> age;

    cout << "Hi " << name << "! Next year you will be " << age + 1 << "." << endl;
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);

        System.out.print("Enter your full name: ");
        String name = input.nextLine();    // whole line, spaces included
        System.out.print("Enter your age: ");
        int age = input.nextInt();

        System.out.println("Hi " + name + "! Next year you will be " + (age + 1) + ".");
    }
}`,
py: `name = input("Enter your full name: ")
age = int(input("Enter your age: "))      # input() always returns text

print(f"Hi {name}! Next year you will be {age + 1}.")`
      }, {run: `Enter your full name: [[Nur Aisyah]]\nEnter your age: [[18]]\nHi Nur Aisyah! Next year you will be 19.`}],
      ['h', `Two decimal places`],
      ['p', `Money and averages are usually shown with exactly two decimal places:`],
      ['code', {
cpp: `#include <iostream>
#include <iomanip>       // for setprecision
using namespace std;

int main() {
    double price = 12.5;
    cout << fixed << setprecision(2);
    cout << "Price: RM" << price << endl;
    return 0;
}`,
java: `public class Main {
    public static void main(String[] args) {
        double price = 12.5;
        System.out.printf("Price: RM%.2f%n", price);
    }
}`,
py: `price = 12.5
print(f"Price: RM{price:.2f}")`
      }, {run: `Price: RM12.50`}],
      ['tip', `Reading a number with <code>cin &gt;&gt;</code> (or Java's <code>nextInt()</code>) and then a line with <code>getline</code> (or <code>nextLine()</code>) skips the line, because the Enter key is still waiting. Read the line first, or clear the leftover with <code>cin.ignore()</code> or an extra <code>nextLine()</code>.`],
      ['check', {q: `In Python, what type does input() return?`, o: [`int`, `str`, `float`, `It depends on what you type`], a: 1, why: `input() always gives a string. Convert it with int() or float().`}],
    ]},
    { title: `Operators & expressions`, mins: 12, body: [
      ['table', ['Operator', 'Meaning', 'Example (a = 17, b = 5)', 'Result'], [
        ['+', 'Add', 'a + b', '22'], ['-', 'Subtract', 'a - b', '12'], ['*', 'Multiply', 'a * b', '85'],
        ['/', 'Divide', 'a / b', '3 in C++ and Java (int ÷ int), 3.4 in Python'],
        ['//', 'Whole-number division (Python)', 'a // b', '3'],
        ['%', 'Remainder (modulus)', 'a % b', '2'],
        ['**', 'Power (Python)', 'b ** 2', '25. Use pow(b, 2) in C++ or Math.pow(b, 2) in Java.'],
      ]],
      ['h', `The integer division trap`],
      ['p', `In C++ and Java, dividing two <code>int</code>s throws away the decimal part: <code>7 / 2</code> is <code>3</code>. Make one side a <code>double</code> to keep it: <code>7.0 / 2</code> or <code>(double) a / b</code> gives <code>3.5</code>. Python's <code>/</code> always gives a decimal; use <code>//</code> for whole-number division.`],
      ['h', `Order of operations`],
      ['p', `Brackets first, then <code>* / %</code> from left to right, then <code>+ -</code> from left to right. So <code>2 + 3 * 4</code> is 14 and <code>(2 + 3) * 4</code> is 20.`],
      ['h', `Assignment shortcuts`],
      ['table', ['Shortcut', 'Same as'], [
        ['x += 5', 'x = x + 5'], ['x -= 2', 'x = x - 2'], ['x *= 3', 'x = x * 3'],
        ['x++ or ++x', 'x = x + 1 (C++ and Java; Python uses x += 1)'], ['x-- or --x', 'x = x - 1'],
      ]],
      ['p', `<b>Post-increment</b> <code>x++</code> uses the old value first, then adds 1. <b>Pre-increment</b> <code>++x</code> adds 1 first. With <code>x = 5</code>, <code>y = x++;</code> gives y = 5 and x = 6, while <code>y = ++x;</code> gives y = 6 and x = 6.`],
      ['p', `Worked example: split seconds into hours, minutes and seconds with division and <code>%</code>.`],
      ['code', {
cpp: `#include <iostream>
using namespace std;

int main() {
    int total;
    cout << "Enter total seconds: ";
    cin >> total;

    int hours = total / 3600;            // whole hours
    int minutes = (total % 3600) / 60;   // what is left, in minutes
    int seconds = total % 60;

    cout << total << " seconds = " << hours << " h "
         << minutes << " min " << seconds << " s" << endl;
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("Enter total seconds: ");
        int total = input.nextInt();

        int hours = total / 3600;            // whole hours
        int minutes = (total % 3600) / 60;   // what is left, in minutes
        int seconds = total % 60;

        System.out.println(total + " seconds = " + hours + " h "
                + minutes + " min " + seconds + " s");
    }
}`,
py: `total = int(input("Enter total seconds: "))

hours = total // 3600              # whole hours
minutes = (total % 3600) // 60     # what is left, in minutes
seconds = total % 60

print(f"{total} seconds = {hours} h {minutes} min {seconds} s")`
      }, {run: `Enter total seconds: [[3725]]\n3725 seconds = 1 h 2 min 5 s`}],
      ['tip', `Watch out for <code>average = (a + b + c) / 3;</code> when a, b and c are <code>int</code>: the answer is cut down to a whole number. Declare <code>average</code> as <code>double</code> and divide by <code>3.0</code>.`],
      ['check', {q: `In Java, what is the value of 7 / 2 * 2.0 ?`, o: [`7.0`, `6.0`, `6`, `3.5`], a: 1, why: `7 / 2 is integer division, giving 3. Then 3 * 2.0 = 6.0.`, m: 1}],
    ]},
  ],
  quiz: [
    {q: `Which is a valid identifier?`, o: [`myFirstProgram`, `C++Program2`, `full name`, `MIX-UP`], a: 0, why: `The others contain + signs, a space or a hyphen.`, m: 1},
    {q: `In C++, what is 17 % 5 ?`, o: [`3`, `2`, `3.4`, `5`], a: 1, why: `17 = 3 × 5 + 2, so the remainder is 2.`},
    {q: `What is printed?`, qc: `int x = 5;\nint y = x++;\ncout << x << " " << y;`, o: [`6 5`, `5 6`, `6 6`, `5 5`], a: 0, why: `y gets the old value 5, then x becomes 6.`, m: 1},
    {q: `Which Java data type stores a student's name?`, o: [`char`, `String`, `int`, `boolean`], a: 1, why: `String holds text. char holds a single character.`},
    {q: `In Python, what is 9 // 2 + 9 % 2 ?`, o: [`5`, `4.5`, `4`, `6`], a: 0, why: `9 // 2 is 4 and 9 % 2 is 1.`},
  ],
},
{
  id: 4, title: `Selection`,
  blurb: `Make decisions with relational and logical operators, if-else ladders, nested if and switch.`,
  refs: [`SC025 4.3`, `CSC128 Ch 3`, `SECJ1013 Ch 3`, `WIX1002 L03`],
  lessons: [
    { title: `Conditions: relational & logical operators`, mins: 10, body: [
      ['p', `A <b>condition</b> is a Boolean expression: it is either true or false. Remember that <code>=</code> assigns a value and <code>==</code> compares two values.`],
      ['table', ['Operator', 'Meaning'], [
        ['==', 'Equal to'], ['!=', 'Not equal to'], ['>', 'Greater than'], ['<', 'Less than'],
        ['>=', 'Greater than or equal to'], ['<=', 'Less than or equal to'],
      ]],
      ['table', ['Logic', 'C++ / Java', 'Python', 'True when…'], [
        ['AND', '&&', 'and', 'both sides are true'],
        ['OR', '||', 'or', 'at least one side is true'],
        ['NOT', '!', 'not', 'the condition is false'],
      ]],
      ['p', `Example: a year is a leap year if it divides by 4 but not by 100, unless it also divides by 400.`],
      ['code', {
cpp: `#include <iostream>
using namespace std;

int main() {
    int year;
    cout << "Enter a year: ";
    cin >> year;

    if ((year % 4 == 0 && year % 100 != 0) || year % 400 == 0) {
        cout << year << " is a leap year" << endl;
    } else {
        cout << year << " is not a leap year" << endl;
    }
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("Enter a year: ");
        int year = input.nextInt();

        if ((year % 4 == 0 && year % 100 != 0) || year % 400 == 0) {
            System.out.println(year + " is a leap year");
        } else {
            System.out.println(year + " is not a leap year");
        }
    }
}`,
py: `year = int(input("Enter a year: "))

if (year % 4 == 0 and year % 100 != 0) or year % 400 == 0:
    print(year, "is a leap year")
else:
    print(year, "is not a leap year")`
      }, {run: `Enter a year: [[2024]]\n2024 is a leap year`}],
      ['p', `Try 1900 (not a leap year: it divides by 100 but not by 400) and 2000 (a leap year: it divides by 400).`],
      ['tip', `In C++, <code>if (x = 5)</code> compiles, but it puts 5 into x and is always true. It's a classic logic error: comparisons need <code>==</code>.`],
      ['check', {q: `If a = 4 and b = 9, which condition is true?`, o: [`a > 5 && b > 5`, `a > 5 || b > 5`, `!(b > 5)`, `a == b`], a: 1, why: `b > 5 is true, and OR needs only one true side.`, m: 1}],
    ]},
    { title: `if, if-else & nested if`, mins: 12, body: [
      ['ul', [
        `<b>One-way</b>: <code>if</code> on its own runs a block only when the condition is true.`,
        `<b>Two-way</b>: <code>if … else</code> chooses between two blocks.`,
        `<b>Multi-way</b>: an <code>else if</code> ladder tests conditions in order.`,
        `<b>Nested</b>: an <code>if</code> placed inside another <code>if</code>.`,
      ]],
      ['p', `Example (made-up prices): a cinema charges RM5 for children under 12, RM6 for people aged 60 and above, and RM10 for everyone else. Other customers with a student card pay RM8.`],
      ['code', {
cpp: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int age;
    char card;
    double price;

    cout << "Enter age: ";
    cin >> age;

    if (age < 12) {
        price = 5.00;
    } else if (age >= 60) {
        price = 6.00;
    } else {
        cout << "Do you have a student card? (y/n): ";
        cin >> card;
        if (card == 'y' || card == 'Y') {     // nested if
            price = 8.00;
        } else {
            price = 10.00;
        }
    }

    cout << fixed << setprecision(2);
    cout << "Ticket price: RM" << price << endl;
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        double price;

        System.out.print("Enter age: ");
        int age = input.nextInt();

        if (age < 12) {
            price = 5.00;
        } else if (age >= 60) {
            price = 6.00;
        } else {
            System.out.print("Do you have a student card? (y/n): ");
            char card = input.next().charAt(0);
            if (card == 'y' || card == 'Y') {     // nested if
                price = 8.00;
            } else {
                price = 10.00;
            }
        }

        System.out.printf("Ticket price: RM%.2f%n", price);
    }
}`,
py: `age = int(input("Enter age: "))

if age < 12:
    price = 5.00
elif age >= 60:
    price = 6.00
else:
    card = input("Do you have a student card? (y/n): ")
    if card.lower() == "y":            # nested if
        price = 8.00
    else:
        price = 10.00

print(f"Ticket price: RM{price:.2f}")`
      }, {run: `Enter age: [[20]]\nDo you have a student card? (y/n): [[y]]\nTicket price: RM8.00`}],
      ['rem', `Order matters in a ladder: the first true condition wins and the rest are skipped. Test the narrowest ranges first, or write the ranges so they can't overlap.`],
      ['tip', `Put braces <code>{ }</code> around every if and else block in C++ and Java, even for one statement. Without them, only the next line belongs to the if, which causes the "dangling else" bug.`],
      ['check', {q: `What is printed?`, qc: `int m = 75;\nif (m >= 80) cout << "A";\nelse if (m >= 70) cout << "B";\nelse if (m >= 60) cout << "C";\nelse cout << "D";`, o: [`A`, `B`, `BC`, `BCD`], a: 1, why: `75 >= 80 is false and 75 >= 70 is true, so B is printed and the rest are skipped.`, m: 1}],
    ]},
    { title: `switch / case`, mins: 9, body: [
      ['p', `When one variable is compared with several fixed values, <code>switch</code> is neater than a long ladder. Python 3.10 and later has <code>match</code>; older Python uses if-elif.`],
      ['code', {
cpp: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int choice, qty;
    double price = 0;

    cout << "1. Nasi lemak  RM3.50" << endl;
    cout << "2. Roti canai  RM1.80" << endl;
    cout << "3. Teh tarik   RM2.20" << endl;
    cout << "Choose (1-3): ";
    cin >> choice;

    switch (choice) {
        case 1: price = 3.50; break;
        case 2: price = 1.80; break;
        case 3: price = 2.20; break;
        default:
            cout << "Invalid choice" << endl;
            return 0;
    }

    cout << "Quantity: ";
    cin >> qty;
    cout << fixed << setprecision(2);
    cout << "Total: RM" << price * qty << endl;
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        double price = 0;

        System.out.println("1. Nasi lemak  RM3.50");
        System.out.println("2. Roti canai  RM1.80");
        System.out.println("3. Teh tarik   RM2.20");
        System.out.print("Choose (1-3): ");
        int choice = input.nextInt();

        switch (choice) {
            case 1: price = 3.50; break;
            case 2: price = 1.80; break;
            case 3: price = 2.20; break;
            default:
                System.out.println("Invalid choice");
                return;
        }

        System.out.print("Quantity: ");
        int qty = input.nextInt();
        System.out.printf("Total: RM%.2f%n", price * qty);
    }
}`,
py: `print("1. Nasi lemak  RM3.50")
print("2. Roti canai  RM1.80")
print("3. Teh tarik   RM2.20")
choice = int(input("Choose (1-3): "))

match choice:                      # Python 3.10 and later
    case 1:
        price = 3.50
    case 2:
        price = 1.80
    case 3:
        price = 2.20
    case _:
        price = 0

if price == 0:
    print("Invalid choice")
else:
    qty = int(input("Quantity: "))
    print(f"Total: RM{price * qty:.2f}")`
      }, {run: `1. Nasi lemak  RM3.50\n2. Roti canai  RM1.80\n3. Teh tarik   RM2.20\nChoose (1-3): [[2]]\nQuantity: [[3]]\nTotal: RM5.40`}],
      ['rem', `Leave out <code>break</code> and C++ or Java "falls through" into the next case. <code>switch</code> works with whole numbers and characters (and Strings in Java), not with ranges such as <code>marks &gt;= 80</code>; use if-else for ranges.`],
      ['check', {q: `In C++, a switch expression can NOT be of type…`, o: [`int`, `char`, `double`, `an enum`], a: 2, why: `switch needs an integral type (or String in Java). Decimal numbers aren't allowed.`}],
    ]},
  ],
  quiz: [
    {q: `Which operator means "not equal to" in C++ and Java?`, o: [`<>`, `!=`, `=!`, `==`], a: 1, why: `!= is "not equal". == tests equality.`, m: 1},
    {q: `For x = 7, what does (x > 5 && x < 10) give?`, o: [`true`, `false`, `7`, `An error`], a: 0, why: `Both comparisons are true, so AND is true.`},
    {q: `In an else-if ladder, once a condition is true…`, o: [`All the others are still tested`, `The remaining branches are skipped`, `The program ends`, `The else block also runs`], a: 1, why: `Only the first matching branch runs.`},
    {q: `What happens if you leave out break in a C++ switch case?`, o: [`A syntax error`, `Execution falls through to the next case`, `Only default runs`, `Nothing changes`], a: 1, why: `Without break, the following case's statements run too.`},
    {q: `Which condition correctly checks that marks is from 0 to 100 inclusive in C++ or Java?`, o: [`0 <= marks <= 100`, `marks >= 0 && marks <= 100`, `marks >= 0 || marks <= 100`, `marks > 0 && marks < 100`], a: 1, why: `In C++, 0 <= marks <= 100 compares a true/false result with 100, so it is always true, and Java rejects it. Python does allow chained comparisons.`, m: 1},
  ],
},
{
  id: 5, title: `Repetition`,
  blurb: `Loops: counter-controlled, sentinel-controlled and do-while, nested loops, break and continue.`,
  refs: [`SC025 4.3`, `CSC128 Ch 4`, `SECJ1013 Ch 3`, `WIX1002 L04`],
  lessons: [
    { title: `Counter-controlled loops: for & while`, mins: 10, body: [
      ['p', `A <b>counter-controlled</b> loop repeats a known number of times. Every loop needs three things: an <b>initial value</b>, a <b>condition</b> and an <b>update</b>. Forget the update and the loop never ends.`],
      ['code', {
cpp: `#include <iostream>
using namespace std;

int main() {
    int n, sum = 0;
    cout << "Enter n: ";
    cin >> n;

    for (int i = 1; i <= n; i++) {     // initial; condition; update
        sum += i;
    }

    cout << "Sum of 1 to " << n << " = " << sum << endl;
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        System.out.print("Enter n: ");
        int n = input.nextInt();
        int sum = 0;

        for (int i = 1; i <= n; i++) {     // initial; condition; update
            sum += i;
        }

        System.out.println("Sum of 1 to " + n + " = " + sum);
    }
}`,
py: `n = int(input("Enter n: "))
total = 0

for i in range(1, n + 1):          # 1, 2, ..., n
    total += i

print(f"Sum of 1 to {n} = {total}")`
      }, {run: `Enter n: [[10]]\nSum of 1 to 10 = 55`}],
      ['h', `The same loop with while`],
      ['code', {
cpp: `int i = 1;              // initial value
while (i <= n) {        // condition
    sum += i;
    i++;                // update
}`,
java: `int i = 1;              // initial value
while (i <= n) {        // condition
    sum += i;
    i++;                // update
}`,
py: `i = 1                   # initial value
while i <= n:           # condition
    total += i
    i += 1              # update`
      }, {frag: 1}],
      ['p', `<code>range(1, n + 1)</code> stops just before its end value, so it gives 1 to n. <code>range(5)</code> gives 0, 1, 2, 3, 4.`],
      ['tip', `Off-by-one errors, such as <code>&lt;</code> where you needed <code>&lt;=</code>, are the most common loop bug. Trace the first pass and the last pass.`],
      ['check', {q: `How many times does this loop run?`, qc: `for (int i = 0; i < 10; i += 2)`, o: [`5`, `10`, `4`, `6`], a: 0, why: `i takes the values 0, 2, 4, 6 and 8.`}],
    ]},
    { title: `Sentinel loops & do-while`, mins: 10, body: [
      ['p', `When you don't know how many times to repeat, loop until a special <b>sentinel</b> value such as −1 is entered, or until a flag changes. A <b>do-while</b> loop tests its condition at the end, so the body always runs at least once. That makes it ideal for checking input.`],
      ['code', {
cpp: `#include <iostream>
using namespace std;

int main() {
    int marks;
    do {
        cout << "Enter marks (0-100): ";
        cin >> marks;
        if (marks < 0 || marks > 100) {
            cout << "Invalid! Try again." << endl;
        }
    } while (marks < 0 || marks > 100);

    cout << "Accepted: " << marks << endl;
    return 0;
}`,
java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int marks;
        do {
            System.out.print("Enter marks (0-100): ");
            marks = input.nextInt();
            if (marks < 0 || marks > 100) {
                System.out.println("Invalid! Try again.");
            }
        } while (marks < 0 || marks > 100);

        System.out.println("Accepted: " + marks);
    }
}`,
py: `while True:                            # Python has no do-while
    marks = int(input("Enter marks (0-100): "))
    if 0 <= marks <= 100:
        break                          # valid, so leave the loop
    print("Invalid! Try again.")

print("Accepted:", marks)`
      }, {run: `Enter marks (0-100): [[150]]\nInvalid! Try again.\nEnter marks (0-100): [[85]]\nAccepted: 85`}],
      ['table', ['Loop', 'Tests the condition', 'Runs at least once?', 'Typical use'], [
        ['for', 'Before each pass', 'No', 'A known number of repetitions'],
        ['while', 'Before each pass', 'No', 'Sentinel or unknown count'],
        ['do-while', 'After each pass', 'Yes', 'Menus and input checking'],
      ]],
      ['p', `The sentinel pattern in pseudocode:`],
      ['code', {pseudo: `total = 0
count = 0
READ amount
WHILE amount != -1
   total = total + amount
   count = count + 1
   READ amount
ENDWHILE
DISPLAY count, total`}],
      ['rem', `Read once before the loop and again at the end of the body. That way the sentinel itself is never added to the total.`],
      ['check', {q: `Which loop always runs its body at least once?`, o: [`for`, `while`, `do-while`, `None of them`], a: 2, why: `do-while tests its condition after the body.`}],
    ]},
    { title: `Nested loops, break & continue`, mins: 10, body: [
      ['p', `A loop inside another loop is a <b>nested loop</b>. The inner loop runs all the way through for every single pass of the outer loop, which makes it useful for tables and patterns.`],
      ['code', {
cpp: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    for (int row = 1; row <= 5; row++) {
        for (int col = 1; col <= 5; col++) {
            cout << setw(4) << row * col;     // width 4, right-aligned
        }
        cout << endl;                          // new line after each row
    }
    return 0;
}`,
java: `public class Main {
    public static void main(String[] args) {
        for (int row = 1; row <= 5; row++) {
            for (int col = 1; col <= 5; col++) {
                System.out.printf("%4d", row * col);   // width 4, right-aligned
            }
            System.out.println();                     // new line after each row
        }
    }
}`,
py: `for row in range(1, 6):
    for col in range(1, 6):
        print(f"{row * col:4d}", end="")    # width 4, right-aligned
    print()                                 # new line after each row`
      }, {run: `   1   2   3   4   5\n   2   4   6   8  10\n   3   6   9  12  15\n   4   8  12  16  20\n   5  10  15  20  25`}],
      ['h', `break and continue`],
      ['ul', [
        `<code>break</code> leaves the loop immediately.`,
        `<code>continue</code> skips the rest of this pass and goes on to the next one.`,
      ]],
      ['code', {
cpp: `#include <iostream>
using namespace std;

int main() {
    for (int i = 1; i <= 15; i++) {
        if (i % 2 == 0) {
            continue;          // skip even numbers
        }
        if (i > 11) {
            break;             // stop the loop completely
        }
        cout << i << " ";
    }
    cout << endl;
    return 0;
}`,
java: `public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 15; i++) {
            if (i % 2 == 0) {
                continue;          // skip even numbers
            }
            if (i > 11) {
                break;             // stop the loop completely
            }
            System.out.print(i + " ");
        }
        System.out.println();
    }
}`,
py: `for i in range(1, 16):
    if i % 2 == 0:
        continue           # skip even numbers
    if i > 11:
        break              # stop the loop completely
    print(i, end=" ")
print()`
      }, {run: `1 3 5 7 9 11`}],
      ['tip', `For pattern questions such as triangles of *, the outer loop controls the rows and the inner loop controls what goes on each row. Make a small table first: row number → number of stars.`],
      ['check', {q: `How many times does the inner statement run?`, qc: `for (i = 1; i <= 3; i++)\n    for (j = 1; j <= 4; j++)\n        count++;`, o: [`12`, `7`, `3`, `4`], a: 0, why: `3 outer passes × 4 inner passes = 12.`}],
    ]},
  ],
  quiz: [
    {q: `What is printed?`, qc: `int i = 1;\nwhile (i < 5) {\n    cout << i;\n    i += 2;\n}`, o: [`135`, `13`, `1234`, `12345`], a: 1, why: `i is 1 then 3; at 5 the condition 5 < 5 is false.`, m: 1},
    {q: `A loop that stops when the user enters −1 is…`, o: [`Counter-controlled`, `Sentinel-controlled`, `Nested`, `Infinite`], a: 1, why: `−1 is the sentinel value that marks the end of the data.`},
    {q: `What does range(2, 8, 2) produce in Python?`, o: [`2, 4, 6, 8`, `2, 4, 6`, `2, 3, …, 8`, `0, 2, 4, 6`], a: 1, why: `It starts at 2, steps by 2 and stops before 8.`, m: 1},
    {q: `Which statement ends the nearest loop immediately?`, o: [`continue`, `break`, `skip`, `end`], a: 1, why: `continue only skips to the next pass; break leaves the loop.`, m: 1},
    {q: `What is wrong with this code?`, qc: `int count = 0;\nwhile (count < 10) {\n    cout << count;\n}`, o: [`A syntax error`, `It never ends because count is never updated`, `It runs 9 times`, `It prints nothing`], a: 1, why: `The update (count++) is missing, so the condition stays true forever.`},
  ],
},
];
