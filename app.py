from flask import Flask, render_template, request, jsonify, session
import os
import requests
from openai import OpenAI
from pymongo import MongoClient
from bson import ObjectId
import jwt
import datetime
from flask_cors import CORS
from googletrans import Translator

app = Flask(__name__, template_folder="templates")
CORS(app, supports_credentials=True, resources={r"/*": {"origins": "*", "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"]}})  # Enable CORS for all routes
app.secret_key = os.urandom(24)

import os

# === Put your API keys here ===
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
WEATHERAPI_API_KEY = os.getenv("WEATHERAPI_API_KEY")
OPENCAGE_API_KEY = os.getenv("OPENCAGE_API_KEY")
OPENCAGE_API_URL = "https://api.opencagedata.com/geocode/v1/json?q={}&key={}"
OPENTRIPMAP_API_KEY = os.getenv("OPENTRIPMAP_API_KEY")
PIXABAY_API_KEY = os.getenv("PIXABAY_API_KEY")

client = OpenAI(api_key=OPENAI_API_KEY)

# Translator
translator = Translator()

# MongoDB Connection
mongo_client = MongoClient(
    "mongodb+srv://nomanaslam390_db_user:Hfho1LPR692ZcOu8@cluster0.7gkzehc.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
)
db = mongo_client["WanderSync"]


