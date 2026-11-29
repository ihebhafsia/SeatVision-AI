using Microsoft.EntityFrameworkCore;
using SeatVision.Api.Models;

namespace SeatVision.Api.Data;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(SeatVisionDbContext context)
    {
        // 1. Check idempotency: Return immediately if stadium already seeded
        if (await context.Stadiums.AnyAsync(s => s.Slug == "santiago-bernabeu"))
        {
            return;
        }

        // 2. Create Estadio Santiago Bernabéu
        var stadium = new Stadium
        {
            Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
            Name = "Estadio Santiago Bernabéu",
            Slug = "santiago-bernabeu",
            OfficialCapacity = 84744,
            City = "Madrid",
            Country = "Spain",
            CentroidLatitude = 40.453054,
            CentroidLongitude = -3.688344,
            PitchOrientationAzimuthDegrees = 13.0,
            PitchLengthMeters = 105.0,
            PitchWidthMeters = 68.0,
            RenovationYear = 2024,
            SourceId = "openstreetmap-bernabeu",
            Confidence = DataConfidence.Verified,
            CreatedAtUtc = DateTime.UtcNow
        };
        context.Stadiums.Add(stadium);

        // 3. Create Geometry Version
        var geometryVersion = new GeometryVersion
        {
            Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
            StadiumId = stadium.Id,
            VersionTag = "2024.1-procedural",
            Description = "Post-2024 parametric procedural stadium mesh featuring retractable roof, 360 halo scoreboard, and reconfigured bowl rakes.",
            MeshUri = "/assets/stadium/bernabeu-2024-v1.glb",
            IsActive = true,
            Confidence = DataConfidence.Estimated,
            CreatedAtUtc = DateTime.UtcNow
        };
        context.GeometryVersions.Add(geometryVersion);

        // 4. Stand & Tier definitions representing all sectors of the Bernabéu
        var sectionDefinitions = new[]
        {
            // Lateral Oeste (Paseo de la Castellana)
            new { Code = "SEC-101", Name = "Grada Baja Lateral Oeste", Stand = "Lateral Oeste", Tier = "Grada Baja", Gate = "Puerta 3", Vomitorio = "Vomitorio 101", Cat = "CAT-1", Rake = 22.0, X = 0.0, Y = 2.5, Z = -42.0, Capacity = 1450 },
            new { Code = "SEC-102", Name = "Grada Alta Lateral Oeste", Stand = "Lateral Oeste", Tier = "Grada Alta", Gate = "Puerta 5", Vomitorio = "Vomitorio 102", Cat = "CAT-1", Rake = 24.0, X = 0.0, Y = 5.5, Z = -48.0, Capacity = 1600 },
            new { Code = "SEC-201", Name = "Tribuna Lateral Oeste", Stand = "Lateral Oeste", Tier = "Tribuna", Gate = "Puerta 7", Vomitorio = "Vomitorio 201", Cat = "CAT-1", Rake = 27.0, X = 0.0, Y = 9.2, Z = -52.0, Capacity = 1850 },
            new { Code = "SEC-301", Name = "1º Anfiteatro Lateral Oeste", Stand = "Lateral Oeste", Tier = "1º Anfiteatro", Gate = "Puerta 11", Vomitorio = "Vomitorio 301", Cat = "CAT-1", Rake = 30.0, X = 0.0, Y = 14.5, Z = -56.0, Capacity = 2100 },
            new { Code = "SEC-401", Name = "2º Anfiteatro Lateral Oeste", Stand = "Lateral Oeste", Tier = "2º Anfiteatro", Gate = "Puerta 15", Vomitorio = "Vomitorio 401", Cat = "CAT-2", Rake = 32.0, X = 0.0, Y = 21.0, Z = -60.0, Capacity = 2300 },
            new { Code = "SEC-501", Name = "3º Anfiteatro Lateral Oeste", Stand = "Lateral Oeste", Tier = "3º Anfiteatro", Gate = "Puerta 21", Vomitorio = "Vomitorio 501", Cat = "CAT-3", Rake = 34.0, X = 0.0, Y = 28.5, Z = -64.0, Capacity = 2600 },
            new { Code = "SEC-601", Name = "4º Anfiteatro Lateral Oeste", Stand = "Lateral Oeste", Tier = "4º Anfiteatro", Gate = "Puerta 27", Vomitorio = "Vomitorio 601", Cat = "CAT-4", Rake = 37.0, X = 0.0, Y = 36.0, Z = -68.0, Capacity = 2900 },

            // Lateral Este (Calle Padre Damián)
            new { Code = "SEC-103", Name = "Grada Baja Lateral Este", Stand = "Lateral Este", Tier = "Grada Baja", Gate = "Puerta 42", Vomitorio = "Vomitorio 103", Cat = "CAT-1", Rake = 22.0, X = 0.0, Y = 2.5, Z = 42.0, Capacity = 1450 },
            new { Code = "SEC-202", Name = "Tribuna Lateral Este", Stand = "Lateral Este", Tier = "Tribuna", Gate = "Puerta 46", Vomitorio = "Vomitorio 202", Cat = "CAT-1", Rake = 27.0, X = 0.0, Y = 9.2, Z = 52.0, Capacity = 1850 },
            new { Code = "SEC-302", Name = "1º Anfiteatro Lateral Este", Stand = "Lateral Este", Tier = "1º Anfiteatro", Gate = "Puerta 50", Vomitorio = "Vomitorio 302", Cat = "CAT-1", Rake = 30.0, X = 0.0, Y = 14.5, Z = 56.0, Capacity = 2100 },
            new { Code = "SEC-402", Name = "2º Anfiteatro Lateral Este", Stand = "Lateral Este", Tier = "2º Anfiteatro", Gate = "Puerta 54", Vomitorio = "Vomitorio 402", Cat = "CAT-2", Rake = 32.0, X = 0.0, Y = 21.0, Z = 60.0, Capacity = 2300 },
            new { Code = "SEC-502", Name = "3º Anfiteatro Lateral Este", Stand = "Lateral Este", Tier = "3º Anfiteatro", Gate = "Puerta 58", Vomitorio = "Vomitorio 502", Cat = "CAT-3", Rake = 34.0, X = 0.0, Y = 28.5, Z = 64.0, Capacity = 2600 },
            new { Code = "SEC-602", Name = "4º Anfiteatro Lateral Este", Stand = "Lateral Este", Tier = "4º Anfiteatro", Gate = "Puerta 62", Vomitorio = "Vomitorio 602", Cat = "CAT-4", Rake = 37.0, X = 0.0, Y = 36.0, Z = 68.0, Capacity = 2900 },

            // Fondo Norte (Calle Rafael Salgado)
            new { Code = "SEC-104", Name = "Grada Baja Fondo Norte", Stand = "Fondo Norte", Tier = "Grada Baja", Gate = "Puerta 22", Vomitorio = "Vomitorio 104", Cat = "CAT-2", Rake = 22.0, X = 60.0, Y = 2.5, Z = 0.0, Capacity = 1500 },
            new { Code = "SEC-203", Name = "Tribuna Fondo Norte", Stand = "Fondo Norte", Tier = "Tribuna", Gate = "Puerta 24", Vomitorio = "Vomitorio 203", Cat = "CAT-2", Rake = 27.0, X = 66.0, Y = 9.2, Z = 0.0, Capacity = 1750 },
            new { Code = "SEC-303", Name = "1º Anfiteatro Fondo Norte", Stand = "Fondo Norte", Tier = "1º Anfiteatro", Gate = "Puerta 28", Vomitorio = "Vomitorio 303", Cat = "CAT-2", Rake = 30.0, X = 71.0, Y = 14.5, Z = 0.0, Capacity = 2000 },
            new { Code = "SEC-403", Name = "2º Anfiteatro Fondo Norte", Stand = "Fondo Norte", Tier = "2º Anfiteatro", Gate = "Puerta 32", Vomitorio = "Vomitorio 403", Cat = "CAT-3", Rake = 33.0, X = 76.0, Y = 21.0, Z = 0.0, Capacity = 2250 },
            new { Code = "SEC-503", Name = "3º Anfiteatro Fondo Norte", Stand = "Fondo Norte", Tier = "3º Anfiteatro", Gate = "Puerta 36", Vomitorio = "Vomitorio 503", Cat = "CAT-3", Rake = 35.0, X = 81.0, Y = 28.5, Z = 0.0, Capacity = 2500 },
            new { Code = "SEC-603", Name = "4º Anfiteatro Fondo Norte", Stand = "Fondo Norte", Tier = "4º Anfiteatro", Gate = "Puerta 40", Vomitorio = "Vomitorio 603", Cat = "CAT-4", Rake = 38.0, X = 86.0, Y = 36.0, Z = 0.0, Capacity = 2800 },

            // Fondo Sur (Avenida Concha Espina / Grada Fans)
            new { Code = "SEC-105", Name = "Grada Baja Fondo Sur (Grada Fans)", Stand = "Fondo Sur", Tier = "Grada Baja", Gate = "Puerta 12", Vomitorio = "Vomitorio 105", Cat = "CAT-2", Rake = 22.0, X = -60.0, Y = 2.5, Z = 0.0, Capacity = 1500 },
            new { Code = "SEC-204", Name = "Tribuna Fondo Sur", Stand = "Fondo Sur", Tier = "Tribuna", Gate = "Puerta 14", Vomitorio = "Vomitorio 204", Cat = "CAT-2", Rake = 27.0, X = -66.0, Y = 9.2, Z = 0.0, Capacity = 1750 },
            new { Code = "SEC-304", Name = "1º Anfiteatro Fondo Sur", Stand = "Fondo Sur", Tier = "1º Anfiteatro", Gate = "Puerta 16", Vomitorio = "Vomitorio 304", Cat = "CAT-2", Rake = 30.0, X = -71.0, Y = 14.5, Z = 0.0, Capacity = 2000 },
            new { Code = "SEC-404", Name = "2º Anfiteatro Fondo Sur", Stand = "Fondo Sur", Tier = "2º Anfiteatro", Gate = "Puerta 18", Vomitorio = "Vomitorio 404", Cat = "CAT-3", Rake = 33.0, X = -76.0, Y = 21.0, Z = 0.0, Capacity = 2250 },
            new { Code = "SEC-504", Name = "3º Anfiteatro Fondo Sur", Stand = "Fondo Sur", Tier = "3º Anfiteatro", Gate = "Puerta 20", Vomitorio = "Vomitorio 504", Cat = "CAT-3", Rake = 35.0, X = -81.0, Y = 28.5, Z = 0.0, Capacity = 2500 },
            new { Code = "SEC-604", Name = "4º Anfiteatro Fondo Sur", Stand = "Fondo Sur", Tier = "4º Anfiteatro", Gate = "Puerta 26", Vomitorio = "Vomitorio 604", Cat = "CAT-4", Rake = 38.0, X = -86.0, Y = 36.0, Z = 0.0, Capacity = 2800 },
        };

        foreach (var def in sectionDefinitions)
        {
            var sectionId = Guid.NewGuid();
            var section = new Section
            {
                Id = sectionId,
                StadiumId = stadium.Id,
                GeometryVersionId = geometryVersion.Id,
                Code = def.Code,
                Name = def.Name,
                Stand = def.Stand,
                TierLevel = def.Tier,
                Gate = def.Gate,
                Vomitorio = def.Vomitorio,
                Capacity = def.Capacity,
                CategoryCode = def.Cat,
                BaseRakeDegrees = def.Rake,
                CentroidX = def.X,
                CentroidY = def.Y,
                CentroidZ = def.Z,
                SourceId = "real-madrid-access-map",
                Confidence = DataConfidence.Estimated,
                CreatedAtUtc = DateTime.UtcNow
            };
            context.Sections.Add(section);

            // Generate sample rows for the section (Rows 1 to 5)
            for (int r = 1; r <= 5; r++)
            {
                var rowId = Guid.NewGuid();
                double rowElevation = def.Y + (r - 1) * 0.35;
                double distanceToPitch = Math.Sqrt(def.X * def.X + def.Z * def.Z) + (r - 1) * 0.80;
                double riser = 0.35;
                double tread = 0.80;
                double eyeOffset = 0.12; // R = 120mm

                // UEFA C-Value Calculation: C = D*(N+R)/(D+T) - R (converted to mm)
                double cValueMm = ((distanceToPitch * (riser + eyeOffset)) / (distanceToPitch + tread) - eyeOffset) * 1000.0;
                string quality = cValueMm >= 120 ? "Optimal" : (cValueMm >= 90 ? "Good" : (cValueMm >= 60 ? "Acceptable" : "Obstructed"));

                var row = new Row
                {
                    Id = rowId,
                    SectionId = sectionId,
                    RowNumber = r,
                    ElevationMeters = Math.Round(rowElevation, 2),
                    DistanceToPitchMeters = Math.Round(distanceToPitch, 2),
                    RiserHeightMeters = riser,
                    TreadDepthMeters = tread,
                    Capacity = 30,
                    Confidence = DataConfidence.Estimated
                };
                context.Rows.Add(row);

                // Add sample representative seats (Seats 1, 15, 30)
                int[] sampleSeats = { 1, 15, 30 };
                foreach (var seatNum in sampleSeats)
                {
                    var seatId = Guid.NewGuid();
                    double lateralOffset = (seatNum - 15) * 0.50; // 50cm seat spacing
                    double seatX = def.Stand.Contains("Lateral") ? def.X + lateralOffset : def.X;
                    double seatZ = def.Stand.Contains("Fondo") ? def.Z + lateralOffset : def.Z;

                    var seat = new Seat
                    {
                        Id = seatId,
                        RowId = rowId,
                        SectionId = sectionId,
                        SeatNumber = seatNum,
                        LocalX = Math.Round(seatX, 2),
                        LocalY = Math.Round(rowElevation + 0.45, 2), // 45cm chair height
                        LocalZ = Math.Round(seatZ, 2),
                        IsWheelchairAccessible = (r == 1 && seatNum == 1),
                        Confidence = DataConfidence.Estimated
                    };
                    context.Seats.Add(seat);
                }

                // Add representative viewpoint for Row 3 of each section
                if (r == 3)
                {
                    double eyeHeightSeated = 1.20; // 1.2m eye height above row floor
                    var viewpoint = new Viewpoint
                    {
                        Id = Guid.NewGuid(),
                        SectionId = sectionId,
                        RowId = rowId,
                        EyeX = Math.Round(def.X, 2),
                        EyeY = Math.Round(rowElevation + eyeHeightSeated, 2),
                        EyeZ = Math.Round(def.Z, 2),
                        TargetPitchX = 0.0,
                        TargetPitchY = 0.0,
                        TargetPitchZ = 0.0,
                        CalculatedCValueMm = Math.Round(cValueMm, 1),
                        QualityRating = quality,
                        VolumetricCoveragePercent = def.Tier.Contains("4º") ? 92.5 : 98.0,
                        Confidence = DataConfidence.Estimated,
                        CreatedAtUtc = DateTime.UtcNow
                    };
                    context.Viewpoints.Add(viewpoint);
                }
            }
        }

        await context.SaveChangesAsync();
    }
}
