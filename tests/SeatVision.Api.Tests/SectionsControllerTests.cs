using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;
using SeatVision.Api.Controllers;
using SeatVision.Api.Data;
using SeatVision.Api.Models;
using Xunit;

namespace SeatVision.Api.Tests;

public class SectionsControllerTests
{
    private SeatVisionDbContext CreateContextWithSeededData()
    {
        var options = new DbContextOptionsBuilder<SeatVisionDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        var context = new SeatVisionDbContext(options);
        DatabaseSeeder.SeedAsync(context).GetAwaiter().GetResult();
        return context;
    }

    [Fact]
    public async Task GetSections_FilterByStand_ReturnsMatchingSections()
    {
        using var context = CreateContextWithSeededData();
        var logger = new Mock<ILogger<SectionsController>>().Object;
        var controller = new SectionsController(context, logger);

        var filter = new PaginationFilter { Page = 1, PageSize = 50 };
        var result = await controller.GetSections("santiago-bernabeu", filter, stand: "Lateral Oeste", cancellationToken: CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var response = Assert.IsType<PagedResponse<SectionDto>>(okResult.Value);
        Assert.NotEmpty(response.Items);
        Assert.All(response.Items, s => Assert.Equal("Lateral Oeste", s.Stand));
    }

    [Fact]
    public async Task GetSections_FilterByTier_ReturnsMatchingSections()
    {
        using var context = CreateContextWithSeededData();
        var logger = new Mock<ILogger<SectionsController>>().Object;
        var controller = new SectionsController(context, logger);

        var filter = new PaginationFilter { Page = 1, PageSize = 50 };
        var result = await controller.GetSections("santiago-bernabeu", filter, tier: "Tribuna", cancellationToken: CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var response = Assert.IsType<PagedResponse<SectionDto>>(okResult.Value);
        Assert.NotEmpty(response.Items);
        Assert.All(response.Items, s => Assert.Equal("Tribuna", s.TierLevel));
    }

    [Fact]
    public async Task GetSection_ById_ReturnsDetailWithRowsAndViewpoints()
    {
        using var context = CreateContextWithSeededData();
        var logger = new Mock<ILogger<SectionsController>>().Object;
        var controller = new SectionsController(context, logger);

        var firstSection = await context.Sections.FirstAsync();
        var result = await controller.GetSection(firstSection.Id, CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var detail = Assert.IsType<SectionDetailDto>(okResult.Value);
        Assert.Equal(firstSection.Code, detail.Code);
        Assert.NotEmpty(detail.Rows);
        Assert.NotEmpty(detail.Viewpoints);
    }
}
