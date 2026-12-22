-- NOT VALID retains existing rows and enforces new writes; audit orphans before validation.
-- CASCADE for recipient is intentional: SET NULL would expose a private message as a group message.
BEGIN;
DO $$
DECLARE item record;
BEGIN
  FOR item IN SELECT * FROM (VALUES
    ('mm_community_messages', 'sender_id', 'mm_messages_sender_fk'),
    ('mm_community_messages', 'recipient_id', 'mm_messages_recipient_fk'),
    ('mm_community_reads', 'reader_id', 'mm_reads_reader_fk'),
    ('mm_push_subscriptions', 'user_id', 'mm_push_user_fk'),
    ('mm_telegram_links', 'user_id', 'mm_telegram_links_user_fk'),
    ('mm_telegram_pairings', 'user_id', 'mm_telegram_pairings_user_fk')
  ) AS f(tbl, col, constraint_name) LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = to_regclass(item.tbl) AND conname = item.constraint_name) THEN
      EXECUTE format('ALTER TABLE %I ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES mm_pilot_registrations(public_id) ON DELETE CASCADE NOT VALID', item.tbl, item.constraint_name, item.col);
    END IF;
  END LOOP;
END $$;
COMMIT;
