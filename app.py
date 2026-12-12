from flask import Flask, request, jsonify, send_from_directory
import sqlite3
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
@app.route('/')
def home():
return send_from_directory('.','index.html')
@app.route('/<path:filename>')
 def static_files(filename):
     return send_from_directory('.',filename)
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

    # Existing database mein provider column add karna
    cursor.execute("PRAGMA table_info(reports)")
    columns = [column[1] for column in cursor.fetchall()]

    if "provider" not in columns:
        cursor.execute(
            "ALTER TABLE reports ADD COLUMN provider TEXT DEFAULT 'Other'"
        )

    conn.commit()
    conn.close()


@app.route('/report', methods=['POST'])
def add_report():
    data = request.get_json()

    location = data.get('location')
    issue = data.get('issue')
    date = data.get('date')
    provider = data.get('provider', 'Other')

    if not location or not issue:
        return jsonify({"message": "Location and issue are required"}), 400

    conn = sqlite3.connect("signaltruth.db")
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO reports (location, issue, date, provider)
        VALUES (?, ?, ?, ?)
    """, (location, issue, date, provider))

    conn.commit()
    conn.close()

    return jsonify({"message": "Report submitted successfully!"})


@app.route('/reports', methods=['GET'])
def get_reports():
    conn = sqlite3.connect("signaltruth.db")
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM reports")
    rows = cursor.fetchall()

    conn.close()

    return jsonify(rows)

init_db()
if __name__ == '__main__':
    app.run(debug=True)
