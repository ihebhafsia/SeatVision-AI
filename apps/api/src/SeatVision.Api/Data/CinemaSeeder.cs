using Microsoft.EntityFrameworkCore;

namespace SeatVision.Api.Data;

public static class CinemaSeeder
{
    private const string SourceId = "cinevision-procedural-demo";

    public static async Task SeedAsync(SeatVisionDbContext context)
    {
        var existingAuditorium = await context.CinemaAuditoriums
            .FirstOrDefaultAsync(auditorium => auditorium.Slug == "demo-auditorium");
        if (existingAuditorium != null)
        {
            await SeedAdditionalDemoMoviesAsync(context, existingAuditorium);
            return;
        }

        var auditorium = new Models.CinemaAuditorium
        {
            Name = "CineVision Demo Auditorium",
            Slug = "demo-auditorium",
            RowCount = 10,
            SeatsPerRow = 15,
            SourceId = SourceId,
            Confidence = Models.DataConfidence.Demo
        };
        var zones = new[]
        {
            new Models.SeatingZone { AuditoriumId = auditorium.Id, Code = "VIP", Name = "VIP", Category = "VIP", SimulatedPrice = 21m, SourceId = SourceId },
            new Models.SeatingZone { AuditoriumId = auditorium.Id, Code = "PREMIUM", Name = "Premium", Category = "Premium", SimulatedPrice = 15m, SourceId = SourceId },
            new Models.SeatingZone { AuditoriumId = auditorium.Id, Code = "STANDARD", Name = "Standard", Category = "Standard", SimulatedPrice = 11m, SourceId = SourceId }
        };
        var zoneByCategory = zones.ToDictionary(z => z.Category);
        var seats = new List<Models.CinemaSeat>(150);

        for (var row = 1; row <= 10; row++)
        {
            var category = row <= 2 ? "VIP" : row <= 5 ? "Premium" : "Standard";
            var zone = zoneByCategory[category];
            for (var number = 1; number <= 15; number++)
            {
                var aisleOffset = (number > 5 ? 0.55 : 0) + (number > 10 ? 0.55 : 0);
                seats.Add(new Models.CinemaSeat
                {
                    AuditoriumId = auditorium.Id,
                    SeatingZoneId = zone.Id,
                    RowNumber = row,
                    SeatNumber = number,
                    SeatCode = $"{(char)('A' + row - 1)}-{number:D2}",
                    PositionX = (number - 8) * 0.82 + aisleOffset,
                    PositionY = 0.45 + (row - 1) * 0.32,
                    PositionZ = 1 + (row - 1) * 0.92,
                    SourceId = SourceId,
                    Confidence = Models.DataConfidence.Demo
                });
            }
        }

        var movie = new Models.Movie
        {
            Title = "CineVision Sample Feature",
            RuntimeMinutes = 102,
            Rating = "Demo",
            SourceId = SourceId,
            Confidence = Models.DataConfidence.Demo
        };
        var screening = new Models.MovieScreening
        {
            MovieId = movie.Id,
            AuditoriumId = auditorium.Id,
            StartsAtUtc = DateTime.UtcNow.Date.AddDays(1).AddHours(18),
            Format = "Standard",
            IsSimulated = true,
            SourceId = SourceId,
            Confidence = Models.DataConfidence.Demo
        };

        context.CinemaAuditoriums.Add(auditorium);
        context.SeatingZones.AddRange(zones);
        context.CinemaSeats.AddRange(seats);
        context.Movies.Add(movie);
        context.MovieScreenings.Add(screening);
        await context.SaveChangesAsync();

        var zonePriceById = zones.ToDictionary(z => z.Id, z => z.SimulatedPrice);
        context.CinemaTickets.AddRange(seats.Select(seat => new Models.CinemaTicket
        {
            MovieScreeningId = screening.Id,
            CinemaSeatId = seat.Id,
            Price = zonePriceById[seat.SeatingZoneId],
            Currency = "EUR",
            IsSimulated = true,
            Availability = "Demo",
            SourceId = SourceId,
            Confidence = Models.DataConfidence.Demo
        }));
        await context.SaveChangesAsync();
        await SeedAdditionalDemoMoviesAsync(context, auditorium);
    }

    private static async Task SeedAdditionalDemoMoviesAsync(
        SeatVisionDbContext context,
        Models.CinemaAuditorium auditorium)
    {
        var demoMovies = new[]
        {
            (Title: "The Glass Horizon (Demo)", Runtime: 112, Rating: "PG-13 (Demo)", Format: "Premium Format (Demo)", Days: 2, Hour: 19, PriceAdjustment: 3m),
            (Title: "Midnight Metro (Demo)", Runtime: 96, Rating: "PG-13 (Demo)", Format: "Standard", Days: 3, Hour: 20, PriceAdjustment: 0m),
        };
        var seatingZones = await context.SeatingZones
            .Where(zone => zone.AuditoriumId == auditorium.Id)
            .ToDictionaryAsync(zone => zone.Id, zone => zone.SimulatedPrice);
        var seats = await context.CinemaSeats
            .Where(seat => seat.AuditoriumId == auditorium.Id)
            .ToListAsync();

        foreach (var demoMovie in demoMovies)
        {
            var exists = await context.Movies.AnyAsync(movie =>
                movie.SourceId == SourceId && movie.Title == demoMovie.Title);
            if (exists)
                continue;

            var movie = new Models.Movie
            {
                Title = demoMovie.Title,
                RuntimeMinutes = demoMovie.Runtime,
                Rating = demoMovie.Rating,
                SourceId = SourceId,
                Confidence = Models.DataConfidence.Demo
            };
            var screening = new Models.MovieScreening
            {
                MovieId = movie.Id,
                AuditoriumId = auditorium.Id,
                StartsAtUtc = DateTime.UtcNow.Date.AddDays(demoMovie.Days).AddHours(demoMovie.Hour),
                Format = demoMovie.Format,
                IsSimulated = true,
                SourceId = SourceId,
                Confidence = Models.DataConfidence.Demo
            };

            context.Movies.Add(movie);
            context.MovieScreenings.Add(screening);
            context.CinemaTickets.AddRange(seats.Select(seat => new Models.CinemaTicket
            {
                MovieScreeningId = screening.Id,
                CinemaSeatId = seat.Id,
                Price = seatingZones[seat.SeatingZoneId] + demoMovie.PriceAdjustment,
                Currency = "EUR",
                IsSimulated = true,
                Availability = "Demo",
                SourceId = SourceId,
                Confidence = Models.DataConfidence.Demo
            }));
        }

        await context.SaveChangesAsync();
    }
}
