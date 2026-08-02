CREATE TABLE "project_canvas" (
	"id" text PRIMARY KEY NOT NULL,
	"project_id" text NOT NULL,
	"scene" jsonb NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "project_canvas_project_id_unique" UNIQUE("project_id")
);
--> statement-breakpoint
ALTER TABLE "project_canvas" ADD CONSTRAINT "project_canvas_project_id_project_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE cascade ON UPDATE no action;