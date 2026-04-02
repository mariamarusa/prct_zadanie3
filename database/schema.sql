DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS subscriptions;
DROP TABLE IF EXISTS schedules;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS roles;

CREATE TABLE roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
);

CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT,
    role_id INTEGER DEFAULT 1,
    FOREIGN KEY (role_id) REFERENCES roles(id)
);

CREATE TABLE subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    type TEXT NOT NULL,
    lessons_left INTEGER NOT NULL,
    expires_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE schedules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    teacher_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    max_seats INTEGER DEFAULT 10,
    booked_seats INTEGER DEFAULT 0,
    FOREIGN KEY (teacher_id) REFERENCES users(id)
);

CREATE TABLE bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    schedule_id INTEGER NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (schedule_id) REFERENCES schedules(id)
);

CREATE TABLE attendances (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    schedule_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    attended INTEGER DEFAULT 0,
    marked_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (schedule_id) REFERENCES schedules(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

INSERT INTO roles (id, name) VALUES (1, 'client');
INSERT INTO roles (id, name) VALUES (2, 'admin');
INSERT INTO roles (id, name) VALUES (3, 'teacher');

INSERT INTO users (id, email, password, name, role_id) VALUES (1, 'admin@yoga.com', 'admin123', 'Administrator', 2);
INSERT INTO users (id, email, password, name, role_id) VALUES (2, 'teacher@yoga.com', 'teacher123', 'Anna Ivanova', 3);
INSERT INTO users (id, email, password, name, role_id) VALUES (3, 'client@yoga.com', 'client123', 'Maria Petrova', 1);

INSERT INTO subscriptions (user_id, type, lessons_left) VALUES (3, '8 classes', 8);

INSERT INTO schedules (title, teacher_id, date, max_seats, booked_seats) VALUES 
('Morning Yoga', 2, datetime('now', '+1 day', '10:00'), 10, 0),
('Evening Yoga', 2, datetime('now', '+1 day', '18:00'), 8, 0),
('Hatha Yoga', 2, datetime('now', '+2 days', '09:00'), 12, 0);