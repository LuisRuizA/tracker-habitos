-- H10.6: Transacción multitabla al completar un hábito
BEGIN;

INSERT INTO habit_logs (habit_id, done_on)
VALUES (1, CURRENT_DATE);

UPDATE user_stats
SET play_seconds = play_seconds + 10,
    streak = streak + 1,
    last_active_day = CURRENT_DATE
WHERE user_id = 1;

COMMIT;

-- Prueba rápida de verificación
SELECT * FROM habit_logs WHERE habit_id = 1 AND done_on = CURRENT_DATE;
SELECT user_id, play_seconds, streak FROM user_stats WHERE user_id = 1;