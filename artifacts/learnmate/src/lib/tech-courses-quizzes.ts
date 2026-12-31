/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — High-Quality Technology Courses Quiz Bank
 * 4 Tracks × 10 Challenging Questions = 40 Interactive Quizzes
 *   • Robotics (Arduino, PWM, Sensors, Kinematics, PID)
 *   • Electronics (Ohm's Law, Dividers, Capacitors, Transistors, Op-Amps)
 *   • Python (Lists, Dictionaries, Functions, Recursion, OOP, Complexity)
 *   • C++ (Pointers, Memory, References, STL, Loops, Bitwise)
 *
 * Answers remain strictly hidden until the student submits an attempt.
 * ────────────────────────────────────────────────────────────────────────── */

export type TechTrackId = "robotics" | "electronics" | "python" | "cpp";

export interface TechQuizQuestion {
  id: string;
  track: TechTrackId;
  difficulty: "Core" | "Intermediate" | "Challenge";
  topic: string;
  question: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const TECH_QUIZ_TRACKS: Array<{ id: TechTrackId; label: string; subtitle: string; pdfUrl: string }> = [
  {
    id: "robotics",
    label: "Robotics",
    subtitle: "Arduino, sensors, PWM, motors & PID control",
    pdfUrl: "/courses/robotics-beginner-course.pdf",
  },
  {
    id: "electronics",
    label: "Electronics",
    subtitle: "Circuits, Ohm's law, diodes, transistors & op-amps",
    pdfUrl: "/courses/electronics-beginner-course.pdf",
  },
  {
    id: "python",
    label: "Python",
    subtitle: "Data structures, functions, OOP & debugging",
    pdfUrl: "/courses/python-beginner-course.pdf",
  },
  {
    id: "cpp",
    label: "C++",
    subtitle: "Pointers, memory, references, STL & performance",
    pdfUrl: "/courses/cpp-beginner-course.pdf",
  },
];

export const TECH_QUIZ_QUESTIONS: TechQuizQuestion[] = [
  /* ── ROBOTICS (10) ───────────────────────────────────────────────────── */
  {
    id: "rob-1", track: "robotics", difficulty: "Core", topic: "Arduino Lifecycle",
    question: "Which function runs continuously after setup() completes on an Arduino board?",
    options: ["main()", "loop()", "repeat()", "start()"],
    correctIndex: 1,
    explanation: "Arduino sketches run setup() once at power-on/reset and then call loop() repeatedly forever.",
  },
  {
    id: "rob-2", track: "robotics", difficulty: "Core", topic: "Ultrasonic Sensor",
    question: "An HC-SR04 echo pin stays HIGH for 1,160 µs (speed of sound ≈ 0.0343 cm/µs). What is the object distance?",
    options: ["10 cm", "20 cm", "40 cm", "80 cm"],
    correctIndex: 1,
    explanation: "Sound travels to the object AND back: d = (1160 × 0.0343) / 2 ≈ 19.9 cm (~20 cm).",
  },
  {
    id: "rob-3", track: "robotics", difficulty: "Intermediate", topic: "PWM Control",
    question: "Calling analogWrite(pin, 64) on a standard 8-bit Arduino PWM pin produces roughly what duty cycle?",
    options: ["10%", "25%", "50%", "75%"],
    correctIndex: 1,
    explanation: "8-bit PWM spans 0–255; 64 / 255 ≈ 25.1% duty cycle.",
  },
  {
    id: "rob-4", track: "robotics", difficulty: "Intermediate", topic: "Motor Driver",
    question: "Why must DC motors NEVER be powered directly from an Arduino GPIO pin?",
    options: [
      "GPIO pins output AC only",
      "Motors draw far more current than the ~40 mA pin limit and produce inductive kickback",
      "Motors disable the USB port permanently via software",
      "Arduino cannot output HIGH signals",
    ],
    correctIndex: 1,
    explanation: "Use an H-bridge (e.g., L298N / TB6612FNG) or MOSFET with a flyback diode to handle motor current and back-EMF spikes.",
  },
  {
    id: "rob-5", track: "robotics", difficulty: "Intermediate", topic: "Differential Drive",
    question: "On a 2-wheel differential drive robot, how do you execute an in-place clockwise spin?",
    options: [
      "Both wheels forward at max speed",
      "Left wheel forward, right wheel backward at equal speed",
      "Both wheels stopped",
      "Right wheel forward, left wheel backward",
    ],
    correctIndex: 1,
    explanation: "Opposite equal-magnitude wheel velocities create zero linear velocity and pure clockwise rotation.",
  },
  {
    id: "rob-6", track: "robotics", difficulty: "Challenge", topic: "PID Control",
    question: "In a line-follower robot, which PID term directly dampens oscillation and overshoot near the setpoint?",
    options: ["Proportional (P)", "Integral (I)", "Derivative (D)", "Bias offset"],
    correctIndex: 2,
    explanation: "The Derivative term reacts to rate-of-change of error (dE/dt), braking rapid swings and reducing overshoot.",
  },
  {
    id: "rob-7", track: "robotics", difficulty: "Core", topic: "Servo Angles",
    question: "What pulse width typically commands a standard hobby servo (e.g., SG90) to its neutral 90° centre?",
    options: ["0.2 ms", "1.5 ms", "5.0 ms", "20 ms"],
    correctIndex: 1,
    explanation: "Standard 50 Hz servo frames (20 ms period) use ~1.0 ms (0°), ~1.5 ms (90°), and ~2.0 ms (180°).",
  },
  {
    id: "rob-8", track: "robotics", difficulty: "Intermediate", topic: "Serial Debug",
    question: "Which mistake causes unreadable garbled symbols inside the Arduino Serial Monitor?",
    options: [
      "Using LED_BUILTIN",
      "Mismatched baud rate between Serial.begin() and Serial Monitor",
      "Calling delay(10)",
      "Using integer variables",
    ],
    correctIndex: 1,
    explanation: "Transmitter and receiver baud rates (e.g., 9600 vs 115200 bps) must match exactly.",
  },
  {
    id: "rob-9", track: "robotics", difficulty: "Challenge", topic: "I2C Bus",
    question: "How many signal wires (excluding VCC and GND) are required to communicate with 6 I2C sensors on the same bus?",
    options: ["2 wires (SDA & SCL)", "6 wires", "12 wires", "24 wires"],
    correctIndex: 0,
    explanation: "I2C is a multi-device addressable serial bus requiring only SDA (data) and SCL (clock) plus pull-up resistors.",
  },
  {
    id: "rob-10", track: "robotics", difficulty: "Challenge", topic: "Non-Blocking Timing",
    question: "Why should advanced robots replace long delay(1000) calls with millis() timers?",
    options: [
      "millis() doubles battery voltage",
      "delay() freezes the CPU so buttons and emergency sensors are ignored during the wait",
      "delay() cannot run on 5 V boards",
      "millis() deletes variables automatically",
    ],
    correctIndex: 1,
    explanation: "Non-blocking millis() checks let control loops keep sampling sensors and updating actuators smoothly.",
  },

  /* ── ELECTRONICS (10) ────────────────────────────────────────────────── */
  {
    id: "ele-1", track: "electronics", difficulty: "Core", topic: "Ohm's Law",
    question: "A 9 V battery drives a 300 Ω resistor. What current flows through the resistor?",
    options: ["3 mA", "30 mA", "0.3 A", "2.7 A"],
    correctIndex: 1,
    explanation: "I = V / R = 9 / 300 = 0.03 A = 30 mA.",
  },
  {
    id: "ele-2", track: "electronics", difficulty: "Core", topic: "LED Resistor",
    question: "You power a red LED (V_f = 2.0 V, I = 20 mA) from a 5.0 V rail. What series resistor is ideal?",
    options: ["50 Ω", "150 Ω", "330 kΩ", "1 MΩ"],
    correctIndex: 1,
    explanation: "R = (V_s − V_f) / I = (5.0 − 2.0) / 0.02 = 3 / 0.02 = 150 Ω.",
  },
  {
    id: "ele-3", track: "electronics", difficulty: "Intermediate", topic: "Voltage Divider",
    question: "Two identical 10 kΩ resistors form a divider across 10 V. What is V_out across the bottom resistor (no load)?",
    options: ["2.5 V", "5.0 V", "7.5 V", "10.0 V"],
    correctIndex: 1,
    explanation: "V_out = V_in × R2 / (R1 + R2) = 10 × (10 / 20) = 5.0 V.",
  },
  {
    id: "ele-4", track: "electronics", difficulty: "Intermediate", topic: "Power Dissipation",
    question: "A 100 Ω resistor carries 0.2 A continuously. Minimum safe resistor power rating?",
    options: ["0.25 W", "1 W", "4 W (use 5 W+ with safety margin)", "20 W"],
    correctIndex: 2,
    explanation: "P = I²R = (0.04) × 100 = 4.0 W; pick a higher-rated resistor (5 W+) so it doesn't overheat.",
  },
  {
    id: "ele-5", track: "electronics", difficulty: "Core", topic: "Capacitors",
    question: "Two 100 µF capacitors wired in PARALLEL give total capacitance:",
    options: ["50 µF", "100 µF", "200 µF", "10,000 µF"],
    correctIndex: 2,
    explanation: "Capacitors in parallel add directly: C_eq = C1 + C2 = 200 µF.",
  },
  {
    id: "ele-6", track: "electronics", difficulty: "Intermediate", topic: "RC Time Constant",
    question: "An RC filter uses R = 10 kΩ and C = 10 µF. What is its time constant τ?",
    options: ["0.01 s", "0.1 s", "1.0 s", "10 s"],
    correctIndex: 1,
    explanation: "τ = R × C = 10,000 × 0.00001 = 0.1 s (100 ms).",
  },
  {
    id: "ele-7", track: "electronics", difficulty: "Core", topic: "Diode Polarity",
    question: "Approximately what forward voltage drop does a standard silicon rectifier diode (1N4007) exhibit?",
    options: ["0.05 V", "0.7 V", "3.3 V", "9.0 V"],
    correctIndex: 1,
    explanation: "Typical silicon p-n junction forward drop is ~0.65–0.7 V (Schottky diodes are lower, ~0.2–0.3 V).",
  },
  {
    id: "ele-8", track: "electronics", difficulty: "Challenge", topic: "NPN Transistor",
    question: "An NPN BJT operating as a low-side switch saturates cleanly when:",
    options: [
      "The base is left floating",
      "Base current drives collector-emitter voltage V_CE down near ~0.2 V",
      "Reverse voltage is applied across V_BE",
      "Collector is disconnected",
    ],
    correctIndex: 1,
    explanation: "In saturation, sufficient I_B allows maximum load current with very low V_CE drop and minimal heat.",
  },
  {
    id: "ele-9", track: "electronics", difficulty: "Challenge", topic: "Op-Amp Gain",
    question: "An ideal inverting op-amp has R_in = 10 kΩ and feedback R_f = 47 kΩ. What is its voltage gain A_v?",
    options: ["+4.7", "−4.7", "+5.7", "−0.21"],
    correctIndex: 1,
    explanation: "Inverting op-amp gain: A_v = −R_f / R_in = −47 / 10 = −4.7.",
  },
  {
    id: "ele-10", track: "electronics", difficulty: "Intermediate", topic: "Decoupling",
    question: "Why do engineers place a 0.1 µF ceramic capacitor right next to each IC's VCC and GND pins?",
    options: [
      "To lower clock frequency to zero",
      "To bypass high-frequency switching noise and stabilise local supply voltage",
      "To convert DC into AC mains",
      "To light up the chip",
    ],
    correctIndex: 1,
    explanation: "Decoupling caps supply instantaneous current spikes during logic switching, keeping VCC clean.",
  },

  /* ── PYTHON (10) ─────────────────────────────────────────────────────── */
  {
    id: "py-1", track: "python", difficulty: "Core", topic: "Mutable Defaults",
    question: "What does this print?",
    codeSnippet: "nums = [1, 2, 3]\nalias = nums\nalias.append(4)\nprint(len(nums))",
    options: ["3", "4", "Error", "None"],
    correctIndex: 1,
    explanation: "Assignment creates a reference to the SAME list object; mutating alias also mutates nums → length 4.",
  },
  {
    id: "py-2", track: "python", difficulty: "Core", topic: "Slicing",
    question: "What is the output of 'study'[::-1]?",
    options: ["study", "yduts", "s", "Error"],
    correctIndex: 1,
    explanation: "A slice step of -1 walks backward from end to start, reversing the string to 'yduts'.",
  },
  {
    id: "py-3", track: "python", difficulty: "Intermediate", topic: "Dict Safety",
    question: "Which method retrieves key 'gpa' safely, returning 0 if the key is missing instead of raising KeyError?",
    options: ["student['gpa']", "student.get('gpa', 0)", "student.find('gpa')", "student.pop('gpa')"],
    correctIndex: 1,
    explanation: "dict.get(key, default) returns the fallback value without throwing KeyError.",
  },
  {
    id: "py-4", track: "python", difficulty: "Intermediate", topic: "List Comprehension",
    question: "What does [x*x for x in range(5) if x % 2 == 1] evaluate to?",
    options: ["[0, 1, 4, 9, 16]", "[1, 9]", "[1, 4, 9]", "[2, 4]"],
    correctIndex: 1,
    explanation: "Odd integers in range(5) are 1 and 3; squaring them yields [1, 9].",
  },
  {
    id: "py-5", track: "python", difficulty: "Challenge", topic: "Default Arg Trap",
    question: "Why is `def add(item, bag=[]):` considered a classic Python bug?",
    options: [
      "Lists cannot be passed to functions",
      "The default list is created ONCE at definition time and shared across every call",
      "Python forbids square brackets in defs",
      "It always sorts automatically",
    ],
    correctIndex: 1,
    explanation: "Always use `bag=None` and initialise `if bag is None: bag = []` inside the function body.",
  },
  {
    id: "py-6", track: "python", difficulty: "Intermediate", topic: "Tuples vs Lists",
    question: "Which property makes tuples safe to use as dictionary keys (when holding hashable items)?",
    options: ["They are larger", "They are immutable", "They auto-sort", "They run only on Linux"],
    correctIndex: 1,
    explanation: "Dictionary keys must be hashable and unchanging; tuples are immutable while lists are mutable.",
  },
  {
    id: "py-7", track: "python", difficulty: "Challenge", topic: "Time Complexity",
    question: "What is the average time complexity of checking `x in my_set` vs `x in my_list` (size n)?",
    options: ["O(1) set vs O(n) list", "O(n) both", "O(n²) set vs O(1) list", "O(log n) both"],
    correctIndex: 0,
    explanation: "Sets use hash tables (average O(1) lookup), whereas lists perform linear scans (O(n)).",
  },
  {
    id: "py-8", track: "python", difficulty: "Core", topic: "Division",
    question: "What does `7 // 2` evaluate to in Python 3?",
    options: ["3.5", "3", "4", "1"],
    correctIndex: 1,
    explanation: "`//` is floor integer division → 3 (`/` gives float 3.5).",
  },
  {
    id: "py-9", track: "python", difficulty: "Intermediate", topic: "Context Managers",
    question: "Why is `with open('data.txt') as f:` preferred over manual `open()`?",
    options: [
      "Makes files 10× smaller",
      "Guarantees the file handle closes safely even if an exception occurs",
      "Encrypts the text automatically",
      "Prevents reading lines",
    ],
    correctIndex: 1,
    explanation: "Context managers always invoke `__exit__` to release file descriptors cleanly.",
  },
  {
    id: "py-10", track: "python", difficulty: "Challenge", topic: "Recursion",
    question: "Every recursive function MUST include which safeguard to avoid RecursionError?",
    options: ["A global variable", "A reachable base case", "A print statement", "A while True loop"],
    correctIndex: 1,
    explanation: "Without a base case that stops self-calls, the call stack overflows with RecursionError.",
  },

  /* ── C++ (10) ────────────────────────────────────────────────────────── */
  {
    id: "cpp-1", track: "cpp", difficulty: "Core", topic: "Pointers",
    question: "Given `int x = 10; int* p = &x;`, what does `*p = 25;` do?",
    options: ["Changes the address stored in p", "Updates x to 25 through dereferencing", "Causes compile error", "Creates a second copy of x"],
    correctIndex: 1,
    explanation: "`*p` dereferences pointer p, directly modifying the value stored in variable x.",
  },
  {
    id: "cpp-2", track: "cpp", difficulty: "Core", topic: "Integer Division",
    question: "What is printed by `cout << 5 / 2;` in C++?",
    options: ["2.5", "2", "3", "0"],
    correctIndex: 1,
    explanation: "Dividing two ints truncates toward zero → 2. Use `5.0 / 2` for 2.5.",
  },
  {
    id: "cpp-3", track: "cpp", difficulty: "Intermediate", topic: "Pass by Reference",
    question: "Why pass a large `const std::vector<int>& data` to a read-only function?",
    options: [
      "It copies the whole vector twice",
      "Avoids expensive copying while preventing accidental mutation",
      "Forces sorting",
      "Converts it to a string",
    ],
    correctIndex: 1,
    explanation: "Const reference gives O(1) argument passing with compile-time read-only safety.",
  },
  {
    id: "cpp-4", track: "cpp", difficulty: "Challenge", topic: "Memory Safety",
    question: "Returning a raw pointer to a local stack variable causes:",
    options: ["Guaranteed zero value", "Undefined behavior (dangling pointer)", "Automatic heap copy", "Faster loops"],
    correctIndex: 1,
    explanation: "Local stack frames are destroyed when the function returns, leaving a dangling pointer.",
  },
  {
    id: "cpp-5", track: "cpp", difficulty: "Intermediate", topic: "STL Vector",
    question: "Which method safely throws `std::out_of_range` instead of silent memory corruption on bad index?",
    options: ["v[i]", "v.at(i)", "v.data()", "v.front()"],
    correctIndex: 1,
    explanation: "`vector::at(i)` performs bounds checking; `operator[]` skips bounds checks for raw speed.",
  },
  {
    id: "cpp-6", track: "cpp", difficulty: "Core", topic: "Loops",
    question: "How many times does `for (int i = 0; i < 5; i++)` execute?",
    options: ["4", "5", "6", "Infinite"],
    correctIndex: 1,
    explanation: "Runs for i = 0, 1, 2, 3, 4 — exactly 5 iterations.",
  },
  {
    id: "cpp-7", track: "cpp", difficulty: "Intermediate", topic: "Equality Trap",
    question: "What subtle bug exists in `if (x = 5)`?",
    options: [
      "Syntax error in C++17",
      "Assigns 5 to x instead of comparing (should be `==`), always evaluating true",
      "Deletes variable x",
      "Runs twice",
    ],
    correctIndex: 1,
    explanation: "Single `=` assigns; double `==` compares equality.",
  },
  {
    id: "cpp-8", track: "cpp", difficulty: "Challenge", topic: "RAII & Smart Pointers",
    question: "Which modern C++17 tool owns a heap object uniquely and frees it automatically with zero overhead?",
    options: ["malloc()", "std::unique_ptr<T>", "goto", "void*"],
    correctIndex: 1,
    explanation: "RAII with `std::unique_ptr` guarantees deterministic cleanup without manual `delete` leaks.",
  },
  {
    id: "cpp-9", track: "cpp", difficulty: "Intermediate", topic: "Bitwise AND",
    question: "What does `6 & 3` evaluate to in C++?",
    options: ["2", "3", "7", "18"],
    correctIndex: 0,
    explanation: "Binary 110 (6) & 011 (3) = 010 (2).",
  },
  {
    id: "cpp-10", track: "cpp", difficulty: "Challenge", topic: "Complexity",
    question: "What is the time complexity of `std::sort(v.begin(), v.end())`?",
    options: ["O(n)", "O(n log n)", "O(n²)", "O(1)"],
    correctIndex: 1,
    explanation: "The C++ standard guarantees O(n log n) comparisons using introsort.",
  },
];
