-- Bitborne — PostgreSQL schema (Postgres 15+)
-- Source of truth for progress, streaks, achievements and push delivery.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";

-- ───────────── Enums ─────────────
CREATE TYPE language_code AS ENUM ('python','c','cpp','java','js','html','css');
CREATE TYPE track_level   AS ENUM ('beginner','intermediate','advanced','master');
CREATE TYPE task_kind     AS ENUM ('blocks','syntax','quiz','debug','challenge','boss');
CREATE TYPE push_platform AS ENUM ('web','ios','android');
CREATE TYPE push_provider AS ENUM ('webpush','fcm','apns');
CREATE TYPE notif_kind    AS ENUM ('study_reminder','unfinished_tasks','streak_risk','boss_teaser');

-- ───────────── Users ─────────────
CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firebase_uid    TEXT UNIQUE NOT NULL,            -- auth lives in Firebase; this links to it
  email           CITEXT UNIQUE,
  email_verified  BOOLEAN NOT NULL DEFAULT false,
  display_name    TEXT,
  avatar_url      TEXT,
  timezone        TEXT NOT NULL DEFAULT 'UTC',     -- IANA, e.g. 'Asia/Kolkata' — all "today" math uses this
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_stats (
  user_id          UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  xp_total         INTEGER NOT NULL DEFAULT 0,
  level            INTEGER NOT NULL DEFAULT 1,
  streak_current   INTEGER NOT NULL DEFAULT 0,
  streak_best      INTEGER NOT NULL DEFAULT 0,
  streak_last_day  DATE,                           -- last local day that counted
  streak_freezes   SMALLINT NOT NULL DEFAULT 0,    -- earned items that save a missed day
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ───────────── Curriculum ─────────────
CREATE TABLE roadmaps (
  id           TEXT PRIMARY KEY,                   -- 'python-30-beginner'
  language     language_code NOT NULL,
  level        track_level NOT NULL,
  title        TEXT NOT NULL,                      -- 'Python in 30 Days'
  total_days   SMALLINT NOT NULL CHECK (total_days > 0),
  version      SMALLINT NOT NULL DEFAULT 1,
  UNIQUE (language, level, version)
);

CREATE TABLE roadmap_days (
  id            TEXT PRIMARY KEY,                  -- 'python-30-beginner:d07'
  roadmap_id    TEXT NOT NULL REFERENCES roadmaps(id) ON DELETE CASCADE,
  day_index     SMALLINT NOT NULL,                 -- 1-based
  title         TEXT NOT NULL,
  is_boss       BOOLEAN NOT NULL DEFAULT false,
  boss_seconds  INTEGER,                           -- ticking clock for boss fights
  UNIQUE (roadmap_id, day_index)
);

CREATE TABLE tasks (
  id               TEXT PRIMARY KEY,
  day_id           TEXT NOT NULL REFERENCES roadmap_days(id) ON DELETE CASCADE,
  position         SMALLINT NOT NULL,
  kind             task_kind NOT NULL,
  title            TEXT NOT NULL,
  xp_reward        INTEGER NOT NULL,
  par_seconds      INTEGER,                        -- time-bonus threshold
  payload          JSONB NOT NULL,                 -- prompt, starter code, blockly xml, tests
  UNIQUE (day_id, position)
);

-- ───────────── Progress ─────────────
CREATE TABLE enrollments (
  user_id       UUID REFERENCES users(id) ON DELETE CASCADE,
  roadmap_id    TEXT REFERENCES roadmaps(id),
  started_on    DATE NOT NULL,                     -- user-local date
  current_day   SMALLINT NOT NULL DEFAULT 1,
  completed_at  TIMESTAMPTZ,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  PRIMARY KEY (user_id, roadmap_id)
);
CREATE INDEX ON enrollments (user_id) WHERE is_active;

CREATE TABLE task_attempts (
  id            BIGSERIAL PRIMARY KEY,
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  task_id       TEXT NOT NULL REFERENCES tasks(id),
  passed        BOOLEAN NOT NULL,
  seconds_spent INTEGER NOT NULL,
  hints_used    SMALLINT NOT NULL DEFAULT 0,
  xp_awarded    INTEGER NOT NULL DEFAULT 0,
  code          TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON task_attempts (user_id, created_at DESC);
-- XP is granted once per task: the first passing attempt
CREATE UNIQUE INDEX first_pass_only ON task_attempts (user_id, task_id) WHERE passed AND xp_awarded > 0;

CREATE TABLE day_completions (
  user_id      UUID REFERENCES users(id) ON DELETE CASCADE,
  day_id       TEXT REFERENCES roadmap_days(id),
  completed_on DATE NOT NULL,                      -- user-local
  boss_won     BOOLEAN,
  PRIMARY KEY (user_id, day_id)
);

-- One row per user per local day: drives the streak calendar, heatmap and "time spent"
CREATE TABLE daily_activity (
  user_id          UUID REFERENCES users(id) ON DELETE CASCADE,
  day              DATE NOT NULL,
  minutes_active   INTEGER NOT NULL DEFAULT 0,
  tasks_completed  SMALLINT NOT NULL DEFAULT 0,
  xp_earned        INTEGER NOT NULL DEFAULT 0,
  freeze_used      BOOLEAN NOT NULL DEFAULT false,
  PRIMARY KEY (user_id, day)
);

-- Spider chart: 0–100 per language, recomputed from attempts
CREATE TABLE language_proficiency (
  user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  language   language_code NOT NULL,
  score      SMALLINT NOT NULL DEFAULT 0 CHECK (score BETWEEN 0 AND 100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, language)
);

-- ───────────── Achievements ─────────────
CREATE TABLE achievements (
  id          TEXT PRIMARY KEY,                    -- 'streak-7', 'boss-first-blood'
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  rarity      TEXT NOT NULL CHECK (rarity IN ('common','rare','epic','legendary')),
  xp_bonus    INTEGER NOT NULL DEFAULT 0,
  icon        TEXT NOT NULL
);

CREATE TABLE user_achievements (
  user_id        UUID REFERENCES users(id) ON DELETE CASCADE,
  achievement_id TEXT REFERENCES achievements(id),
  unlocked_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  seen           BOOLEAN NOT NULL DEFAULT false,   -- has the pop animation played yet?
  PRIMARY KEY (user_id, achievement_id)
);

-- ───────────── Notifications ─────────────
CREATE TABLE push_tokens (
  id         BIGSERIAL PRIMARY KEY,
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform   push_platform NOT NULL,
  provider   push_provider NOT NULL,
  token      TEXT NOT NULL,                        -- FCM token, APNs token, or web-push subscription JSON
  device_id  TEXT,
  last_seen  TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at TIMESTAMPTZ,
  UNIQUE (provider, token)
);
-- A device's token outlives sign-out, so when someone else signs in on the same device the
-- row must MOVE to them, not fail on the unique constraint. Always save tokens with:
--   INSERT INTO push_tokens (user_id, platform, provider, token, device_id)
--   VALUES ($1, $2, $3, $4, $5)
--   ON CONFLICT (provider, token) DO UPDATE
--     SET user_id = EXCLUDED.user_id, platform = EXCLUDED.platform, device_id = EXCLUDED.device_id,
--         last_seen = now(), revoked_at = NULL;
CREATE INDEX ON push_tokens (user_id) WHERE revoked_at IS NULL;

CREATE TABLE notification_prefs (
  user_id            UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  enabled            BOOLEAN NOT NULL DEFAULT true,
  reminder_minute    SMALLINT NOT NULL DEFAULT 1140,  -- minutes after local midnight (19:00)
  quiet_start_minute SMALLINT NOT NULL DEFAULT 1320,  -- 22:00
  quiet_end_minute   SMALLINT NOT NULL DEFAULT 480,   -- 08:00
  max_per_day        SMALLINT NOT NULL DEFAULT 2,
  boss_teasers       BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE notification_log (
  id          BIGSERIAL PRIMARY KEY,
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind        notif_kind NOT NULL,
  dedupe_key  TEXT NOT NULL,                       -- e.g. 'streak_risk:2026-11-11'
  sent_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  opened_at   TIMESTAMPTZ,
  UNIQUE (user_id, dedupe_key)                     -- INSERT ... ON CONFLICT DO NOTHING = never double-send
);
