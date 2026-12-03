CREATE TABLE "entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"collection" text NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"private" boolean DEFAULT false NOT NULL,
	"draft" boolean DEFAULT false NOT NULL,
	"date" date,
	"data" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"body" text DEFAULT '' NOT NULL,
	"body_path" text,
	"body_etag" text,
	"search" "tsvector" GENERATED ALWAYS AS (stephanos_search_doc("entries"."title", "entries"."tags", "entries"."body")) STORED,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "entries_collection_ck" CHECK ("entries"."collection" in ('projects', 'papers', 'experiments', 'concepts', 'learning', 'blog', 'masters', 'goals', 'habits', 'books', 'media', 'travel', 'bookmarks', 'quotes', 'journal', 'reviews', 'people', 'timeline', 'achievements'))
);
--> statement-breakpoint
CREATE TABLE "files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"bucket" text NOT NULL,
	"path" text NOT NULL,
	"entry_id" uuid,
	"mime" text NOT NULL,
	"size" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "files_bucket_ck" CHECK ("files"."bucket" in ('public', 'private'))
);
--> statement-breakpoint
CREATE TABLE "habit_logs" (
	"date" date NOT NULL,
	"habit_slug" text NOT NULL,
	CONSTRAINT "habit_logs_date_habit_slug_pk" PRIMARY KEY("date","habit_slug")
);
--> statement-breakpoint
CREATE TABLE "roadmap_nodes" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"parent_id" text,
	"status" text DEFAULT 'todo' NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "roadmap_status_ck" CHECK ("roadmap_nodes"."status" in ('todo', 'learning', 'done'))
);
--> statement-breakpoint
ALTER TABLE "files" ADD CONSTRAINT "files_entry_id_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."entries"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roadmap_nodes" ADD CONSTRAINT "roadmap_nodes_parent_id_roadmap_nodes_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."roadmap_nodes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "entries_collection_slug_uq" ON "entries" USING btree ("collection","slug");--> statement-breakpoint
CREATE INDEX "entries_collection_date_idx" ON "entries" USING btree ("collection","date");--> statement-breakpoint
CREATE INDEX "entries_tags_idx" ON "entries" USING gin ("tags");--> statement-breakpoint
CREATE INDEX "entries_search_idx" ON "entries" USING gin ("search");--> statement-breakpoint
CREATE UNIQUE INDEX "files_bucket_path_uq" ON "files" USING btree ("bucket","path");