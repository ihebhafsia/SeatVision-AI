CREATE TABLE IF NOT EXISTS "CinemaAuditoriums" (
  "Id" uuid PRIMARY KEY,
  "Name" varchar(150) NOT NULL,
  "Slug" varchar(100) NOT NULL UNIQUE,
  "RowCount" integer NOT NULL,
  "SeatsPerRow" integer NOT NULL,
  "SourceId" varchar(100) NOT NULL,
  "Confidence" integer NOT NULL,
  "CreatedAtUtc" timestamp with time zone NOT NULL
);
CREATE TABLE IF NOT EXISTS "SeatingZones" (
  "Id" uuid PRIMARY KEY,
  "AuditoriumId" uuid NOT NULL REFERENCES "CinemaAuditoriums"("Id") ON DELETE RESTRICT,
  "Code" varchar(20) NOT NULL,
  "Name" varchar(100) NOT NULL,
  "Category" varchar(20) NOT NULL,
  "SimulatedPrice" numeric(8,2) NOT NULL,
  "SourceId" varchar(100) NOT NULL,
  "Confidence" integer NOT NULL,
  UNIQUE ("AuditoriumId","Code")
);
CREATE TABLE IF NOT EXISTS "CinemaSeats" (
  "Id" uuid PRIMARY KEY,
  "AuditoriumId" uuid NOT NULL REFERENCES "CinemaAuditoriums"("Id") ON DELETE RESTRICT,
  "SeatingZoneId" uuid NOT NULL REFERENCES "SeatingZones"("Id") ON DELETE RESTRICT,
  "RowNumber" integer NOT NULL,
  "SeatNumber" integer NOT NULL,
  "SeatCode" varchar(10) NOT NULL,
  "PositionX" double precision NOT NULL,
  "PositionY" double precision NOT NULL,
  "PositionZ" double precision NOT NULL,
  "SourceId" varchar(100) NOT NULL,
  "Confidence" integer NOT NULL,
  UNIQUE ("AuditoriumId","SeatCode"),
  UNIQUE ("AuditoriumId","RowNumber","SeatNumber")
);
CREATE TABLE IF NOT EXISTS "Movies" (
  "Id" uuid PRIMARY KEY,
  "Title" varchar(200) NOT NULL,
  "RuntimeMinutes" integer NOT NULL,
  "Rating" varchar(20) NOT NULL,
  "SourceId" varchar(100) NOT NULL,
  "Confidence" integer NOT NULL,
  "CreatedAtUtc" timestamp with time zone NOT NULL
);
CREATE TABLE IF NOT EXISTS "MovieScreenings" (
  "Id" uuid PRIMARY KEY,
  "MovieId" uuid NOT NULL REFERENCES "Movies"("Id") ON DELETE RESTRICT,
  "AuditoriumId" uuid NOT NULL REFERENCES "CinemaAuditoriums"("Id") ON DELETE RESTRICT,
  "StartsAtUtc" timestamp with time zone NOT NULL,
  "Format" varchar(40) NOT NULL,
  "IsSimulated" boolean NOT NULL,
  "SourceId" varchar(100) NOT NULL,
  "Confidence" integer NOT NULL
);
CREATE TABLE IF NOT EXISTS "CinemaTickets" (
  "Id" uuid PRIMARY KEY,
  "MovieScreeningId" uuid NOT NULL REFERENCES "MovieScreenings"("Id") ON DELETE CASCADE,
  "CinemaSeatId" uuid NOT NULL REFERENCES "CinemaSeats"("Id") ON DELETE RESTRICT,
  "Price" numeric(8,2) NOT NULL,
  "Currency" varchar(3) NOT NULL,
  "IsSimulated" boolean NOT NULL,
  "Availability" varchar(30) NOT NULL,
  "SourceId" varchar(100) NOT NULL,
  "ObservedAtUtc" timestamp with time zone NOT NULL,
  "Confidence" integer NOT NULL,
  UNIQUE ("MovieScreeningId","CinemaSeatId")
);
