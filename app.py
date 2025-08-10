from flask import Flask, render_template, request, jsonify, session
from flask_cors import CORS
import os
import json
import requests
import uuid
from datetime import datetime, timedelta
import logging
from pathlib import Path
import hashlib
import secrets

# Initialize Flask app
app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', secrets.token_hex(32))

# Enable CORS
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Data storage paths
DATA_DIR = Path('./data')
DATA_DIR.mkdir(exist_ok=True)

# Ensure all necessary data files exist
data_files = [
    'user_settings.json',
    'user_activity.json', 
    'gamification_data.json',
    'notifications.json',
    'feedback.json',
    'forums.json',
    'threads.json'
]

for file_name in data_files:
    file_path = DATA_DIR / file_name
    if not file_path.exists():
        with open(file_path, 'w') as f:
            json.dump({}, f)

# Unified AI Handler - Core function for all AI operations
def call_openrouter_model(prompt: str, model_identifier: str) -> dict:
    """
    Unified AI handler function that powers all AI features.
    
    Args:
        prompt (str): The detailed prompt for the AI model
        model_identifier (str): Model ID (e.g., "meta-llama/llama-3.1-8b-instruct:free")
    
    Returns:
        dict: Response from the AI model or error message
    """
    api_key = os.environ.get('OPENROUTER_API_KEY')
    
    if not api_key:
        return {
            'success': False,
            'error': 'OpenRouter API key not configured. Please add your API key to the environment variables.',
            'message': 'API key required for AI features'
        }
    
    try:
        url = "https://openrouter.ai/api/v1/chat/completions"
        
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
        
        data = {
            "model": model_identifier,
            "messages": [
                {
                    "role": "user", 
                    "content": prompt
                }
            ]
        }
        
        response = requests.post(url, headers=headers, json=data, timeout=30)
        
        if response.status_code == 200:
            result = response.json()
            return {
                'success': True,
                'response': result['choices'][0]['message']['content'],
                'model_used': model_identifier
            }
        else:
            error_msg = f"API Error {response.status_code}: {response.text}"
            logger.error(error_msg)
            return {
                'success': False,
                'error': error_msg,
                'message': 'AI service temporarily unavailable. Please try again later.'
            }
            
    except requests.exceptions.Timeout:
        return {
            'success': False,
            'error': 'Request timeout',
            'message': 'AI service is taking too long to respond. Please try again.'
        }
    except Exception as e:
        logger.error(f"AI Handler Error: {str(e)}")
        return {
            'success': False,
            'error': str(e),
            'message': 'Unexpected error occurred. Please try again.'
        }

# Helper function to load JSON data
def load_json_data(filename):
    try:
        with open(DATA_DIR / filename, 'r') as f:
            return json.load(f)
    except:
        return {}

# Helper function to save JSON data  
def save_json_data(filename, data):
    try:
        with open(DATA_DIR / filename, 'w') as f:
            json.dump(data, f, indent=2)
        return True
    except Exception as e:
        logger.error(f"Error saving {filename}: {str(e)}")
        return False

# Main route - serves the frontend
@app.route('/')
def index():
    return render_template('index.html')

# Text-to-Speech API
@app.route('/api/tts', methods=['POST'])
def text_to_speech():
    data = request.get_json()
    text = data.get('text', '')
    
    if not text:
        return jsonify({'error': 'Text is required'}), 400
    
    # Use TTS model via OpenRouter
    prompt = f"Convert this text to speech-optimized format: {text}"
    result = call_openrouter_model(prompt, "elevenlabs/eleven-multilingual-v2")
    
    return jsonify(result)

# AI Code Generation
@app.route('/api/code', methods=['POST'])
def ai_code_generation():
    data = request.get_json()
    query = data.get('query', '')
    language = data.get('language', 'python')
    
    if not query:
        return jsonify({'error': 'Query is required'}), 400
    
    prompt = f"""
    You are an expert programmer. Generate high-quality {language} code for the following request:
    
    Request: {query}
    
    Please provide:
    1. Clean, well-commented code
    2. Explanation of the code functionality
    3. Usage examples if applicable
    
    Format your response as:
    ```{language}
    [code here]
    ```
    
    Explanation: [explanation here]
    """
    
    result = call_openrouter_model(prompt, "meta-llama/llama-3.1-8b-instruct:free")
    
    # Log user activity
    log_user_activity('code_generation', {'query': query, 'language': language})
    
    return jsonify(result)

