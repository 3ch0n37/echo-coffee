CREATE TABLE "coffee_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"type" text NOT NULL,
	"at" timestamp with time zone NOT NULL,
	"amount_kg" real,
	"price_usd" numeric(10,2),
	"brand" text,
	"place" text
);
