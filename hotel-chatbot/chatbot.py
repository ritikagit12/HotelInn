from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import aiml
import os

app = Flask(__name__)
CORS(app)  # <-- ENABLE CORS


# Load AIML kernel
kernel = aiml.Kernel()

# Only load AIML once
if os.path.isfile("startup.xml"):
    kernel.learn("startup.xml")
    kernel.respond("LOAD AIML B")

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/get-response', methods=['POST'])
def get_response():
    data = request.json
    user_message = data.get('message', '').upper().strip()
    bot_reply = kernel.respond(user_message)
      # Add options only if the user selected ENGLISH
    if user_message == "ROOM TYPES":
        options = ["FACILITIES", "CHECK IN CHECK OUT", "BOOKING HELP"]
    elif user_message == "FACILITIES":
        options = ["ROOM TYPES", "CHECK IN CHECK OUT", "BOOKING HELP"]
    elif user_message == "CHECK IN CHECK OUT":
        options = ["ROOM TYPES", "BOOKING HELP", "FACILITIES"]  
    elif user_message == "BOOKING HELP":
        options = ["ROOM TYPES", "CHECK IN CHECK OUT", "FACILITIES"]
    else :
        options = []

    return jsonify({'reply': bot_reply, 'options': options})

if __name__ == '__main__':
    app.run(debug=True)
