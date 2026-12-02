using Microsoft.EntityFrameworkCore;
using SeatVision.Api.Data;
using Xunit;

namespace SeatVision.Api.Tests;

public class CinemaSeederTests
{
    [Fact]
    public async Task SeedAsync_CreatesOneDemoAuditoriumWith150Seats()
    {
        var options = new DbContextOptionsBuilder<SeatVisionDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        await using var context = new SeatVisionDbContext(options);

        await CinemaSeeder.SeedAsync(context);

        var auditorium = await context.CinemaAuditoriums.SingleAsync(a => a.Slug == "demo-auditorium");
        Assert.Equal(10, auditorium.RowCount);
        Assert.Equal(15, auditorium.SeatsPerRow);
        Assert.Equal(150, await context.CinemaSeats.CountAsync());
        Assert.Equal(450, await context.CinemaTickets.CountAsync());
        Assert.Equal(3, await context.SeatingZones.CountAsync());
        Assert.Equal(3, await context.Movies.CountAsync());
        Assert.Equal(3, await context.MovieScreenings.CountAsync());
    }

    [Fact]
    public async Task SeedAsync_IsRepeatable()
    {
        var options = new DbContextOptionsBuilder<SeatVisionDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        await using var context = new SeatVisionDbContext(options);

        await CinemaSeeder.SeedAsync(context);
        await CinemaSeeder.SeedAsync(context);

        Assert.Single(await context.CinemaAuditoriums.ToListAsync());
        Assert.Equal(150, await context.CinemaSeats.CountAsync());
        Assert.Equal(3, await context.Movies.CountAsync());
        Assert.Equal(3, await context.MovieScreenings.CountAsync());
        Assert.Equal(450, await context.CinemaTickets.CountAsync());
    }
}