# Content Creation
@app.route('/api/content', methods=['POST'])
def content_creation():
    data = request.get_json()
    content_type = data.get('type', 'article')
    topic = data.get('topic', '')
    tone = data.get('tone', 'professional')
    
    if not topic:
        return jsonify({'error': 'Topic is required'}), 400
    
    prompt = f"""
    Create high-quality {content_type} content about: {topic}
    
    Requirements:
    - Tone: {tone}
    - Length: Comprehensive and detailed
    - Include relevant examples and insights
    - Make it engaging and informative
    
    Please structure the content with proper headings and formatting.
    """
    
    result = call_openrouter_model(prompt, "openai/gpt-4o-mini")
    
    # Log user activity
    log_user_activity('content_creation', {'type': content_type, 'topic': topic})
    
    return jsonify(result)

# Data Analysis
@app.route('/api/analyze', methods=['POST'])
def data_analysis():
    data = request.get_json()
    data_input = data.get('data', '')
    analysis_type = data.get('type', 'general')
    
    if not data_input:
        return jsonify({'error': 'Data is required'}), 400
    
    prompt = f"""
    Perform {analysis_type} data analysis on the following data:
    
    Data: {data_input}
    
    Please provide:
    1. Data summary and key statistics
    2. Pattern identification
    3. Insights and conclusions
    4. Recommendations based on findings
    5. Potential areas for further investigation
    
    Format your response clearly with sections for each analysis component.
    """
    
    result = call_openrouter_model(prompt, "anthropic/claude-3-haiku")
    
    # Log user activity
    log_user_activity('data_analysis', {'type': analysis_type})
    
    return jsonify(result)

# Language Translation
@app.route('/api/translate', methods=['POST'])
def language_translation():
    data = request.get_json()
    text = data.get('text', '')
    source_lang = data.get('source_lang', 'auto')
    target_lang = data.get('target_lang', 'english')
    
    if not text:
        return jsonify({'error': 'Text is required'}), 400
    
    prompt = f"""
    Translate the following text from {source_lang} to {target_lang}:
    
    Original text: {text}
    
    Please provide:
    1. The accurate translation
    2. Any cultural context or nuances if relevant
    3. Alternative translations if applicable
    """
    
    result = call_openrouter_model(prompt, "google/gemma-2-9b-it:free")
    
    return jsonify(result)

# Advanced Search Functionality
@app.route('/api/smart-search', methods=['POST'])
def smart_search():
    data = request.get_json()
    query = data.get('query', '')
    
    if not query:
        return jsonify({'error': 'Query is required'}), 400
    
    # First, perform a web search (placeholder - would integrate with Serper or similar)
    search_context = f"Search results for: {query} [This would contain actual search results in a real implementation]"
    
    prompt = f"""
    Act as an intelligent search engine. Based on the user's query: "{query}"
    
    Search context: {search_context}
    
    Please provide:
    1. Direct answer to the query
    2. Related topic suggestions
    3. Key insights and useful information
    4. Additional questions the user might want to ask
    
    Format your response to be helpful and comprehensive.
    """
    
    result = call_openrouter_model(prompt, "meta-llama/llama-3.1-8b-instruct:free")
    
    return jsonify(result)

# Content Personalization
@app.route('/api/recommendations', methods=['GET'])
def content_personalization():
    user_id = session.get('user_id', 'anonymous')
    
    # Load user activity
    activity_data = load_json_data('user_activity.json')
    user_activity = activity_data.get(user_id, {})
    
    prompt = f"""
    Based on user activity data: {json.dumps(user_activity)}
    
    Generate personalized content recommendations including:
    1. Suggested topics to explore
    2. Recommended features to try
    3. Learning paths based on interests
    4. Tips for better app usage
    
    Make recommendations specific and actionable.
    """
    
    result = call_openrouter_model(prompt, "anthropic/claude-3-haiku")
    
    return jsonify(result)

# User Settings Management
@app.route('/api/user-settings', methods=['GET', 'POST'])
def user_settings():
    user_id = session.get('user_id')
    if not user_id:
        user_id = str(uuid.uuid4())
        session['user_id'] = user_id
    
    settings_data = load_json_data('user_settings.json')
    
    if request.method == 'GET':
        user_settings = settings_data.get(user_id, {
            'theme': 'dark',
            'character_appearance': 'default',
            'voice_type': 'default',
            'speech_speed': 1.0,
            'notifications': True,
            'privacy_mode': False,
            'dashboard_layout': []
        })
        return jsonify(user_settings)
    
    elif request.method == 'POST':
        new_settings = request.get_json()
        settings_data[user_id] = new_settings
        
        if save_json_data('user_settings.json', settings_data):
            return jsonify({'success': True, 'message': 'Settings saved successfully'})
        else:
            return jsonify({'success': False, 'error': 'Failed to save settings'}), 500

