from flask import Flask, render_template, request, jsonify
import sqlite3
from database import create_database

app = Flask(__name__)

create_database()


def get_db_connection():
    conn = sqlite3.connect("food_donation.db")
    conn.row_factory = sqlite3.Row
    return conn


@app.route("/")
def home():
    return render_template("index.html")


# Save food donations
@app.route("/api/donations", methods=["POST"])
def add_donation():
    data = request.get_json()

    conn = get_db_connection()
    conn.execute("""
        INSERT INTO donations
        (donor_name, food_name, quantity, food_type,
         pickup_location, contact_number, preparation_date)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        data["donorName"],
        data["foodName"],
        data["foodQuantity"],
        data["foodType"],
        data["pickupLocation"],
        data["contactNumber"],
        data["preparationDate"]
    ))

    conn.commit()
    conn.close()

    return jsonify({"message": "Food donation saved successfully!"})


# Display all food donations
@app.route("/api/donations", methods=["GET"])
def get_donations():
    conn = get_db_connection()
    donations = conn.execute(
        "SELECT * FROM donations ORDER BY id DESC"
    ).fetchall()
    conn.close()

    return jsonify([dict(item) for item in donations])


# Save NGO registration
@app.route("/api/ngos", methods=["POST"])
def add_ngo():
    data = request.get_json()

    conn = get_db_connection()
    conn.execute("""
        INSERT INTO ngos
        (ngo_name, contact_person, email, phone, address)
        VALUES (?, ?, ?, ?, ?)
    """, (
        data["ngoName"],
        data["contactPerson"],
        data["ngoEmail"],
        data["ngoPhone"],
        data["ngoAddress"]
    ))

    conn.commit()
    conn.close()

    return jsonify({"message": "NGO registered successfully!"})

# Save NGO food requests
@app.route("/api/requests", methods=["POST"])
def add_request():
    data = request.get_json()

    conn = get_db_connection()

    donation = conn.execute(
        "SELECT status FROM donations WHERE id = ?",
        (data["donationId"],)
    ).fetchone()

    if donation is None:
        conn.close()
        return jsonify({"message": "Donation not found"}), 404

    if donation["status"] == "Reserved":
        conn.close()
        return jsonify({
            "message": "This food has already been reserved"
        }), 409

    ngo = conn.execute(
        """
        SELECT status FROM ngos
        WHERE LOWER(TRIM(ngo_name)) = LOWER(TRIM(?))
        """,
        (data["ngoName"],)
    ).fetchone()

    if ngo is None or ngo["status"] != "Approved":
        conn.close()
        return jsonify({
            "message": "Only approved NGOs can request food"
        }), 403

    existing_request = conn.execute(
        """
        SELECT id FROM requests
        WHERE donation_id = ?
        AND LOWER(TRIM(ngo_name)) = LOWER(TRIM(?))
        """,
        (data["donationId"], data["ngoName"])
    ).fetchone()

    if existing_request:
        conn.close()
        return jsonify({
            "message": "This NGO has already requested this food!"
        }), 409

    conn.execute("""
        INSERT INTO requests (donation_id, ngo_name)
        VALUES (?, ?)
    """, (
        data["donationId"],
        data["ngoName"]
    ))

    conn.commit()
    conn.close()

    return jsonify({"message": "Food request saved successfully!"})

# Get all food requests
@app.route("/api/requests", methods=["GET"])
def get_requests():
    conn = get_db_connection()

    requests = conn.execute(
        "SELECT * FROM requests ORDER BY id DESC"
    ).fetchall()

    conn.close()

    return jsonify([dict(item) for item in requests])
# Get all registered NGOs
@app.route("/api/ngos", methods=["GET"])
def get_ngos():
    conn = get_db_connection()

    ngos = conn.execute(
        "SELECT * FROM ngos ORDER BY id DESC"
    ).fetchall()

    conn.close()

    return jsonify([dict(ngo) for ngo in ngos])
    # Update NGO registration status
@app.route("/api/ngos/<int:ngo_id>", methods=["PUT"])
def update_ngo_status(ngo_id):
    data = request.get_json()
    status = data.get("status")

    if status not in ["Approved", "Rejected"]:
        return jsonify({"message": "Invalid NGO status"}), 400

    conn = get_db_connection()

    ngo = conn.execute(
        "SELECT id FROM ngos WHERE id = ?",
        (ngo_id,)
    ).fetchone()

    if ngo is None:
        conn.close()
        return jsonify({"message": "NGO not found"}), 404

    conn.execute(
        "UPDATE ngos SET status = ? WHERE id = ?",
        (status, ngo_id)
    )

    conn.commit()
    conn.close()

    return jsonify({"message": "NGO status updated successfully!"})
    # Update food request status
@app.route("/api/requests/<int:request_id>", methods=["PUT"])
def update_request_status(request_id):
    data = request.get_json()
    status = data.get("status")

    if status not in ["Accepted", "Rejected"]:
        return jsonify({"message": "Invalid status"}), 400

    conn = get_db_connection()

    request_row = conn.execute(
        "SELECT donation_id FROM requests WHERE id = ?",
        (request_id,)
    ).fetchone()

    if request_row is None:
        conn.close()
        return jsonify({"message": "Request not found"}), 404

    if status == "Accepted":
        donation = conn.execute(
            "SELECT status FROM donations WHERE id = ?",
            (request_row["donation_id"],)
        ).fetchone()

        if donation is None:
            conn.close()
            return jsonify({"message": "Donation not found"}), 404
        if donation["status"] == "Reserved":
            conn.close()
            return jsonify({
                "message": "This food has already been reserved"
            }), 409

        conn.execute(
            "UPDATE donations SET status = 'Reserved' WHERE id = ?",
            (request_row["donation_id"],)
        )

        conn.execute(
            """
            UPDATE requests
            SET status = 'Rejected'
            WHERE donation_id = ?
            AND id != ?
            AND status = 'Pending'
            """,
            (request_row["donation_id"], request_id)
        )

    conn.execute(
        "UPDATE requests SET status = ? WHERE id = ?",
        (status, request_id)
    )

    conn.commit()
    conn.close()

    return jsonify({"message": "Request status updated successfully!"})
    
if __name__ == "__main__":
    app.run(debug=True)