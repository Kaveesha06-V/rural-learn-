# utils/theme.py – Color palette and constants for RuralLearn

COLORS = {
    # Backgrounds
    "bg_dark":       "#0F1B2B",
    "bg_medium":     "#1A2E44",
    "bg_light":      "#243447",
    "bg_card":       "#1E3A5F",
    "bg_card_hover": "#2A4A6F",

    # Brand
    "green":         "#2ECC71",
    "green_dark":    "#27AE60",
    "blue":          "#3498DB",
    "purple":        "#9B59B6",
    "orange":        "#E67E22",
    "red":           "#E74C3C",
    "yellow":        "#F1C40F",
    "gold":          "#FFD700",
    "streak":        "#FF6B35",

    # Text
    "text_primary":  "#F8F9FA",
    "text_secondary":"#B2C5D4",
    "text_muted":    "#7F8C8D",

    # Results
    "correct":       "#2ECC71",
    "wrong":         "#E74C3C",
    "neutral":       "#95A5A6",

    # Subject colors
    "math":          "#6C5CE7",
    "math_dark":     "#4834D4",
    "science":       "#00B894",
    "science_dark":  "#00897B",
    "english":       "#E17055",
    "english_dark":  "#C0392B",
    "cs":            "#0984E3",
    "cs_dark":       "#0652DD",
    "gk":            "#FDCB6E",
    "gk_dark":       "#E5A000",
}

SUBJECT_COLORS = {
    "Mathematics":      ("#6C5CE7", "#4834D4"),
    "Science":          ("#00B894", "#00897B"),
    "English":          ("#E17055", "#C0392B"),
    "Computer Science": ("#0984E3", "#0652DD"),
    "General Knowledge":("#FDCB6E", "#E5A000"),
}

SUBJECT_EMOJIS = {
    "Mathematics":      "🔢",
    "Science":          "🔬",
    "English":          "📚",
    "Computer Science": "💻",
    "General Knowledge":"🌍",
}

SUBJECT_DESCS = {
    "Mathematics":      "Numbers, algebra, geometry & more",
    "Science":          "Biology, physics & chemistry",
    "English":          "Grammar, vocabulary & comprehension",
    "Computer Science": "Hardware, software & programming",
    "General Knowledge":"World facts, history & geography",
}

FONTS = {
    "title":    ("Segoe UI", 28, "bold"),
    "heading":  ("Segoe UI", 20, "bold"),
    "subhead":  ("Segoe UI", 16, "bold"),
    "body":     ("Segoe UI", 13),
    "body_bold":("Segoe UI", 13, "bold"),
    "small":    ("Segoe UI", 11),
    "tiny":     ("Segoe UI", 9),
    "emoji":    ("Segoe UI Emoji", 24),
    "score":    ("Segoe UI", 42, "bold"),
}

APP_NAME    = "RuralLearn"
APP_VERSION = "1.0"
WINDOW_W    = 900
WINDOW_H    = 700
QUIZ_COUNT  = 25
