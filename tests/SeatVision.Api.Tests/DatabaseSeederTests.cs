using Microsoft.EntityFrameworkCore;
using SeatVision.Api.Data;
using Xunit;

namespace SeatVision.Api.Tests;

public class DatabaseSeederTests
{
    private SeatVisionDbContext CreateInMemoryContext()
    {
        var options = new DbContextOptionsBuilder<SeatVisionDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        return new SeatVisionDbContext(options);
    }

    [Fact]
    public async Task SeedAsync_PopulatesStadiumAndAllSectors()
    {
        using var context = CreateInMemoryContext();

        await DatabaseSeeder.SeedAsync(context);

        // Verify Stadium
        var stadium = await context.Stadiums.FirstOrDefaultAsync(s => s.Slug == "santiago-bernabeu");
        Assert.NotNull(stadium);
        Assert.Equal("Estadio Santiago Bernabéu", stadium.Name);
        Assert.Equal(84744, stadium.OfficialCapacity);
        Assert.Equal(105.0, stadium.PitchLengthMeters);
        Assert.Equal(68.0, stadium.PitchWidthMeters);

        // Verify Geometry Version
        var geometry = await context.GeometryVersions.FirstOrDefaultAsync(g => g.StadiumId == stadium.Id);
        Assert.NotNull(geometry);
        Assert.Equal("2024.1-procedural", geometry.VersionTag);
        Assert.True(geometry.IsActive);

        // Verify Sections across all 4 stands
        var sections = await context.Sections.Where(s => s.StadiumId == stadium.Id).ToListAsync();
        Assert.True(sections.Count >= 24);
        Assert.Contains(sections, s => s.Stand == "Lateral Oeste");
        Assert.Contains(sections, s => s.Stand == "Lateral Este");
        Assert.Contains(sections, s => s.Stand == "Fondo Norte");
        Assert.Contains(sections, s => s.Stand == "Fondo Sur");

        // Verify Rows, Seats, and Viewpoints
        var rows = await context.Rows.ToListAsync();
        Assert.NotEmpty(rows);

        var seats = await context.Seats.ToListAsync();
        Assert.NotEmpty(seats);

        var viewpoints = await context.Viewpoints.ToListAsync();
        Assert.NotEmpty(viewpoints);
        Assert.All(viewpoints, v => Assert.True(v.CalculatedCValueMm > 0));
    }

    [Fact]
    public async Task SeedAsync_IsRepeatableAndIdempotent()
    {
        using var context = CreateInMemoryContext();

        // First execution
        await DatabaseSeeder.SeedAsync(context);
        var initialSectionCount = await context.Sections.CountAsync();

        // Second execution should do nothing
        await DatabaseSeeder.SeedAsync(context);
        var secondSectionCount = await context.Sections.CountAsync();

        Assert.Equal(initialSectionCount, secondSectionCount);
    }
}
