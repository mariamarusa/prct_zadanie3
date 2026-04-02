const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

const dbPath = path.join(__dirname, '../database/yoga.db');
const db = new sqlite3.Database(dbPath);

const initDB = () => {
    const schema = fs.readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8');
    db.exec(schema, (err) => {
        if (err) console.error('Ошибка базы данных:', err);
        else console.log('База данных готова');
    });
};
initDB();

app.post('/api/register', (req, res) => {
    const { name, email, phone, password } = req.body;
    
    db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
        if (user) {
            return res.json({ error: 'Этот email уже зарегистрирован' });
        }
        
        db.run(
            'INSERT INTO users (email, password, name, phone) VALUES (?, ?, ?, ?)',
            [email, password, name, phone],
            function(err) {
                if (err) {
                    return res.json({ error: 'Ошибка регистрации' });
                }
                
                db.run(
                    'INSERT INTO subscriptions (user_id, type, lessons_left) VALUES (?, ?, ?)',
                    [this.lastID, 'разовое', 1]
                );
                
                res.json({ message: 'Регистрация успешна' });
            }
        );
    });
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    db.get(
        `SELECT u.*, r.name as role FROM users u JOIN roles r ON u.role_id = r.id WHERE u.email = ? AND u.password = ?`,
        [email, password],
        (err, user) => {
            if (err || !user) {
                return res.json({ error: 'Неверный email или пароль' });
            }
            
            res.json({
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role
            });
        }
    );
});

app.get('/api/schedule', (req, res) => {
    db.all(
        `SELECT s.*, u.name as teacher_name 
         FROM schedules s 
         JOIN users u ON s.teacher_id = u.id 
         WHERE date > datetime('now') 
         ORDER BY date`,
        [],
        (err, rows) => {
            res.json(rows || []);
        }
    );
});

app.post('/api/book', (req, res) => {
    const { user_id, schedule_id } = req.body;
    
    db.get('SELECT * FROM subscriptions WHERE user_id = ? AND lessons_left > 0', [user_id], (err, sub) => {
        if (!sub) {
            return res.json({ error: 'Нет активного абонемента' });
        }
        
        db.get('SELECT * FROM bookings WHERE user_id = ? AND schedule_id = ?', [user_id, schedule_id], (err, existing) => {
            if (existing) {
                return res.json({ error: 'Вы уже записаны на это занятие' });
            }
            
            db.get('SELECT * FROM schedules WHERE id = ? AND booked_seats < max_seats', [schedule_id], (err, schedule) => {
                if (!schedule) {
                    return res.json({ error: 'Нет свободных мест' });
                }
                
                db.run('INSERT INTO bookings (user_id, schedule_id) VALUES (?, ?)', [user_id, schedule_id]);
                db.run('UPDATE schedules SET booked_seats = booked_seats + 1 WHERE id = ?', [schedule_id]);
                db.run('UPDATE subscriptions SET lessons_left = lessons_left - 1 WHERE user_id = ?', [user_id]);
                
                res.json({ message: 'Запись успешна' });
            });
        });
    });
});

app.get('/api/my-bookings/:userId', (req, res) => {
    db.all(
        `SELECT b.*, s.title, s.teacher_name, s.date 
         FROM bookings b 
         JOIN schedules s ON b.schedule_id = s.id 
         WHERE b.user_id = ?`,
        [req.params.userId],
        (err, rows) => {
            res.json(rows || []);
        }
    );
});

app.get('/api/my-subscription/:userId', (req, res) => {
    db.all(
        'SELECT * FROM subscriptions WHERE user_id = ?',
        [req.params.userId],
        (err, rows) => {
            res.json(rows || []);
        }
    );
});

app.get('/api/teacher/schedule/:teacherId', (req, res) => {
    db.all(
        `SELECT s.*, u.name as teacher_name 
         FROM schedules s 
         JOIN users u ON s.teacher_id = u.id 
         WHERE s.teacher_id = ? AND date > datetime('now')
         ORDER BY date`,
        [req.params.teacherId],
        (err, rows) => {
            res.json(rows || []);
        }
    );
});

app.get('/api/teacher/class/:scheduleId', (req, res) => {
    db.all(
        `SELECT b.*, u.name, u.phone 
         FROM bookings b 
         JOIN users u ON b.user_id = u.id 
         WHERE b.schedule_id = ?`,
        [req.params.scheduleId],
        (err, rows) => {
            res.json(rows || []);
        }
    );
});

app.post('/api/teacher/attendance', (req, res) => {
    const { schedule_id, user_id } = req.body;
    
    db.run(
        'INSERT INTO attendances (schedule_id, user_id, attended) VALUES (?, ?, 1)',
        [schedule_id, user_id],
        function(err) {
            if (err) {
                res.json({ error: 'Ошибка отметки' });
            } else {
                res.json({ message: 'Посещаемость отмечена' });
            }
        }
    );
});

app.post('/api/admin/sell-subscription', (req, res) => {
    const { user_id, type, lessons_left, expires_at } = req.body;
    
    db.run(
        'INSERT INTO subscriptions (user_id, type, lessons_left, expires_at) VALUES (?, ?, ?, ?)',
        [user_id, type, lessons_left, expires_at],
        function(err) {
            if (err) {
                res.json({ error: 'Ошибка продажи абонемента' });
            } else {
                res.json({ message: 'Абонемент продан успешно' });
            }
        }
    );
});

app.get('/api/admin/clients', (req, res) => {
    db.all('SELECT id, email, name, phone FROM users WHERE role_id = 1', [], (err, rows) => {
        res.json(rows || []);
    });
});

app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});