import os
import json
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv

import google.generativeai as genai
# import googleapiclient.discovery # For Google APIs

load_dotenv()

app = Flask(__name__)

# Configure Gemini
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")
if GEMINI_API_KEY and GEMINI_API_KEY != "your_gemini_api_key_here":
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-pro')
else:
    model = None

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.json
    message = data.get('message', '')
    
    if not model:
        return jsonify({"reply": f"[Mock Mode] You asked: {message}. Please add Gemini API key to interact."})
    
    try:
        response = model.generate_content(f"You are StudyBuddy AI, a tutor for students. Answer simply and encouragingly: {message}")
        return jsonify({"reply": response.text})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/quiz', methods=['POST'])
def generate_quiz():
    data = request.json
    topic = data.get('topic', '')
    
    if not model:
        mock_quiz = [
            {"question": f"What is {topic}?", "options": ["A", "B", "C", "D"], "answer": 0},
            {"question": f"When did {topic} happen?", "options": ["X", "Y", "Z", "W"], "answer": 1},
            {"question": f"Who discovered {topic}?", "options": ["Alice", "Bob", "Charlie", "David"], "answer": 2},
            {"question": f"Why is {topic} important?", "options": ["Reason 1", "Reason 2", "Reason 3", "Reason 4"], "answer": 3},
            {"question": f"How does {topic} work?", "options": ["Method A", "Method B", "Method C", "Method D"], "answer": 0}
        ]
        return jsonify({"quiz": mock_quiz})
        
    try:
        prompt = f"Create a 5-question multiple choice quiz about {topic} suitable for a student. Format as a strict JSON array of objects, where each object has 'question' (string), 'options' (array of 4 strings), and 'answer' (integer 0-3 indicating the correct option index). Do not wrap in markdown tags like ```json. Make it pure JSON."
        response = model.generate_content(prompt)
        text = response.text.strip(' \n`')
        if text.startswith('json'):
            text = text[4:].strip()
        quiz_data = json.loads(text)
        return jsonify({"quiz": quiz_data})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/schedule', methods=['POST'])
def create_schedule():
    data = request.json
    date = data.get('date', '')
    topics = data.get('topics', '')
    # Mocking Calendar Stub
    return jsonify({"status": "success", "message": f"Study sessions for {topics} before {date} added to Calendar (Mocked)."})

@app.route('/api/resources', methods=['POST'])
def find_resources():
    data = request.json
    topic = data.get('topic', '')
    # Mocking Search Stub
    mock_resources = [
        {"title": f"Video: Introduction to {topic}", "link": "#", "type": "video"},
        {"title": f"Article: Understanding {topic}", "link": "#", "type": "article"},
        {"title": f"Interactive Guide on {topic}", "link": "#", "type": "link"}
    ]
    return jsonify({"resources": mock_resources})

@app.route('/api/progress', methods=['POST'])
def update_progress():
    data = request.json
    score = data.get('score')
    topic = data.get('topic')
    # Mocking Sheets Stub
    return jsonify({"status": "success", "message": f"Progress (Score {score}/5 on {topic}) saved to Sheet (Mocked)."})

if __name__ == '__main__':
    app.run(port=5000)
