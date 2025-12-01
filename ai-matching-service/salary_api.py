"""
Minimal Salary Prediction API
This version doesn't load SentenceTransformer to avoid dependency issues
"""
import os
from dotenv import load_dotenv
from pathlib import Path

# Load .env from the same directory as this script (override any parent .env)
env_path = Path(__file__).parent / '.env'
load_dotenv(dotenv_path=env_path, override=True)
print(f"Loading .env from: {env_path}")
print(f"Loaded API KEY: {os.getenv('OWN_API_KEY')}")

import http.client
import urllib.parse
from salary_predictor_new import SalaryPredictor
ml_model = SalaryPredictor()
import json

from flask import Flask, request, jsonify
from flask_cors import CORS
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'service': 'Salary Prediction API',
        'ml_model': 'loaded',
        'api_key': 'configured' if os.getenv('OWN_API_KEY') else 'missing'
    })

def get_salary_from_api(job_title, location="India"):
    """Fetch salary prediction from OpenWebNinja API"""
    try:
        api_key = os.getenv("OWN_API_KEY")
        
        if not api_key:
            logger.error("❌ OWN_API_KEY not found in environment variables!")
            logger.error(f"Current working directory: {os.getcwd()}")
            return {"error": "API key not configured", "salary": {}}
        
        logger.info(f"🔑 Using API key: {api_key[:10]}... (length: {len(api_key)})")
        logger.info(f"📤 Calling OpenWebNinja API for: {job_title} in {location}")
        
        conn = http.client.HTTPSConnection("api.openwebninja.com")

        params = urllib.parse.urlencode({
            "job_title": job_title,
            "location": location
        })

        headers = {
            "x-api-key": api_key
        }

        endpoint = f"/job-salary-data/job-salary?{params}"
        logger.info(f"📍 API Endpoint: {endpoint}")
        
        conn.request("GET", endpoint, headers=headers)
        res = conn.getresponse()
        status = res.status
        data = res.read().decode("utf-8")
        
        logger.info(f"📥 API Response Status: {status}")
        logger.info(f"📥 API Response Data: {data[:500]}...")
        
        if status != 200:
            logger.error(f"❌ API returned status {status}: {data}")
            return {"error": f"API error: {status}", "salary": {}}

        result = json.loads(data)
        logger.info(f"✅ Successfully parsed API response")
        
        # OpenWebNinja returns: {status, data: [{job_title, location, min_salary, max_salary, median_salary, ...}]}
        # Convert to our expected format: {salary: {average, min, max, ...}}
        if result.get('status') == 'OK' and result.get('data') and len(result['data']) > 0:
            api_data = result['data'][0]
            formatted_result = {
                "salary": {
                    "average": api_data.get('median_salary', 0),
                    "min": api_data.get('min_salary', 0),
                    "max": api_data.get('max_salary', 0),
                    "median": api_data.get('median_salary', 0),
                    "p75": api_data.get('max_salary', 0) * 0.75,  # Estimate
                    "p90": api_data.get('max_salary', 0) * 0.90   # Estimate
                },
                "sources": [{
                    "name": api_data.get('publisher_name', 'Unknown'),
                    "url": api_data.get('publisher_link', ''),
                    "count": api_data.get('salary_count', 0),
                    "updated": api_data.get('salaries_updated_at', '')
                }],
                "recommendations": [
                    f"Based on {api_data.get('salary_count', 0):,} salaries from {api_data.get('publisher_name', 'market data')}",
                    f"Median salary: ${api_data.get('median_salary', 0):,.0f}",
                    f"Base salary range: ${api_data.get('min_base_salary', 0):,.0f} - ${api_data.get('max_base_salary', 0):,.0f}",
                    f"Additional pay: ${api_data.get('median_additional_pay', 0):,.0f} (median)"
                ]
            }
            logger.info(f"✅ Formatted API data: avg=${formatted_result['salary']['average']:,.0f}")
            return formatted_result
        else:
            logger.warning(f"⚠️  No salary data in API response")
            return {"error": "No salary data available", "salary": {}}

    except Exception as e:
        logger.error(f"❌ Exception in get_salary_from_api: {str(e)}")
        import traceback
        logger.error(traceback.format_exc())
        return {"error": str(e), "salary": {}}

@app.route('/predict-salary', methods=['POST'])
def predict_salary():
    """
    Predict salary using either:
    - ML model ("ml")
    - API ("api")

    Example request:
    {
        "job_title": "Software Engineer",
        "location": "India",
        "mode": "ml"   # or "api"
    }
    """
    try:
        data = request.json
        logger.info(f"📥 Received predict-salary request: {data}")

        job_title = data.get("job_title")
        location = data.get("location", "India")
        mode = data.get("mode", "ml")  # default uses ML model

        logger.info(f"🔍 Parsed - Job: {job_title}, Location: {location}, Mode: {mode}")

        if not job_title:
            return jsonify({"error": "job_title is required"}), 400

        # ---- ML MODEL MODE ----
        if mode == "ml":
            logger.info("🤖 Using ML model")
            experience_years = data.get("experienceYears", 3)
            ml_result = ml_model.predict(job_title, location, experience_years)
            logger.info(f"✅ ML prediction complete: ${ml_result.get('overallAverage', 0)}")
            return jsonify({
                "source": "ml",
                "salary_prediction": ml_result
            })

        # ---- API MODE ----
        elif mode == "api":
            logger.info("🌐 Using API mode - calling OpenWebNinja")
            api_raw = get_salary_from_api(job_title, location)
            
            if "error" in api_raw and api_raw.get("error"):
                logger.error(f"❌ API error: {api_raw['error']}")
                return jsonify({
                    "source": "api",
                    "error": api_raw["error"],
                    "salary_prediction": {
                        "job_title": job_title,
                        "location": location,
                        "experienceYears": data.get("experienceYears", 3),
                        "overallAverage": 0,
                        "overallMin": 0,
                        "overallMax": 0,
                        "median": 0,
                        "percentile75": 0,
                        "percentile90": 0,
                        "sources": [],
                        "recommendations": [f"API Error: {api_raw['error']}"],
                        "costOfLivingIndex": 100
                    }
                }), 200
            
            salary_data = api_raw.get("salary", {})
            logger.info(f"💰 API salary data: {salary_data}")
            
            formatted = {
                "job_title": job_title,
                "location": location,
                "experienceYears": data.get("experienceYears", 3),

                "overallAverage": salary_data.get("average", 0),
                "overallMin": salary_data.get("min", 0),
                "overallMax": salary_data.get("max", 0),

                "median": salary_data.get("median", 0),
                "percentile75": salary_data.get("p75", 0),
                "percentile90": salary_data.get("p90", 0),

                "sources": api_raw.get("sources", []),
                "recommendations": api_raw.get("recommendations", []),
                "costOfLivingIndex": 100
            }
            
            logger.info(f"✅ API prediction formatted: ${formatted.get('overallAverage', 0)}")
            
            return jsonify({
                "source": "api",
                "salary_prediction": formatted
            })


        # ---- INVALID MODE ----
        else:
            return jsonify({"error": "Invalid mode. Use 'ml' or 'api'"}), 400

    except Exception as e:
        logger.error(f"❌ Error in /predict-salary: {str(e)}")
        import traceback
        logger.error(traceback.format_exc())
        return jsonify({"error": str(e)}), 500




if __name__ == '__main__':
    port = 5001  # Different port from Node.js backend
    logger.info(f'🚀 Starting Salary Prediction API on port {port}')
    app.run(host='0.0.0.0', port=port, debug=False)
