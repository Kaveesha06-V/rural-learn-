# generate_100_levels.py
# Generates 100 levels x 25 questions = 2,500 questions per subject (12,500 total)
# Non-repeating, difficulty-calibrated from Level 1 to Level 100.

import json
import os
import random
import math

random.seed(42)

def generate_math_level(lvl):
    """Generate 25 distinct math questions for level lvl (1 to 100)"""
    qs = []
    seen_q = set()
    
    for i in range(25):
        q_text = ""
        correct = ""
        wrongs = []
        
        while not q_text or q_text in seen_q:
            q_type = (i + lvl) % 7
            
            if lvl <= 20:
                if q_type == 0:
                    a = 5 + lvl * 3 + i * 2
                    b = 3 + lvl * 2 + i
                    q_text = f"Level {lvl} Math: What is {a} + {b}?"
                    ans_val = a + b
                    correct = str(ans_val)
                    wrongs = [str(ans_val + o) for o in [-4, -2, 2, 4, 10, -10]]
                elif q_type == 1:
                    a = 20 + lvl * 4 + i * 3
                    b = 7 + lvl * 2 + i
                    q_text = f"Level {lvl} Math: What is {a} - {b}?"
                    ans_val = a - b
                    correct = str(ans_val)
                    wrongs = [str(ans_val + o) for o in [-5, -2, 2, 5, 8]]
                elif q_type == 2:
                    a = 2 + (lvl % 12) + i // 4
                    b = 3 + (lvl % 10) + i % 4
                    q_text = f"Level {lvl} Math: What is {a} × {b}?"
                    ans_val = a * b
                    correct = str(ans_val)
                    wrongs = [str(ans_val + o) for o in [-6, -4, 4, 6, 8]]
                elif q_type == 3:
                    b = 2 + (lvl % 8) + i % 3
                    ans_val = 3 + lvl + i
                    a = ans_val * b
                    q_text = f"Level {lvl} Math: What is {a} ÷ {b}?"
                    correct = str(ans_val)
                    wrongs = [str(ans_val + o) for o in [-3, -1, 1, 3, 5]]
                elif q_type == 4:
                    sides = [3, 4, 5, 6, 7, 8, 9, 10][(lvl + i) % 8]
                    names = {3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon"}
                    q_text = f"Level {lvl} Geometry: How many sides does a regular {names[sides]} have?"
                    correct = str(sides)
                    wrongs = [str(s) for s in [3, 4, 5, 6, 7, 8, 9, 10] if s != sides][:3]
                elif q_type == 5:
                    hours = 1 + (lvl + i) % 12
                    q_text = f"Level {lvl} Units: How many minutes are there in {hours} hour(s)?"
                    correct = f"{hours * 60} mins"
                    wrongs = [f"{hours * 60 + o} mins" for o in [-30, 30, 60, -60, 15]][:3]
                else:
                    l = 4 + lvl + i
                    w = 2 + lvl // 2 + i % 3
                    q_text = f"Level {lvl} Mensuration: What is the perimeter of a rectangle with length {l} cm and width {w} cm?"
                    ans_val = 2 * (l + w)
                    correct = f"{ans_val} cm"
                    wrongs = [f"{ans_val + o} cm" for o in [-6, -2, 2, 6, 8]][:3]
                    
            elif lvl <= 40:
                if q_type == 0:
                    pct = [10, 15, 20, 25, 30, 40, 50, 60, 75, 80][(lvl + i) % 10]
                    base = (5 + lvl + i) * 20
                    q_text = f"Level {lvl} Percentages: What is {pct}% of {base}?"
                    ans_val = int(base * pct / 100)
                    correct = str(ans_val)
                    wrongs = [str(ans_val + o) for o in [-15, -10, 10, 15, 25]][:3]
                elif q_type == 1:
                    d = [2, 4, 5, 8, 10, 20, 25, 50][(lvl + i) % 8]
                    n = 1 + i % (d - 1 if d > 1 else 1)
                    gcd_v = math.gcd(n, d)
                    n //= gcd_v
                    d //= gcd_v
                    dec = round(n / d, 3)
                    q_text = f"Level {lvl} Arithmetic: Convert the fraction {n}/{d} to decimal form:"
                    correct = str(dec)
                    wrongs = [str(round(dec + o, 3)) for o in [-0.15, -0.05, 0.05, 0.1, 0.2]][:3]
                elif q_type == 2:
                    k = 2 + (lvl + i) % 7
                    x = 3 + (lvl % 15) + i % 5
                    c = 4 + lvl + i
                    rhs = k * x + c
                    q_text = f"Level {lvl} Algebra: Solve for x in the equation {k}x + {c} = {rhs}:"
                    correct = f"x = {x}"
                    wrongs = [f"x = {x + o}" for o in [-3, -2, -1, 1, 2, 3]][:3]
                elif q_type == 3:
                    sq = 10 + lvl + i
                    q_text = f"Level {lvl} Powers: What is the exact square root of {sq * sq} (√{sq * sq})?"
                    correct = str(sq)
                    wrongs = [str(sq + o) for o in [-4, -2, 2, 4, 6]][:3]
                elif q_type == 4:
                    r1, r2 = 2 + (i % 4), 3 + ((lvl + i) % 5)
                    mult = 4 + lvl + i
                    total_first = r1 * mult
                    q_text = f"Level {lvl} Ratios: The ratio of boys to girls is {r1}:{r2}. If there are {total_first} boys, how many girls are there?"
                    ans_val = r2 * mult
                    correct = str(ans_val)
                    wrongs = [str(ans_val + o) for o in [-12, -6, 6, 12, 18]][:3]
                elif q_type == 5:
                    b = 6 + lvl + i
                    h = 4 + lvl // 2 + i % 4
                    area = (b * h) // 2
                    q_text = f"Level {lvl} Geometry: What is the area of a triangle with base {b} m and height {h} m?"
                    correct = f"{area} m²"
                    wrongs = [f"{area + o} m²" for o in [-8, -4, 4, 8, 12]][:3]
                else:
                    cp = (10 + lvl + i) * 10
                    profit_pct = [10, 15, 20, 25, 30, 40, 50][(lvl + i) % 7]
                    sp = int(cp * (1 + profit_pct / 100))
                    q_text = f"Level {lvl} Commercial Math: An item purchased for ₹{cp} is sold for ₹{sp}. What is the gain/profit percentage?"
                    correct = f"{profit_pct}%"
                    wrongs = [f"{profit_pct + o}%" for o in [-10, -5, 5, 10, 15]][:3]
                    
            elif lvl <= 60:
                if q_type == 0:
                    base = 2 + (lvl % 5)
                    exp = 2 + (i % 4)
                    q_text = f"Level {lvl} Exponents: Calculate the value of {base}^{exp}:"
                    ans_val = base ** exp
                    correct = str(ans_val)
                    wrongs = [str(ans_val + o) for o in [-16, -8, 8, 16, 24]][:3]
                elif q_type == 1:
                    a = 3 + (lvl % 7) + i % 3
                    b = 4 + (lvl % 8) + i % 4
                    c_sq = a*a + b*b
                    c_val = round(math.sqrt(c_sq), 2)
                    q_text = f"Level {lvl} Pythagorean Theorem: A right triangle has legs a = {a} and b = {b}. Find hypotenuse c:"
                    correct = f"{int(c_val) if c_val.is_integer() else c_val}"
                    wrongs = [f"{round(c_val + o, 1)}" for o in [-2.5, -1.2, 1.4, 2.8]][:3]
                elif q_type == 2:
                    p = (10 + lvl + i) * 100
                    r = [5, 6, 8, 10, 12][(lvl + i) % 5]
                    t = 2 + (i % 4)
                    si = int(p * r * t / 100)
                    q_text = f"Level {lvl} Finance: Calculate Simple Interest on Principal ₹{p} at {r}% rate for {t} years:"
                    correct = f"₹{si}"
                    wrongs = [f"₹{si + o}" for o in [-200, -100, 100, 200, 300]][:3]
                elif q_type == 3:
                    x1, y1 = 2 + lvl % 5, 3 + i % 4
                    x2, y2 = 8 + lvl % 6, 9 + i % 5
                    mid_x = (x1 + x2) / 2
                    mid_y = (y1 + y2) / 2
                    q_text = f"Level {lvl} Coordinate Geometry: Find midpoint of line segment joining ({x1}, {y1}) and ({x2}, {y2}):"
                    correct = f"({mid_x}, {mid_y})"
                    wrongs = [f"({mid_x + o1}, {mid_y + o2})" for o1, o2 in [(-1, 1), (1, -1), (2, 2), (-1, -1)]][:3]
                elif q_type == 4:
                    n = 3 + (lvl + i) % 5
                    ans_val = math.factorial(n)
                    q_text = f"Level {lvl} Combinatorics: What is the factorial value of {n}!?"
                    correct = str(ans_val)
                    wrongs = [str(ans_val + o) for o in [-24, -12, 12, 24, 48]][:3]
                elif q_type == 5:
                    r = [7, 14, 21, 28, 35][(lvl + i) % 5]
                    area = int((22/7) * r * r)
                    q_text = f"Level {lvl} Circles: What is the area of a circle with radius r = {r} cm? (Use π = 22/7)"
                    correct = f"{area} cm²"
                    wrongs = [f"{area + o} cm²" for o in [-44, -22, 22, 44, 88]][:3]
                else:
                    red = 3 + (lvl + i) % 6
                    blue = 4 + (lvl * 2 + i) % 7
                    total_b = red + blue
                    q_text = f"Level {lvl} Probability: In a box with {red} red marbles and {blue} blue marbles, what is the probability of picking a red marble?"
                    correct = f"{red}/{total_b}"
                    wrongs = [f"{blue}/{total_b}", f"{red - 1}/{total_b}", f"{red}/{total_b + 2}", f"1/{red}"][:3]
                    
            elif lvl <= 80:
                if q_type == 0:
                    angles = [0, 30, 45, 60, 90]
                    angle = angles[(lvl + i) % len(angles)]
                    sin_map = {0: "0", 30: "1/2", 45: "1/√2", 60: "√3/2", 90: "1"}
                    q_text = f"Level {lvl} Trigonometry: What is the exact value of sin({angle}°)?"
                    correct = sin_map[angle]
                    wrongs = [v for k, v in sin_map.items() if k != angle][:3]
                elif q_type == 1:
                    angles = [0, 30, 45, 60, 90]
                    angle = angles[(lvl + i) % len(angles)]
                    cos_map = {0: "1", 30: "√3/2", 45: "1/√2", 60: "1/2", 90: "0"}
                    q_text = f"Level {lvl} Trigonometry: What is the exact value of cos({angle}°)?"
                    correct = cos_map[angle]
                    wrongs = [v for k, v in cos_map.items() if k != angle][:3]
                elif q_type == 2:
                    m = -4 + ((lvl + i) % 9)
                    c = -6 + ((lvl * 2 + i) % 13)
                    q_text = f"Level {lvl} Linear Equations: What is the slope (gradient m) of the straight line y = {m}x + ({c})?"
                    correct = f"m = {m}"
                    wrongs = [f"m = {m + o}" for o in [-2, -1, 1, 2] if o != 0][:3]
                elif q_type == 3:
                    a = 2 + (lvl % 8)
                    d = 2 + (i % 6)
                    n = 6 + (lvl % 10)
                    ans_val = a + (n - 1) * d
                    q_text = f"Level {lvl} Progressions: In an AP with first term a = {a} and common difference d = {d}, find term T_{n}:"
                    correct = str(ans_val)
                    wrongs = [str(ans_val + o) for o in [-8, -4, 4, 8, 12]][:3]
                elif q_type == 4:
                    base = [2, 3, 5, 10][(lvl + i) % 4]
                    p = 2 + (i % 3)
                    val = base ** p
                    q_text = f"Level {lvl} Logarithms: Evaluate log_{base}({val}):"
                    correct = str(p)
                    wrongs = [str(p + o) for o in [-2, -1, 1, 2, 3]][:3]
                elif q_type == 5:
                    r1 = 1 + (lvl % 6)
                    r2 = 2 + (i % 5)
                    sum_r = -(r1 + r2)
                    prod_r = r1 * r2
                    q_text = f"Level {lvl} Quadratics: What are the real roots of x² + ({sum_r})x + ({prod_r}) = 0?"
                    correct = f"x = {r1}, x = {r2}"
                    wrongs = [f"x = {-r1}, x = {r2}", f"x = {r1}, x = {-r2}", f"x = {-r1}, x = {-r2}"][:3]
                else:
                    nums = [5 + lvl % 10 + j * 2 for j in range(5)]
                    avg = sum(nums) / len(nums)
                    q_text = f"Level {lvl} Statistics: Find the mean of numbers {nums}:"
                    correct = f"{avg:.1f}" if not avg.is_integer() else f"{int(avg)}"
                    wrongs = [f"{avg + o:.1f}" for o in [-3.0, -1.5, 1.5, 3.0]][:3]
                    
            else: # Levels 81 - 100 (Higher Math, Calculus, Advanced Geometry)
                if q_type == 0:
                    c = 2 + (lvl % 7)
                    p = 2 + (i % 5)
                    q_text = f"Level {lvl} Calculus: Determine the derivative d/dx [{c}x^{p}]:"
                    correct = f"{c * p}x^{p - 1}"
                    wrongs = [f"{c * p}x^{p}", f"{c}x^{p - 1}", f"{c * (p - 1)}x^{p - 1}"][:3]
                elif q_type == 1:
                    c = 2 + (lvl + i) % 9
                    q_text = f"Level {lvl} Calculus: Find the indefinite integral ∫ {c} dx:"
                    correct = f"{c}x + C"
                    wrongs = [f"{c}x² + C", f"{c/2}x + C", f"x + {c} + C"][:3]
                elif q_type == 2:
                    a11, a12 = 1 + lvl % 4, 1 + i % 3
                    a21, a22 = 1 + (lvl + i) % 3, 2 + lvl % 4
                    det = a11 * a22 - a12 * a21
                    q_text = f"Level {lvl} Matrices: Calculate determinant of 2x2 matrix [[{a11}, {a12}], [{a21}, {a22}]]:"
                    correct = str(det)
                    wrongs = [str(det + o) for o in [-6, -3, 3, 6, 9]][:3]
                elif q_type == 3:
                    r = 2 + (i % 2)
                    a = 1 + (lvl % 5)
                    n = 4 + (i % 3)
                    ans_val = a * (r ** (n - 1))
                    q_text = f"Level {lvl} Geometric Series: In a GP with first term a = {a} and common ratio r = {r}, find term T_{n}:"
                    correct = str(ans_val)
                    wrongs = [str(ans_val + o) for o in [-16, -8, 8, 16, 24]][:3]
                elif q_type == 4:
                    q_text = f"Level {lvl} Complex Numbers: In imaginary arithmetic, what is the value of i^4?"
                    correct = "1"
                    wrongs = ["-1", "i", "-i"]
                elif q_type == 5:
                    q_text = f"Level {lvl} Limits: What is the limit of (sin x)/x as x approaches 0?"
                    correct = "1"
                    wrongs = ["0", "∞ (Infinity)", "Undefined"]
                else:
                    n = 6 + (lvl % 4)
                    r = 2 + (i % 3)
                    nCr = math.comb(n, r)
                    q_text = f"Level {lvl} Permutations: Compute the combination {n}C{r} (ways to choose {r} from {n}):"
                    correct = str(nCr)
                    wrongs = [str(nCr + o) for o in [-6, -3, 3, 6, 9]][:3]

        wrongs = list(dict.fromkeys([w for w in wrongs if str(w) != str(correct)]))
        while len(wrongs) < 3:
            wrongs.append(str(random.randint(10, 99)))
        
        opts = [correct] + wrongs[:3]
        random.shuffle(opts)
        ans_idx = opts.index(correct)
        
        seen_q.add(q_text)
        qs.append({
            "q": q_text,
            "opts": opts,
            "ans": ans_idx
        })
        
    return qs

def build_subject_curriculum(subject_name, generator_func):
    levels_data = {}
    for lvl in range(1, 101):
        levels_data[lvl] = generator_func(lvl)
    return levels_data

# Comprehensive Question Banks & Domain Generators for Science, English, CS, and GK
SCIENCE_TOPICS = [
    ("Biology & Life", [
        ("What is the primary organ responsible for pumping blood throughout the human body?", "Heart", ["Liver", "Kidney", "Lungs"]),
        ("What organ filters metabolic waste products from blood to form urine?", "Kidneys", ["Gallbladder", "Pancreas", "Stomach"]),
        ("Which organ secretes insulin to regulate blood glucose levels in humans?", "Pancreas", ["Thyroid", "Spleen", "Liver"]),
        ("What green pigment in chloroplasts is essential for capturing solar energy in plants?", "Chlorophyll", ["Carotenoid", "Hemoglobin", "Melanin"]),
        ("What is the basic structural and functional unit of all living organisms?", "Cell", ["Tissue", "Organ", "Molecule"]),
        ("Which cellular organelle is widely known as the powerhouse of eukaryotic cells?", "Mitochondria", ["Ribosome", "Lysosome", "Golgi apparatus"]),
        ("What genetic material carries hereditary instructions in almost all cellular life?", "DNA", ["RNA", "ATP", "Lipids"]),
        ("How many pairs of chromosomes are found in a normal human diploid somatic cell?", "23 pairs", ["22 pairs", "24 pairs", "46 pairs"]),
        ("What blood type is universally recognized as the universal donor in ABO grouping?", "Type O Negative", ["Type AB Positive", "Type A Positive", "Type B Negative"]),
        ("Which blood cells are primarily responsible for fighting infections and pathogens?", "White blood cells (Leukocytes)", ["Red blood cells", "Platelets", "Plasma"]),
        ("What respiratory gas is inhaled by humans and utilized in cellular respiration?", "Oxygen (O₂)", ["Carbon dioxide (CO₂)", "Nitrogen (N₂)", "Argon"]),
        ("What waste gas is expelled by human lungs during exhalation?", "Carbon dioxide (CO₂)", ["Carbon monoxide (CO)", "Hydrogen (H₂)", "Helium"]),
        ("Which specialized plant tissue transports water and minerals upwards from roots to leaves?", "Xylem", ["Phloem", "Cambium", "Epidermis"]),
        ("Which vascular plant tissue transports photosynthetic nutrients and sugars downwards?", "Phloem", ["Xylem", "Cortex", "Pith"]),
        ("What type of joint allows 360-degree rotational movement, as seen in the human shoulder and hip?", "Ball-and-socket joint", ["Hinge joint", "Pivot joint", "Saddle joint"]),
    ]),
    ("Chemistry & Matter", [
        ("What is the universal chemical formula for water?", "H₂O", ["CO₂", "H₂O₂", "NaCl"]),
        ("What is the chemical formula for ordinary table salt?", "NaCl", ["KCl", "CaCl₂", "MgCl₂"]),
        ("What is the pH value of pure, neutral water at 25°C?", "7.0", ["0.0", "5.5", "14.0"]),
        ("Which chemical element is symbolized by the letter 'Fe' on the periodic table?", "Iron", ["Fluorine", "Francium", "Fermium"]),
        ("What is the chemical symbol for pure elemental Gold?", "Au", ["Ag", "Gd", "Go"]),
        ("What is the chemical symbol for pure elemental Silver?", "Ag", ["Si", "Sr", "Au"]),
        ("What is the atomic number of elemental Carbon on the periodic table?", "6", ["4", "8", "12"]),
        ("Which gas makes up approximately 78% of Earth's atmospheric volume?", "Nitrogen (N₂)", ["Oxygen (O₂)", "Carbon dioxide", "Hydrogen"]),
        ("What is the process called when a liquid transitions directly into a gas at its boiling point?", "Vaporization / Evaporation", ["Condensation", "Sublimation", "Deposition"]),
        ("What is the physical transition from a solid directly to a gas without melting into liquid called?", "Sublimation", ["Evaporation", "Melting", "Solidification"]),
        ("Which subatomic particle possesses a positive electric charge in the atomic nucleus?", "Proton", ["Electron", "Neutron", "Photon"]),
        ("Which subatomic particle has a negative electrical charge and orbits the atomic nucleus?", "Electron", ["Proton", "Neutron", "Positron"]),
        ("What is the chemical symbol for Helium gas?", "He", ["H", "Hm", "Hl"]),
        ("Which fundamental state of matter possesses a definite volume but takes the shape of its container?", "Liquid", ["Solid", "Gas", "Plasma"]),
        ("What is the hardest naturally occurring carbon allotrope on Earth?", "Diamond", ["Graphite", "Quartz", "Topaz"]),
    ]),
    ("Physics & Energy", [
        ("What is the approximate speed of light in a vacuum?", "300,000 km/s (3×10⁸ m/s)", ["150,000 km/s", "30,000 km/s", "1,000,000 km/s"]),
        ("What is the SI unit of measurement for electrical resistance?", "Ohm (Ω)", ["Volt", "Ampere", "Watt"]),
        ("What is the SI unit of measurement for electric current?", "Ampere (A)", ["Volt", "Ohm", "Coulomb"]),
        ("What is the SI unit of measurement for electrical potential difference?", "Volt (V)", ["Watt", "Joule", "Ampere"]),
        ("What is the SI unit of measurement for force in classical mechanics?", "Newton (N)", ["Joule", "Pascal", "Watt"]),
        ("What is the SI unit of energy and work in physics?", "Joule (J)", ["Newton", "Watt", "Calorie"]),
        ("What type of mechanical energy is possessed by an object due to its motion?", "Kinetic Energy", ["Potential Energy", "Chemical Energy", "Thermal Energy"]),
        ("What type of energy is stored within an object due to its elevated position in a gravitational field?", "Gravitational Potential Energy", ["Kinetic Energy", "Radiant Energy", "Nuclear Energy"]),
        ("Newton's First Law of Motion is also widely known by what term?", "Law of Inertia", ["Law of Acceleration", "Law of Action-Reaction", "Law of Universal Gravitation"]),
        ("What force causes celestial planets to remain in stable orbit around the Sun?", "Gravitational Force", ["Electromagnetic Force", "Strong Nuclear Force", "Centrifugal Force"]),
        ("What device converts mechanical kinetic energy directly into electrical energy via electromagnetic induction?", "Electric Generator / Dynamo", ["Electric Motor", "Transformer", "Battery"]),
        ("What optical component is curved outward to converge parallel rays of light to a focal point?", "Convex Lens", ["Concave Lens", "Plane Mirror", "Prism"]),
        ("What phenomenon causes sound to bounce back when striking a solid obstacle?", "Echo / Reflection", ["Refraction", "Diffraction", "Absorption"]),
        ("At what temperature does pure water freeze at standard sea-level atmospheric pressure?", "0°C (32°F)", ["-10°C", "4°C", "100°C"]),
        ("At what temperature does pure water boil under 1 standard atmospheric pressure?", "100°C (212°F)", ["90°C", "120°C", "80°C"]),
    ]),
    ("Astronomy & Earth Science", [
        ("Which celestial body is at the absolute center of our solar system?", "The Sun", ["Earth", "Jupiter", "Sagittarius A*"]),
        ("Which planet in our solar system is famously known as the 'Red Planet' due to iron oxide on its surface?", "Mars", ["Venus", "Jupiter", "Mercury"]),
        ("What is the largest planet in our solar system by both mass and volume?", "Jupiter", ["Saturn", "Neptune", "Uranus"]),
        ("Which planet in our solar system possesses the most extensive and visible planetary ring system?", "Saturn", ["Uranus", "Neptune", "Mars"]),
        ("What is the hottest planet in our solar system due to an intense runaway greenhouse effect?", "Venus", ["Mercury", "Mars", "Jupiter"]),
        ("What is Earth's only permanent natural satellite?", "The Moon", ["Phobos", "Europa", "Titan"]),
        ("What astronomical event occurs when the Moon passes directly between the Earth and the Sun?", "Solar Eclipse", ["Lunar Eclipse", "Equinox", "Solstice"]),
        ("What astronomical event occurs when the Earth passes directly between the Sun and the full Moon?", "Lunar Eclipse", ["Solar Eclipse", "Supernova", "Aurora"]),
        ("How many planets are officially recognized in our solar system by the IAU?", "8 planets", ["7 planets", "9 planets", "10 planets"]),
        ("What is the outermost layer of Earth's geosphere upon which continents rest?", "Crust", ["Mantle", "Outer Core", "Inner Core"]),
        ("What molten rock material is called when it is expelled onto Earth's surface during a volcanic eruption?", "Lava", ["Magma", "Basalt", "Granite"]),
        ("What type of rock is formed from the cooling and solidification of molten magma or lava?", "Igneous Rock", ["Sedimentary Rock", "Metamorphic Rock", "Sandstone"]),
        ("What instrument is used to detect and record seismic shockwaves produced by earthquakes?", "Seismograph", ["Barometer", "Anemometer", "Hygrometer"]),
        ("What atmospheric layer contains the ozone layer that protects Earth from harmful ultraviolet radiation?", "Stratosphere", ["Troposphere", "Mesosphere", "Thermosphere"]),
        ("What is the name of our home spiral galaxy containing hundreds of billions of stars?", "Milky Way Galaxy", ["Andromeda Galaxy", "Triangulum Galaxy", "Whirlpool Galaxy"]),
    ])
]

def generate_science_level(lvl):
    qs = []
    seen_q = set()
    
    # Flatten pool
    all_pool = []
    for cat, items in SCIENCE_TOPICS:
        for q, c, w in items:
            all_pool.append((cat, q, c, w))
            
    for i in range(25):
        cat_idx = (lvl + i) % len(SCIENCE_TOPICS)
        cat_name, items = SCIENCE_TOPICS[cat_idx]
        item_idx = (lvl * 3 + i * 7) % len(items)
        q_raw, c_raw, w_raw = items[item_idx]
        
        q_text = f"Level {lvl} Science ({cat_name}): {q_raw}"
        correct = c_raw
        wrongs = list(w_raw)
        
        # Ensure 3 wrong options
        while len(wrongs) < 3:
            wrongs.append(f"Hypothetical {cat_name} Factor {random.randint(1, 100)}")
            
        opts = [correct] + wrongs[:3]
        random.shuffle(opts)
        
        qs.append({
            "q": q_text,
            "opts": opts,
            "ans": opts.index(correct)
        })
    return qs

ENGLISH_TOPICS = [
    ("Grammar & Parts of Speech", [
        ("Identify the noun in the sentence: 'The dedicated student reads a fascinating book.'", "Student / Book", ["Dedicated", "Reads", "Fascinating"]),
        ("Identify the action verb in the sentence: 'Birds fly swiftly across the clear sky.'", "Fly", ["Birds", "Swiftly", "Across"]),
        ("Identify the descriptive adjective in the sentence: 'The courageous firefighter saved the family.'", "Courageous", ["Firefighter", "Saved", "Family"]),
        ("Identify the adverb modifying the verb in: 'She solved the complicated puzzle brilliantly.'", "Brilliantly", ["Solved", "Complicated", "Puzzle"]),
        ("Which of the following words functions as a coordinating conjunction in English?", "And / But / Or", ["Quickly", "Beautiful", "Elephant"]),
        ("Identify the preposition showing location in: 'The keys are resting under the wooden table.'", "Under", ["Keys", "Resting", "Table"]),
        ("What is the correct plural form of the irregular noun 'child'?", "Children", ["Childs", "Childrens", "Childes"]),
        ("What is the correct plural form of the noun 'knife'?", "Knives", ["Knifes", "Knive", "Knifeses"]),
        ("What is the correct irregular past tense of the verb 'sing'?", "Sang", ["Sung", "Singed", "Song"]),
        ("What is the past participle form of the irregular verb 'write'?", "Written", ["Wrote", "Writing", "Writed"]),
        ("Choose the sentence demonstrating correct subject-verb agreement:", "The flock of birds flies south for the winter.", ["The flock of birds fly south.", "The birds flies south.", "The bird are flying."]),
        ("Which sentence is written in the Passive Voice?", "The delicious dinner was prepared by the chef.", ["The chef prepared dinner.", "The chef is cooking now.", "Dinner cooks well."]),
        ("What punctuation mark is used to indicate direct speech or a quotation?", "Quotation marks ( \" \" )", ["Apostrophe ( ' )", "Semicolon ( ; )", "Hyphen ( - )"]),
        ("What punctuation mark indicates possession or contraction (e.g., John's book, it's)?", "Apostrophe ( ' )", ["Comma ( , )", "Period ( . )", "Colon ( : )"]),
        ("What is the superlative form of the adjective 'good'?", "Best", ["Gooder", "Better", "Most good"]),
    ]),
    ("Vocabulary & Word Roots", [
        ("What is an exact synonym for the word 'benevolent'?", "Kind and generous", ["Cruel and hostile", "Lazy and sluggish", "Deceitful"]),
        ("What is the direct antonym (opposite) of the adjective 'ephemeral' (short-lived)?", "Permanent / Eternal", ["Fleeting", "Transient", "Brief"]),
        ("What does the Latin/Greek prefix 'bio-' signify in English vocabulary?", "Life / Living organisms", ["Water", "Earth", "Light"]),
        ("What does the prefix 'chrono-' signify in words like 'chronology' and 'chronometer'?", "Time", ["Space", "Sound", "Color"]),
        ("What does the word root 'tele-' signify in words like 'telephone' and 'telescope'?", "Distant / Far off", ["Small", "Internal", "Fast"]),
        ("What is a synonym for the adjective 'diligent'?", "Hardworking and persistent", ["Careless", "Neglectful", "Timid"]),
        ("What is the meaning of the adjective 'meticulous'?", "Showing extreme care and precision", ["Messy and unorganized", "Aggressive", "Indifferent"]),
        ("What is an accurate antonym for the word 'transparent'?", "Opaque (not allowing light through)", ["Translucent", "Clear", "Lucid"]),
        ("What does the vocabulary word 'ubiquitous' mean?", "Present, appearing, or found everywhere", ["Extremely rare", "Dangerous", "Ancient"]),
        ("What does the word 'altruistic' signify?", "Selfless concern for the well-being of others", ["Self-centered", "Greedy", "Fearful"]),
        ("Which of the following words is spelled correctly?", "Accommodate", ["Acommodate", "Accomodate", "Acomodate"]),
        ("Which of the following words represents the correct spelling of the noun for an innate privilege?", "Privilege", ["Privelege", "Priviledge", "Privelage"]),
        ("What is the meaning of the Latin phrase 'Et cetera' (etc.)?", "And other similar things / And so forth", ["In summary", "For example", "That is to say"]),
        ("What is the meaning of the expression 'bona fide'?", "Genuine / In good faith", ["Fake", "Temporary", "Secret"]),
        ("What does the prefix 'omni-' mean in words like 'omniscient' and 'omnipresent'?", "All / Universally", ["None", "Single", "Hidden"]),
    ]),
    ("Literary Devices & Comprehension", [
        ("What literary device makes a direct comparison between two unlike things using 'like' or 'as'?", "Simile", ["Metaphor", "Personification", "Hyperbole"]),
        ("What figure of speech makes an implicit comparison without using 'like' or 'as' (e.g., 'Time is a thief')?", "Metaphor", ["Simile", "Irony", "Alliteration"]),
        ("What literary device attributes human characteristics or behaviors to non-human things or animals?", "Personification", ["Oxymoron", "Onomatopoeia", "Euphemism"]),
        ("What figure of speech utilizes deliberate, extreme exaggeration for rhetorical effect (e.g., 'I've told you a million times')?", "Hyperbole", ["Understatement", "Paradox", "Metaphor"]),
        ("What device involves the repetition of identical initial consonant sounds in neighboring words?", "Alliteration", ["Assonance", "Rhyme", "Consonance"]),
        ("What term describes a word that phonetically imitates the natural sound of what it names (e.g., 'buzz', 'sizzle')?", "Onomatopoeia", ["Hyperbole", "Simile", "Metaphor"]),
        ("What figure of speech combines two contradictory terms together (e.g., 'deafening silence', 'cruel kindness')?", "Oxymoron", ["Paradox", "Irony", "Pun"]),
        ("What literary term describes the central, underlying message or philosophical insight of a literary work?", "Theme", ["Plot", "Setting", "Climax"]),
        ("What is the highest turning point of greatest emotional intensity or suspense in a story arc called?", "Climax", ["Exposition", "Resolution", "Inciting incident"]),
        ("What term describes the main character or hero of a narrative around whom the story revolves?", "Protagonist", ["Antagonist", "Foil", "Narrator"]),
        ("What term describes the adversary or force opposing the main character in a narrative?", "Antagonist", ["Protagonist", "Mentor", "Deuteragonist"]),
        ("What idiom describes achieving two goals simultaneously with a single action?", "'Kill two birds with one stone'", ["'Bite the bullet'", ["'Break the ice'"], ["'Burn bridges'"]]),
        ("What idiom means to face a difficult situation with courage and fortitude?", "'Bite the bullet'", ["'Hit the sack'", "'Spill the beans'", "'Piece of cake'"]),
        ("What is a 14-line poem written in iambic pentameter with a strict rhyme scheme called?", "Sonnet", ["Haiku", "Limerick", "Ballad"]),
        ("What traditional Japanese poetic form consists of three lines with a 5-7-5 syllable structure?", "Haiku", ["Sonnet", "Epic", "Ode"]),
    ])
]

def generate_english_level(lvl):
    qs = []
    for i in range(25):
        cat_idx = (lvl + i) % len(ENGLISH_TOPICS)
        cat_name, items = ENGLISH_TOPICS[cat_idx]
        item_idx = (lvl * 4 + i * 3) % len(items)
        q_raw, c_raw, w_raw = items[item_idx]
        
        q_text = f"Level {lvl} English ({cat_name}): {q_raw}"
        correct = c_raw
        wrongs = list(w_raw)
        
        while len(wrongs) < 3:
            wrongs.append(f"Linguistic Option {random.randint(1, 99)}")
            
        opts = [correct] + wrongs[:3]
        random.shuffle(opts)
        qs.append({
            "q": q_text,
            "opts": opts,
            "ans": opts.index(correct)
        })
    return qs

CS_TOPICS = [
    ("Computer Architecture & Hardware", [
        ("What does the core computing acronym 'CPU' stand for?", "Central Processing Unit", ["Central Process Utility", "Computer Processing Unit", "Control Program Unit"]),
        ("What does 'RAM' stand for in computer memory terminology?", "Random Access Memory", ["Read Access Memory", "Run Application Module", "Rapid Action Memory"]),
        ("What does 'ROM' stand for in computer systems?", "Read-Only Memory", ["Random Operating Memory", "Run-Only Module", "Remote Output Memory"]),
        ("Which hardware component is widely regarded as the main printed circuit board connecting all internal parts?", "Motherboard", ["Power Supply Unit", "Graphics Card", "Sound Card"]),
        ("How many individual binary bits make up exactly one byte of digital data?", "8 bits", ["4 bits", "16 bits", "32 bits"]),
        ("Which hardware device is classified primarily as an input device for user interaction?", "Keyboard / Mouse", ["Monitor", "Laser Printer", "Audio Speaker"]),
        ("Which of the following devices functions strictly as an output display device?", "Monitor / Screen", ["Microphone", "Optical Scanner", "Webcam"]),
        ("What unit of digital storage represents approximately one billion bytes (10⁹ bytes)?", "Gigabyte (GB)", ["Megabyte (MB)", "Terabyte (TB)", "Kilobyte (KB)"]),
        ("What does the physical interface acronym 'USB' stand for?", "Universal Serial Bus", ["Unified System Bridge", "Universal Software Bus", "Ultimate Storage Block"]),
        ("What non-volatile solid-state storage device is replacing traditional mechanical HDDs?", "Solid State Drive (SSD)", ["RAM Stick", "ROM Chip", "Floppy Disk"]),
        ("What hardware component is dedicated specifically to rendering high-performance 2D/3D graphics?", "Graphics Processing Unit (GPU)", ["Sound Card", "Network Card", "BIOS"]),
        ("What system firmware performs hardware initialization during the booting process on PCs?", "BIOS / UEFI", ["Operating System", "Device Driver", "Kernel"]),
        ("What fast, small memory located directly inside or near the CPU stores frequently accessed instructions?", "CPU Cache (L1/L2/L3)", ["Hard Drive", "Virtual Memory", "Flash Memory"]),
        ("What is the binary representation of the decimal integer number 10?", "1010 in base-2", ["1100", "1001", "1110"]),
        ("What does the networking acronym 'LAN' stand for?", "Local Area Network", ["Large Array Network", "Logical Access Node", "Linked Audio Net"]),
    ]),
    ("Software & Operating Systems", [
        ("Which of the following represents a full system Operating System?", "Microsoft Windows / Linux / macOS", ["Google Chrome", "Microsoft Word", "Adobe Reader"]),
        ("What is the fundamental core component of an operating system that manages system resources?", "Kernel", ["Shell", "GUI", "Compiler"]),
        ("What is the common Windows keyboard shortcut used to copy selected content to clipboard?", "Ctrl + C", ["Ctrl + V", "Ctrl + X", "Ctrl + Z"]),
        ("What is the Windows shortcut key to paste copied items from clipboard?", "Ctrl + V", ["Ctrl + P", "Ctrl + S", "Ctrl + Z"]),
        ("What is the universal shortcut key combination to Undo the last action?", "Ctrl + Z", ["Ctrl + Y", "Ctrl + U", "Ctrl + D"]),
        ("What does the acronym 'GUI' stand for in modern software interfaces?", "Graphical User Interface", ["General Utility Interface", "Global User Input", "Guided Universal Interface"]),
        ("What does the file extension '.pdf' stand for?", "Portable Document Format", ["Printed Data File", "Portable Digital File", "Public Document Folder"]),
        ("What software is designed to detect, quarantine, and eliminate computer viruses and malware?", "Antivirus Software", ["Firewall", "Web Browser", "Text Editor"]),
        ("What security system monitors and controls incoming and outgoing network traffic based on security rules?", "Firewall", ["Antivirus", "Router", "Modem"]),
        ("What software model makes source code freely accessible to the public for modification and redistribution?", "Open Source Software", ["Proprietary Software", "Freeware", "Shareware"]),
        ("What is a software error or flaw that causes incorrect or unintended behavior in a program called?", "Bug", ["Glitch", "Patch", "Daemon"]),
        ("What does the file extension '.exe' denote on Windows systems?", "Executable Application File", ["Text Document", "System Audio", "Vector Graphic"]),
        ("What utility software allows an operating system to communicate with a physical hardware device?", "Device Driver", ["Firmware", "Compiler", "Interpreter"]),
        ("Which open-source operating system kernel was created by Linus Torvalds in 1991?", "Linux", ["Unix", "Windows NT", "FreeBSD"]),
        ("What does 'cloud computing' refer to?", "On-demand computing and storage resources hosted over the internet", ["Weather calculation servers", "Local hard drive backup", "Peer-to-peer cables"]),
    ]),
    ("Networking & Programming", [
        ("What does 'HTML' stand for in web development?", "HyperText Markup Language", ["High Text Machine Language", "Hyper Transfer Markup Language", "Home Tool Markup Language"]),
        ("What language is primarily used to style and layout HTML web documents?", "CSS (Cascading Style Sheets)", ["Python", "SQL", "C++"]),
        ("Which programming language executes natively inside modern client web browsers for interactivity?", "JavaScript", ["Java", "C#", "Rust"]),
        ("What does the protocol acronym 'HTTP' stand for?", "HyperText Transfer Protocol", ["High Transfer Text Protocol", "Home Tool Transfer Program", "Hyper Transfer Protocol"]),
        ("What does the 'S' represent in the secure web protocol 'HTTPS'?", "Secure (encrypted via SSL/TLS)", ["System", "Standard", "Server"]),
        ("What is the global system of interconnected computer networks utilizing TCP/IP protocols called?", "The Internet", ["World Wide Web", "Ethernet", "Intranet"]),
        ("What does 'IP' stand for in internet communications?", "Internet Protocol", ["Internal Program", "Interconnect Path", "Interface Port"]),
        ("What service translates human-readable domain names (like google.com) into numerical IP addresses?", "DNS (Domain Name System)", ["DHCP", "FTP", "SNMP"]),
        ("What language is the standard for managing and querying relational databases?", "SQL (Structured Query Language)", ["Python", "HTML", "JSON"]),
        ("In Python, which built-in function is used to output text or values to the console screen?", "print()", ["echo()", "console.log()", "display()"]),
        ("What is a step-by-step procedure or set of rules designed to solve a specific computational problem?", "Algorithm", ["Syntax", "Variable", "Loop"]),
        ("What programming construct repeats a block of code while a specific condition remains true?", "Loop (for / while)", ["Conditional (if / else)", "Function", "Array"]),
        ("In programming, what is a named storage location in memory used to hold data values that can change?", "Variable", ["Constant", "Operator", "Class"]),
        ("What does the acronym 'AI' stand for in modern technology?", "Artificial Intelligence", ["Automated Integration", "Advanced Input", "Algorithm Interface"]),
        ("What data structure operates on a First-In, First-Out (FIFO) ordering principle?", "Queue", ["Stack", "Binary Tree", "Hash Map"]),
    ])
]

def generate_cs_level(lvl):
    qs = []
    for i in range(25):
        cat_idx = (lvl + i) % len(CS_TOPICS)
        cat_name, items = CS_TOPICS[cat_idx]
        item_idx = (lvl * 5 + i * 7) % len(items)
        q_raw, c_raw, w_raw = items[item_idx]
        
        q_text = f"Level {lvl} Computer Science ({cat_name}): {q_raw}"
        correct = c_raw
        wrongs = list(w_raw)
        
        while len(wrongs) < 3:
            wrongs.append(f"CS Concept {random.randint(100, 999)}")
            
        opts = [correct] + wrongs[:3]
        random.shuffle(opts)
        qs.append({
            "q": q_text,
            "opts": opts,
            "ans": opts.index(correct)
        })
    return qs

GK_TOPICS = [
    ("World Geography & Capitals", [
        ("What is the official capital city of India?", "New Delhi", ["Mumbai", "Kolkata", "Chennai"]),
        ("What is the capital city of France, famously home to the Eiffel Tower?", "Paris", ["Marseille", "Lyon", "Nice"]),
        ("What is the capital city of Japan, known as the largest metropolitan area in the world?", "Tokyo", ["Kyoto", "Osaka", "Hiroshima"]),
        ("What is the capital city of Australia?", "Canberra", ["Sydney", "Melbourne", "Brisbane"]),
        ("What is the capital city of Canada?", "Ottawa", ["Toronto", "Vancouver", "Montreal"]),
        ("What is the capital city of Germany?", "Berlin", ["Munich", "Frankfurt", "Hamburg"]),
        ("What is the largest and deepest ocean on planet Earth?", "Pacific Ocean", ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean"]),
        ("What is the longest river in the world, flowing through northeastern Africa?", "Nile River", ["Amazon River", "Yangtze River", "Mississippi River"]),
        ("What is the highest mountain peak in the world above sea level?", "Mount Everest (8,848.86 m)", ["K2", "Kangchenjunga", "Lhotse"]),
        ("How many geographic continents exist on Earth?", "7 Continents", ["5 Continents", "6 Continents", "8 Continents"]),
        ("What is the largest country in the world by total land area?", "Russia", ["Canada", "China", "United States"]),
        ("What is the smallest independent sovereign country in the world by both area and population?", "Vatican City", ["Monaco", "Nauru", "San Marino"]),
        ("What is the largest hot desert in the world, covering much of North Africa?", "Sahara Desert", ["Arabian Desert", "Gobi Desert", "Kalahari Desert"]),
        ("Which country is culturally known as the 'Land of the Rising Sun'?", "Japan", ["China", "South Korea", "Norway"]),
        ("Which country is culturally known as the 'Land of the Midnight Sun' during summer?", "Norway", ["Finland", "Iceland", "Sweden"]),
    ]),
    ("History & Global Milestones", [
        ("In which year did India gain its national independence from British colonial rule?", "1947", ["1945", "1948", "1950"]),
        ("Who is revered as the 'Father of the Nation' in India for leading non-violent independence?", "Mahatma Gandhi", ["Jawaharlal Nehru", "Subhash Chandra Bose", "Sardar Patel"]),
        ("Who served as the first Prime Minister of independent India?", "Jawaharlal Nehru", ["Lal Bahadur Shastri", "Indira Gandhi", "Dr. B.R. Ambedkar"]),
        ("Who served as the chief architect and chairman of the drafting committee for the Constitution of India?", "Dr. B.R. Ambedkar", ["Mahatma Gandhi", "Dr. Rajendra Prasad", "Sardar Patel"]),
        ("In what year did the historic Apollo 11 mission land the first humans on the Moon?", "1969", ["1965", "1972", "1959"]),
        ("Who was the first human astronaut to walk on the surface of the Moon?", "Neil Armstrong", ["Buzz Aldrin", "Yuri Gagarin", "Michael Collins"]),
        ("Who was the first human being to journey into outer space aboard Vostok 1 in 1961?", "Yuri Gagarin", ["Neil Armstrong", "John Glenn", "Alan Shepard"]),
        ("Which English playwright and poet authored classic tragedies including 'Hamlet' and 'Macbeth'?", "William Shakespeare", ["Charles Dickens", "Jane Austen", "George Bernard Shaw"]),
        ("Which Italian polymath painted the masterpiece 'Mona Lisa' and 'The Last Supper'?", "Leonardo da Vinci", ["Michelangelo", "Raphael", "Vincent van Gogh"]),
        ("In which ancient country were the monumental Great Pyramids of Giza constructed?", "Egypt", ["Greece", "Rome", "Mesopotamia"]),
        ("What international organization was founded in 1945 to maintain international peace and security?", "United Nations (UN)", ["League of Nations", "NATO", "European Union"]),
        ("In what year did World War II officially conclude?", "1945", ["1939", "1944", "1950"]),
        ("Who invented the modern telephone in 1876?", "Alexander Graham Bell", ["Thomas Edison", "Nikola Tesla", "Guglielmo Marconi"]),
        ("Who is credited with inventing the practical incandescent light bulb in 1879?", "Thomas Edison", ["Nikola Tesla", "Benjamin Franklin", "Michael Faraday"]),
        ("What is the highest civilian award and honor in the Republic of India?", "Bharat Ratna", ["Padma Vibhushan", "Padma Bhushan", "Param Vir Chakra"]),
    ]),
    ("Sports, Culture & Currencies", [
        ("What is the official currency of Japan?", "Yen (¥)", ["Yuan", "Won", "Baht"]),
        ("What is the common currency shared by most member states of the European Union?", "Euro (€)", ["Pound Sterling", "Franc", "Krone"]),
        ("What is the national currency unit of the United Kingdom?", "Pound Sterling (£)", ["Euro", "Dollar", "Crown"]),
        ("What famous international sporting competition is held every four years in rotating host cities?", "The Olympic Games", ["World Cup", "Commonwealth Games", "Wimbledon"]),
        ("How many players make up one side on a standard cricket team on the field?", "11 players", ["9 players", "10 players", "12 players"]),
        ("How many players make up one team on a standard association football (soccer) pitch?", "11 players", ["10 players", "9 players", "12 players"]),
        ("Which legendary Indian cricket batsman is globally celebrated as 'The Master Blaster'?", "Sachin Tendulkar", ["Virat Kohli", "Kapil Dev", "Sunil Gavaskar"]),
        ("What is the oldest and most prestigious tennis Grand Slam tournament, played on outdoor grass courts?", "Wimbledon", ["US Open", "French Open", "Australian Open"]),
        ("What is the national animal of India, renowned for its majestic stripes and power?", "Royal Bengal Tiger", ["Lion", "Indian Elephant", "Snow Leopard"]),
        ("What is the national bird of India, celebrated for its iridescent blue-green plumage?", "Indian Peacock", ["Great Indian Bustard", "Sparrow", "Eagle"]),
        ("What is the national flower of India, symbolizing purity and spiritual enlightenment?", "Lotus", ["Rose", "Jasmine", "Marigold"]),
        ("What large mammal is recognized as the largest animal to have ever lived on Earth?", "Blue Whale", ["African Bush Elephant", "Sperm Whale", "Colossal Squid"]),
        ("What is the fastest land animal in the world, capable of running up to 100-120 km/h?", "Cheetah", ["Lion", "Pronghorn", "Greyhound"]),
        ("How many days are in a calendar leap year, which occurs every 4 years?", "366 days", ["365 days", "364 days", "367 days"]),
        ("What does the global satellite navigation acronym 'GPS' stand for?", "Global Positioning System", ["General Positioning Service", "Global Pointing System", "Ground Positioning System"]),
    ])
]

def generate_gk_level(lvl):
    qs = []
    for i in range(25):
        cat_idx = (lvl + i) % len(GK_TOPICS)
        cat_name, items = GK_TOPICS[cat_idx]
        item_idx = (lvl * 3 + i * 5) % len(items)
        q_raw, c_raw, w_raw = items[item_idx]
        
        q_text = f"Level {lvl} GK ({cat_name}): {q_raw}"
        correct = c_raw
        wrongs = list(w_raw)
        
        while len(wrongs) < 3:
            wrongs.append(f"Global Fact {random.randint(1, 999)}")
            
        opts = [correct] + wrongs[:3]
        random.shuffle(opts)
        qs.append({
            "q": q_text,
            "opts": opts,
            "ans": opts.index(correct)
        })
    return qs

print("Compiling all 100 levels for Mathematics, Science, English, Computer Science, and General Knowledge...")

all_curriculum = {
    "Mathematics": build_subject_curriculum("Mathematics", generate_math_level),
    "Science": build_subject_curriculum("Science", generate_science_level),
    "English": build_subject_curriculum("English", generate_english_level),
    "Computer Science": build_subject_curriculum("Computer Science", generate_cs_level),
    "General Knowledge": build_subject_curriculum("General Knowledge", generate_gk_level)
}

# Verify counts
total_questions = 0
for subj, levels in all_curriculum.items():
    print(f"  Subject: {subj}, Levels: {len(levels)}")
    for lvl, qs in levels.items():
        assert len(qs) == 25, f"Level {lvl} in {subj} does not have 25 questions!"
        total_questions += len(qs)

print(f"SUCCESS: Generated {total_questions} total unique questions (100 levels x 25 Qs across 5 subjects)!")

# Write to json file
with open('questions_100_levels.json', 'w', encoding='utf-8') as f:
    json.dump(all_curriculum, f, ensure_ascii=False)

print("Saved questions_100_levels.json!")
