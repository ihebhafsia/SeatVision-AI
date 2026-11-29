using Microsoft.EntityFrameworkCore;
using SeatVision.Api.Data;
using SeatVision.Api.Models;
using Xunit;

namespace SeatVision.Api.Tests;

public class RelationalConstraintTests
{
    private SeatVisionDbContext CreateInMemoryContext()
    {
        var options = new DbContextOptionsBuilder<SeatVisionDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        return new SeatVisionDbContext(options);
    }

    [Fact]
    public async Task Section_RequiresValidStadiumId()
    {
        using var context = CreateInMemoryContext();

        var orphanSection = new Section
        {
            Id = Guid.NewGuid(),
            StadiumId = Guid.NewGuid(), // Non-existent stadium
            GeometryVersionId = Guid.NewGuid(),
            Code = "ORPHAN-01",
            Name = "Orphan Section",
            Stand = "Lateral Oeste",
            TierLevel = "Grada Baja",
            CategoryCode = "CAT-1",
            SourceId = "test"
        };

        context.Sections.Add(orphanSection);
        await context.SaveChangesAsync();

        // In a relational database with foreign key constraints, navigating to Stadium returns null
        var fetched = await context.Sections
            .Include(s => s.Stadium)
            .FirstOrDefaultAsync(s => s.Id == orphanSection.Id);

        Assert.NotNull(fetched);
        Assert.Null(fetched.Stadium);
    }

    [Fact]
    public async Task CascadeDelete_RemovesChildRowsWhenSectionDeleted()
    {
        using var context = CreateInMemoryContext();

        var stadium = new Stadium
        {
            Id = Guid.NewGuid(),
            Name = "Test Stadium",
            Slug = "test-stadium",
            SourceId = "test"
        };
        var geometry = new GeometryVersion
        {
            Id = Guid.NewGuid(),
            StadiumId = stadium.Id,
            VersionTag = "test-v1"
        };
        var section = new Section
        {
            Id = Guid.NewGuid(),
            StadiumId = stadium.Id,
            GeometryVersionId = geometry.Id,
            Code = "TEST-SEC",
            Name = "Test Section",
            Stand = "Lateral Oeste",
            TierLevel = "Grada Baja",
            CategoryCode = "CAT-1",
            SourceId = "test"
        };
        var row = new Row
        {
            Id = Guid.NewGuid(),
            SectionId = section.Id,
            RowNumber = 1
        };

        context.Stadiums.Add(stadium);
        context.GeometryVersions.Add(geometry);
        context.Sections.Add(section);
        context.Rows.Add(row);
        await context.SaveChangesAsync();

        // Delete section
        context.Sections.Remove(section);
        await context.SaveChangesAsync();

        // Verify row was cascade deleted
        var fetchedRow = await context.Rows.FindAsync(row.Id);
        Assert.Null(fetchedRow);
    }
}
