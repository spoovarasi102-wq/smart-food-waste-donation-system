import sqlite3

def create_database():
    conn = sqlite3.connect("food_donation.db")

    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS donations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            donor_name TEXT NOT NULL,
            food_name TEXT NOT NULL,
            quantity TEXT NOT NULL,
            food_type TEXT NOT NULL,
            pickup_location TEXT NOT NULL,
            contact_number TEXT NOT NULL,
            preparation_date TEXT NOT NULL
        )
    """)
    

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS ngos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ngo_name TEXT NOT NULL,
            contact_person TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT NOT NULL,
            address TEXT NOT NULL
        )
    """)
    ngo_columns = [column[1] for column in cursor.execute(
        "PRAGMA table_info(ngos)"
    ).fetchall()]

    if "status" not in ngo_columns:
        cursor.execute(
            "ALTER TABLE ngos ADD COLUMN status TEXT DEFAULT 'Pending'"
        )

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            donation_id INTEGER,
            ngo_name TEXT NOT NULL,
            status TEXT DEFAULT 'Pending',
            FOREIGN KEY (donation_id) REFERENCES donations(id)
        )
    """)

    conn.commit()
    conn.close()

if __name__ == "__main__":
    create_database()
    print("Database created successfully!")