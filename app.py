from flask import Flask, request, jsonify, send_from_directory
import sqlite3
from flask_cors import CORS

app = Flask(__name__)
CORS(app)


# 1. Homepage
@app.route('/')
def home():
    return send_from_directory('.', 'index.html')


# 2. CSS File
@app.route('/style.css')
def style():
    return send_from_directory('.', 'style.css')


# 3. JavaScript File
@app.route('/script.js')
def script():
    return send_from_directory('.', 'script.js')


# 4. Database Setup
def init_db():
    conn = sqlite3.connect("signaltruth.db")
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            location TEXT NOT NULL,
            issue TEXT NOT NULL,
            date TEXT NOT NULL,
            provider TEXT DEFAULT 'Other'
        )
    """)

    cursor.execute("PRAGMA table_info(reports)")
    columns = [column[1] for column in cursor.fetchall()]

    if "provider" not in columns:
        cursor.execute(
            "ALTER TABLE reports ADD COLUMN provider TEXT DEFAULT 'Other'"
        )

    conn.commit()
    conn.close()


# 5. Submit Network Report
@app.route('/report', methods=['POST'])
def add_report():
    data = request.get_json(silent=True) or {}

    location = data.get('location')
    issue = data.get('issue')
    date = data.get('date')
    provider = data.get('provider', 'Other')

    if not location or not issue or not date:
        return jsonify({
            "message": "Location, issue and date are required"
        }), 400

    conn = sqlite3.connect("signaltruth.db")
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO reports (location, issue, date, provider)
        VALUES (?, ?, ?, ?)
    """, (location, issue, date, provider))

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Report submitted successfully!"
    })


# 6. Load Submitted Reports
@app.route('/reports', methods=['GET'])
def get_reports():
    conn = sqlite3.connect("signaltruth.db")
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM reports")
    rows = cursor.fetchall()

    conn.close()

    return jsonify(rows)


# 7. Initialize Database
init_db()


# 8. Run Application
if __name__ == '__main__':
    app.run(debug=True)