def generate_itinerary_with_gpt4(prompt):
    try:
        response = client.chat.completions.create(
            model="gpt-4", 
            messages=[
                {"role": "system", "content": "You are a helpful travel itinerary planner."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=5000,
            temperature=0.7
        )
        content = response.choices[0].message.content
        if content:
            return content.strip(), None
        else:
            return None, "No content generated"
    except Exception as e:
        return None, f"OpenAI error: {e}"

def fetch_opentripmap_places(lat, lng, kinds='tourist_facilities', radius=5000):
    try:
        url = f"https://api.opentripmap.com/0.1/en/places/radius?radius={radius}&lon={lng}&lat={lat}&kinds={kinds}&apikey={OPENTRIPMAP_API_KEY}"
        response = requests.get(url, timeout=10)
        data = response.json()
        if 'features' in data:
            # Return list of dicts with name, coordinates, and image if available
            places = []
            for feature in data['features'][:5]:
                prop = feature['properties']
                place = {
                    'name': prop.get('name'),
                    'lat': feature['geometry']['coordinates'][1],
                    'lon': feature['geometry']['coordinates'][0]
                }
                # Check if image is available
                if 'image' in prop and prop['image']:
                    place['image'] = prop['image']
                places.append(place)
        else:
            places = []
        return places
    except Exception as e:
        return []

def fetch_unsplash_images(query, per_page=2):
    try:
        images = []
        for i in range(per_page):
            url = f"https://source.unsplash.com/random/300x200/?{requests.utils.quote(query)}"
            images.append(url)
        return images
    except Exception as e:
        return []

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/generate_itinerary", methods=["POST"])
def generate_itinerary():
    data = request.get_json()
    if not all(key in data for key in ['country', 'budget', 'people', 'days', 'interests']):
        return jsonify({"error": "Missing required fields"}), 400

    # Require login - check session
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({"error": "Login required to generate itinerary"}), 401

    # Find user
    users_collection = db["users"]
    user = users_collection.find_one({"_id": ObjectId(user_id)})
    if not user:
        return jsonify({"error": "User not found"}), 404

    country = data['country']
    budget = data['budget']
    people = data['people']
    days = data['days']
    interests = data['interests']

    # Translate to English
    try:
        translated_country = translator.translate(country)
        translated_interests = [translator.translate(i) for i in interests]
    except Exception as e:
        translated_country = country
        translated_interests = interests

    # Weather
    try:
        weather_url = f"http://api.weatherapi.com/v1/current.json?q={translated_country}&key={WEATHERAPI_API_KEY}"
        weather_data = requests.get(weather_url, timeout=10).json()
        if "current" in weather_data:
            weather_description = weather_data['current']['condition']['text']
            temperature = weather_data['current']['temp_c']
            weather_info = f"{weather_description}, {temperature}°C"
        else:
            weather_info = "Weather data not available"
    except Exception as e:
        weather_info = f"Error fetching weather: {e}"

    # Geocoding
    try:
        geo_url = OPENCAGE_API_URL.format(translated_country, OPENCAGE_API_KEY)
        geo_data = requests.get(geo_url, timeout=10).json()
        if geo_data.get("results"):
            top_place = geo_data["results"][0]["formatted"]
            lat = geo_data["results"][0]["geometry"]["lat"]
            lng = geo_data["results"][0]["geometry"]["lng"]
        else:
            top_place = "Location not found"
            lat = lng = None
    except Exception as e:
        top_place = f"Error: {e}"
        lat = lng = None

    # Fetch OpenTripMap Places data and filter to only those with images
    all_attractions = fetch_opentripmap_places(lat, lng, 'tourist_attractions')
    all_hotels = fetch_opentripmap_places(lat, lng, 'hotels')

    attractions = []
    hotels = []
    attractions_images = {}
    hotels_images = {}

    if lat and lng:
        # Filter attractions with images
        for place in all_attractions:
            if place['name']:
                if 'image' in place and place['image']:
                    attractions.append(place)
                    attractions_images[place['name']] = [place['image']]
                else:
                    images = fetch_unsplash_images(place['name'])
                    if images:
                        attractions.append(place)
                        attractions_images[place['name']] = images

        # Filter hotels with images
        for place in all_hotels:
            if place['name']:
                if 'image' in place and place['image']:
                    hotels.append(place)
                    hotels_images[place['name']] = [place['image']]
                else:
                    images = fetch_unsplash_images(place['name'])
                    if images:
                        hotels.append(place)
                        hotels_images[place['name']] = images

    # Build prompt for GPT-4
    attractions_list = ', '.join([p['name'] for p in attractions]) if attractions else f'Use popular attractions in {country}'
    hotels_list = ', '.join([p['name'] for p in hotels]) if hotels else f'Use popular hotels in {country}'
    interests_str = ', '.join(translated_interests)
    prompt = f"""
Create a detailed, friendly and realistic {days}-day travel itinerary for {country}.
Total Budget: ${budget} for {people} people. Ensure all costs (activities, hotels, transport, meals) fit within this budget.
Weather right now: {weather_info}.
Main location info: {top_place} (lat: {lat}, lng: {lng}).
Available attractions: {attractions_list}.
Available hotels: {hotels_list}.
User interests: {interests_str}.

Please produce:
- A short summary (1-2 lines).
- Daywise plan with:
  - Activities: Suggest from the available attractions list, focusing on user interests, include estimated cost per person.
  - Hotels: Use exact names from the available hotels list, include estimated cost per night for {people} people. If the same hotel is suggested for multiple nights, use the same price.
  - Transport tips (include estimated cost).
  - Meals (include estimated cost).
  - Total daily cost and ensure it fits the overall budget.
- Be practical, concise, and only suggest places from the available attractions and hotels list.
"""

    ai_text, err = generate_itinerary_with_gpt4(prompt)
    if err:
        return jsonify({"error": f"Sorry, there was an error generating your plan: {err}"}), 500

    # Save itinerary
    trips_collection = db["trips"]
    trip_data = {
        "user_id": user_id,
        "user": {
            "id": str(user["_id"]),
            "name": user["name"],
            "email": user["email"]
        },
        "itinerary": ai_text,
        "country": country,
        "budget": budget,
        "people": people,
        "days": days,
        "interests": interests,
        "attractions_images": attractions_images,
        "hotels_images": hotels_images,
        "timestamp": datetime.datetime.utcnow()
    }
    trips_collection.insert_one(trip_data)

    session['user_id'] = user_id
    return jsonify({"redirect": "/plan"}), 200

@app.route("/plan")
def plan():
    user_id = session.get('user_id')
    if not user_id:
        return "Please login and generate an itinerary first", 403

    trips_collection = db["trips"]
    trip_cursor = trips_collection.find({"user_id": user_id}).sort("timestamp", -1).limit(1)
    trip_list = list(trip_cursor)
    if not trip_list:
        return "No itinerary found", 404

    trip = trip_list[0]
    itinerary = trip.get("itinerary", "")
    attractions_images = trip.get("attractions_images", {})
    hotels_images = trip.get("hotels_images", {})
    return render_template("plan.html", itinerary=itinerary, attractions_images=attractions_images, hotels_images=hotels_images)

@app.route("/plan-trip", methods=["GET", "POST"])
def plan_trip():
    if request.method == "GET":
        return render_template("index.html")
    elif request.method == "POST":
        # Get token from Authorization header
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({"error": "Authorization token required"}), 401

        token = auth_header.split(' ')[1]

        try:
            # Decode JWT
            payload = jwt.decode(token, "secret_key", algorithms=["HS256"])
            user_id = payload["user_id"]
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401

        # Find user
        users_collection = db["users"]
        user = users_collection.find_one({"_id": ObjectId(user_id)})
        if not user:
            return jsonify({"error": "User not found"}), 404

        # Get message from request
        data = request.get_json()
        message = data.get("message")
        if not message:
            return jsonify({"error": "Message required"}), 400

        # Get or create trip document
        trips_collection = db["trips"]
        trip = trips_collection.find_one({"user_id": user_id})
        if not trip:
            trip = {"user_id": user_id, "name": user["name"], "history": []}
            trips_collection.insert_one(trip)

        # Append message to history
        history_entry = {
            "role": "user",
            "message": message,
            "timestamp": datetime.datetime.utcnow()
        }
        trips_collection.update_one(
            {"user_id": user_id},
            {"$push": {"history": history_entry}}
        )

        return jsonify({"message": "Message saved"}), 200

@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "GET":
        return render_template("register.html")
    data = request.get_json()
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({"error": "All fields are required"}), 400

    # Insert into users collection
    users_collection = db["users"]
    user_data = {"name": name, "email": email, "password": password}
    result = users_collection.insert_one(user_data)

    return jsonify({"message": "User registered successfully", "user_id": str(result.inserted_id)}), 201

@app.route("/login", methods=["GET", "POST"])
def login():
    print("Login route called")
    if request.method == "GET":
        print("GET request for login, rendering template")
        return render_template("login.html")
    print("POST request for login")
    data = request.get_json()
    print(f"Received data: {data}")
    email = data.get("email")
    password = data.get("password")
    print(f"Email: {email}, Password: {password}")

    if not email or not password:
        print("Missing email or password")
        return jsonify({"error": "Email and password are required"}), 400

    # Find user in DB
    users_collection = db["users"]
    print("Querying users collection")
    user = users_collection.find_one({"email": email})
    print(f"User found: {user}")

    if not user or user["password"] != password:
        print("Invalid email or password")
        return jsonify({"error": "Invalid email or password"}), 401

    # Console log user data
    print(f"User data: {user}")

    # Set session for user
    session['user_id'] = str(user["_id"])
    print(f"Session set for user_id: {str(user['_id'])}")

    # Generate JWT token
    token = jwt.encode({"user_id": str(user["_id"]), "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24)}, "secret_key", algorithm="HS256")

    # Include user data in response for browser console logging
    user_data = {
        "id": str(user["_id"]),
        "name": user.get("name"),
        "email": user.get("email")
    }
    print(f"User data for response: {user_data}")

    return jsonify({"message": "Login successful", "user": user_data, "token": token}), 200

@app.route("/api/trips", methods=["GET"])
def get_trips():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    trips_collection = db["trips"]
    trips_cursor = trips_collection.find({"user_id": user_id}).sort("timestamp", -1)
    trips_list = []
    for trip in trips_cursor:
        trips_list.append({
            "id": str(trip.get("_id")),
            "country": trip.get("country"),
            "days": trip.get("days"),
            "budget": trip.get("budget"),
            # Add other fields as needed
        })

    return jsonify({"trips": trips_list}), 200

@app.route("/api/trip/<trip_id>", methods=["GET"])
def get_trip_details(trip_id):
    auth_header = request.headers.get('Authorization')
    user_id = None
    if auth_header and auth_header.startswith('Bearer '):
        token = auth_header.split(' ')[1]
        try:
            payload = jwt.decode(token, "secret_key", algorithms=["HS256"])
            user_id = payload.get("user_id")
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401
    else:
        user_id = session.get('user_id')

    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    trips_collection = db["trips"]
    try:
        from bson.errors import InvalidId
        try:
            obj_id = ObjectId(trip_id)
        except InvalidId:
            return jsonify({"error": "Invalid trip ID format"}), 400

        trip = trips_collection.find_one({"_id": obj_id, "user_id": user_id})
        if not trip:
            return jsonify({"error": "Trip not found"}), 404

        trip_data = {
            "id": str(trip["_id"]),
            "country": trip.get("country", ""),
            "budget": trip.get("budget", ""),
            "people": trip.get("people", ""),
            "days": trip.get("days", ""),
            "interests": trip.get("interests", []),
            "itinerary": trip.get("itinerary", ""),
            "attractions_images": trip.get("attractions_images", {}),
            "hotels_images": trip.get("hotels_images", {}),
            "timestamp": trip.get("timestamp", "")
        }
        return jsonify({"trip": trip_data}), 200
    except Exception as e:
        return jsonify({"error": "Invalid trip ID"}), 400

@app.route("/api/trip/<trip_id>/update", methods=["POST"])
def update_trip(trip_id):
    auth_header = request.headers.get('Authorization')
    user_id = None
    if auth_header and auth_header.startswith('Bearer '):
        token = auth_header.split(' ')[1]
        try:
            payload = jwt.decode(token, "secret_key", algorithms=["HS256"])
            user_id = payload.get("user_id")
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401
    else:
        user_id = session.get('user_id')

    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.get_json()
    if not all(key in data for key in ['country', 'budget', 'people', 'days', 'interests']):
        return jsonify({"error": "Missing required fields"}), 400

    trips_collection = db["trips"]
    try:
        from bson.errors import InvalidId
        try:
            obj_id = ObjectId(trip_id)
        except InvalidId:
            return jsonify({"error": "Invalid trip ID format"}), 400

        trip = trips_collection.find_one({"_id": obj_id, "user_id": user_id})
        if not trip:
            return jsonify({"error": "Trip not found"}), 404

        # Update parameters
        country = data['country']
        budget = data['budget']
        people = data['people']
        days = data['days']
        interests = data['interests']

        # Translate to English
        try:
            translated_country = translator.translate(country)
            translated_interests = [translator.translate(i) for i in interests]
        except Exception as e:
            translated_country = country
            translated_interests = interests

        # Regenerate itinerary using the same logic as generate_itinerary
        # Weather
        try:
            weather_url = f"http://api.weatherapi.com/v1/current.json?q={translated_country}&key={WEATHERAPI_API_KEY}"
            weather_data = requests.get(weather_url, timeout=10).json()
            if "current" in weather_data:
                weather_description = weather_data['current']['condition']['text']
                temperature = weather_data['current']['temp_c']
                weather_info = f"{weather_description}, {temperature}°C"
            else:
                weather_info = "Weather data not available"
        except Exception as e:
            weather_info = f"Error fetching weather: {e}"

        # Geocoding
        try:
            geo_url = OPENCAGE_API_URL.format(translated_country, OPENCAGE_API_KEY)
            geo_data = requests.get(geo_url, timeout=10).json()
            if geo_data.get("results"):
                top_place = geo_data["results"][0]["formatted"]
                lat = geo_data["results"][0]["geometry"]["lat"]
                lng = geo_data["results"][0]["geometry"]["lng"]
            else:
                top_place = "Location not found"
                lat = lng = None
        except Exception as e:
            top_place = f"Error: {e}"
            lat = lng = None

        # Fetch OpenTripMap Places data and filter to only those with images
        all_attractions = fetch_opentripmap_places(lat, lng, 'tourist_attractions')
        all_hotels = fetch_opentripmap_places(lat, lng, 'hotels')

        attractions = []
        hotels = []
        attractions_images = {}
        hotels_images = {}

        if lat and lng:
            # Filter attractions with images
            for place in all_attractions:
                if place['name']:
                    if 'image' in place and place['image']:
                        attractions.append(place)
                        attractions_images[place['name']] = [place['image']]
                    else:
                        images = fetch_unsplash_images(place['name'])
                        if images:
                            attractions.append(place)
                            attractions_images[place['name']] = images

            # Filter hotels with images
            for place in all_hotels:
                if place['name']:
                    if 'image' in place and place['image']:
                        hotels.append(place)
                        hotels_images[place['name']] = [place['image']]
                    else:
                        images = fetch_unsplash_images(place['name'])
                        if images:
                            hotels.append(place)
                            hotels_images[place['name']] = images

        # Build prompt for GPT-4
        attractions_list = ', '.join([p['name'] for p in attractions]) if attractions else f'Use popular attractions in {country}'
        hotels_list = ', '.join([p['name'] for p in hotels]) if hotels else f'Use popular hotels in {country}'
        interests_str = ', '.join(translated_interests)
        prompt = f"""
Create a detailed, friendly and realistic {days}-day travel itinerary for {country}.
Total Budget: ${budget} for {people} people. Ensure all costs (activities, hotels, transport, meals) fit within this budget.
Weather right now: {weather_info}.
Main location info: {top_place} (lat: {lat}, lng: {lng}).
Available attractions: {attractions_list}.
Available hotels: {hotels_list}.
User interests: {interests_str}.

Please produce:
- A short summary (1-2 lines).
- Daywise plan with:
  - Activities: Suggest from the available attractions list, focusing on user interests, include estimated cost per person.
  - Hotels: Use exact names from the available hotels list, include estimated cost per night for {people} people. If the same hotel is suggested for multiple nights, use the same price.
  - Transport tips (include estimated cost).
  - Meals (include estimated cost).
  - Total daily cost and ensure it fits the overall budget.
- Be practical, concise, and only suggest places from the available attractions and hotels list.
"""

        ai_text, err = generate_itinerary_with_gpt4(prompt)
        if err:
            return jsonify({"error": f"Sorry, there was an error generating your plan: {err}"}), 500

        # Update the trip document
        update_data = {
            "itinerary": ai_text,
            "country": country,
            "budget": budget,
            "people": people,
            "days": days,
            "interests": interests,
            "attractions_images": attractions_images,
            "hotels_images": hotels_images,
            "timestamp": datetime.datetime.utcnow()
        }
        trips_collection.update_one({"_id": obj_id}, {"$set": update_data})

        return jsonify({"message": "Trip updated successfully"}), 200
    except Exception as e:
        return jsonify({"error": f"An error occurred: {str(e)}"}), 500

@app.route("/api/trips/<trip_id>", methods=["DELETE"])
def delete_trip(trip_id):
    auth_header = request.headers.get('Authorization')
    user_id = None
    if auth_header and auth_header.startswith('Bearer '):
        token = auth_header.split(' ')[1]
        try:
            payload = jwt.decode(token, "secret_key", algorithms=["HS256"])
            user_id = payload.get("user_id")
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401
    else:
        user_id = session.get('user_id')

    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    trips_collection = db["trips"]
    try:
        from bson.errors import InvalidId
        try:
            obj_id = ObjectId(trip_id)
        except InvalidId:
            return jsonify({"error": "Invalid trip ID format"}), 400

        result = trips_collection.delete_one({"_id": obj_id, "user_id": user_id})
        if result.deleted_count == 0:
            return jsonify({"error": "Trip not found"}), 404

        return jsonify({"message": "Trip deleted successfully"}), 200
    except Exception as e:
        return jsonify({"error": "Invalid trip ID"}), 400

if __name__ == "__main__":
    app.run(host='localhost', debug=True)

