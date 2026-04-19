# StudyBuddy AI

## Project Description
A conversational AI-powered study assistant that helps students learn better through personalized tutoring, quiz generation, study scheduling, and resource finding.

## Vertical
Education / Learning

## Approach and Logic
StudyBuddy AI provides a seamless learning experience by integrating a lightweight Python (Flask) backend with an intuitive HTML/CSS/JS frontend. It leverages Google Gemini AI for smart tutoring and automatic quiz generation. It uses Google Calendar API to allow students to set study schedules, Google Custom Search API to find study resources like YouTube videos and articles, and Google Sheets API for progress tracking. 

## Google Services Used
- **Google Gemini API**: Powers the AI Tutor Chat for subject queries and Quiz Generator.
- **Google Calendar API**: Schedules study sessions created by the user using the Study Schedule Maker.
- **Google Custom Search API**: Finds educational resources (videos, articles) dynamically based on the student's current topic.
- **Google Sheets API**: Tracks generated quiz scores and studied topics as a makeshift database.

## Setup Instructions
1. Clone the repository and navigate to `studybuddy-ai/`.
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Copy `.env.example` to `.env` and fill in your API credentials.
4. Run the development server:
   ```bash
   python app.py
   ```
5. Open your browser and go to `http://127.0.0.1:5000/`.

## Assumptions Made
- The user uses a modern web browser.