# Gamification System
@app.route('/api/gamification', methods=['GET'])
def gamification():
    user_id = session.get('user_id', 'anonymous')
    
    gamification_data = load_json_data('gamification_data.json')
    user_data = gamification_data.get(user_id, {
        'points': 0,
        'level': 1,
        'badges': [],
        'achievements': [],
        'streak': 0
    })
    
    return jsonify(user_data)

@app.route('/api/award-points', methods=['POST'])
def award_points():
    user_id = session.get('user_id', 'anonymous')
    data = request.get_json()
    points = data.get('points', 0)
    action = data.get('action', '')
    
    gamification_data = load_json_data('gamification_data.json')
    
    if user_id not in gamification_data:
        gamification_data[user_id] = {
            'points': 0,
            'level': 1, 
            'badges': [],
            'achievements': [],
            'streak': 0
        }
    
    gamification_data[user_id]['points'] += points
    
    # Level up logic
    if gamification_data[user_id]['points'] >= gamification_data[user_id]['level'] * 100:
        gamification_data[user_id]['level'] += 1
        gamification_data[user_id]['badges'].append(f"Level {gamification_data[user_id]['level']}")
    
    save_json_data('gamification_data.json', gamification_data)
    
    return jsonify(gamification_data[user_id])

# Notifications System
@app.route('/api/notifications', methods=['GET'])
def get_notifications():
    user_id = session.get('user_id', 'anonymous')
    notifications_data = load_json_data('notifications.json')
    
    user_notifications = notifications_data.get(user_id, [])
    
    return jsonify(user_notifications)

@app.route('/api/notifications', methods=['POST'])
def create_notification():
    user_id = session.get('user_id', 'anonymous')
    data = request.get_json()
    
    notification = {
        'id': str(uuid.uuid4()),
        'message': data.get('message', ''),
        'type': data.get('type', 'info'),
        'timestamp': datetime.now().isoformat(),
        'read': False
    }
    
    notifications_data = load_json_data('notifications.json')
    
    if user_id not in notifications_data:
        notifications_data[user_id] = []
    
    notifications_data[user_id].append(notification)
    save_json_data('notifications.json', notifications_data)
    
    return jsonify(notification)

# Feedback System
@app.route('/api/submit-feedback', methods=['POST'])
def submit_feedback():
    data = request.get_json()
    user_id = session.get('user_id', 'anonymous')
    
    feedback = {
        'id': str(uuid.uuid4()),
        'user_id': user_id,
        'rating': data.get('rating', 0),
        'comment': data.get('comment', ''),
        'feature': data.get('feature', ''),
        'timestamp': datetime.now().isoformat()
    }
    
    feedback_data = load_json_data('feedback.json')
    
    if 'feedback' not in feedback_data:
        feedback_data['feedback'] = []
    
    feedback_data['feedback'].append(feedback)
    save_json_data('feedback.json', feedback_data)
    
    return jsonify({'success': True, 'message': 'Feedback submitted successfully'})

# Community Features - Forums
@app.route('/api/get-threads', methods=['GET'])
def get_threads():
    threads_data = load_json_data('threads.json')
    return jsonify(threads_data.get('threads', []))

@app.route('/api/create-post', methods=['POST'])
def create_post():
    data = request.get_json()
    user_id = session.get('user_id', 'anonymous')
    
    post = {
        'id': str(uuid.uuid4()),
        'user_id': user_id,
        'title': data.get('title', ''),
        'content': data.get('content', ''),
        'timestamp': datetime.now().isoformat(),
        'replies': []
    }
    
    threads_data = load_json_data('threads.json')
    
    if 'threads' not in threads_data:
        threads_data['threads'] = []
    
    threads_data['threads'].append(post)
    save_json_data('threads.json', threads_data)
    
    return jsonify(post)

# Helper function to log user activity
def log_user_activity(action, details=None):
    user_id = session.get('user_id', 'anonymous')
    
    activity_data = load_json_data('user_activity.json')
    
    if user_id not in activity_data:
        activity_data[user_id] = []
    
    activity = {
        'action': action,
        'details': details or {},
        'timestamp': datetime.now().isoformat()
    }
    
    activity_data[user_id].append(activity)
    
    # Keep only last 100 activities per user
    if len(activity_data[user_id]) > 100:
        activity_data[user_id] = activity_data[user_id][-100:]
    
    save_json_data('user_activity.json', activity_data)

# Health check endpoint
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'features_available': [
            'text_to_speech', 'code_generation', 'content_creation', 
            'data_analysis', 'translation', 'smart_search', 'recommendations',
            'user_management', 'gamification', 'notifications', 'feedback', 'community'
        ]
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)