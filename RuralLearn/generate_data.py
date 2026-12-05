import json
import os

with open('questions_data.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

js_content = f"""/**
 * RuralLearn - Complete Question Bank & Subject Metadata
 * 175 Questions across 5 core subjects (35 per subject)
 */

const SUBJECT_CONFIG = {json.dumps(data['subjects'], indent=2, ensure_ascii=False)};

const QUESTION_BANK = {json.dumps(data['questions'], indent=2, ensure_ascii=False)};

// Subject topic tags and hints for study mode
const SUBJECT_TOPICS = {{
  "Mathematics": ["Arithmetic", "Algebra", "Geometry", "Fractions and Ratios", "Word Problems"],
  "Science": ["Physics", "Chemistry", "Biology", "Astronomy and Earth Science", "Human Body"],
  "English": ["Grammar", "Vocabulary", "Figures of Speech", "Spelling", "Comprehension"],
  "Computer Science": ["Hardware and Architecture", "Software and OS", "Networking and Web", "Programming and Logic", "Data and Security"],
  "General Knowledge": ["Geography", "History and Culture", "Science and Discovery", "Sports", "World Leaders"]
}};

/**
 * Returns a randomized quiz array of questions for a subject
 * @param {{string}} subject 
 * @param {{number}} count 
 * @returns {{Array}} Array of question objects
 */
function getQuizQuestions(subject, count = 25) {{
  const pool = QUESTION_BANK[subject] || [];
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, pool.length));
}}

function getAllSubjects() {{
  return Object.keys(QUESTION_BANK);
}}

function getSubjectMeta(subject) {{
  return SUBJECT_CONFIG[subject] || {{
    name: subject,
    emoji: '📚',
    desc: 'Interactive Learning',
    colors: ['#6C5CE7', '#4834D4'],
    count: (QUESTION_BANK[subject] || []).length
  }};
}}

// Global export
window.RuralQuestions = {{
  SUBJECT_CONFIG,
  QUESTION_BANK,
  SUBJECT_TOPICS,
  getQuizQuestions,
  getAllSubjects,
  getSubjectMeta
}};
"""

os.makedirs('js/data', exist_ok=True)
with open('js/data/questions.js', 'w', encoding='utf-8') as f:
    f.write(js_content)

print('Successfully generated js/data/questions.js')
