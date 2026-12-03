-- Tìm kiếm full-text không dấu cho tiếng Việt.
-- unaccent() chỉ là STABLE nên không dùng trực tiếp trong generated column được;
-- bọc lại bằng hàm IMMUTABLE có chỉ định rõ dictionary (an toàn vì dictionary cố định).
CREATE EXTENSION IF NOT EXISTS unaccent;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION stephanos_unaccent(text)
  RETURNS text
  LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
AS $$ SELECT public.unaccent('public.unaccent'::regdictionary, $1) $$;
--> statement-breakpoint
-- Văn bản tìm kiếm: tiêu đề (A) > tags (B) > thân bài (C). Dictionary 'simple' vì không có stemming tiếng Việt.
CREATE OR REPLACE FUNCTION stephanos_search_doc(title text, tags text[], body text)
  RETURNS tsvector
  LANGUAGE sql IMMUTABLE PARALLEL SAFE
AS $$
  SELECT setweight(to_tsvector('simple', stephanos_unaccent(coalesce(title, ''))), 'A')
      || setweight(to_tsvector('simple', stephanos_unaccent(coalesce(array_to_string(tags, ' '), ''))), 'B')
      || setweight(to_tsvector('simple', stephanos_unaccent(coalesce(body, ''))), 'C')
$$;
