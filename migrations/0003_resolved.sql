-- Lets owners tick off questions the assistant handed over to them.
ALTER TABLE messages ADD COLUMN resolved INTEGER NOT NULL DEFAULT 0;
