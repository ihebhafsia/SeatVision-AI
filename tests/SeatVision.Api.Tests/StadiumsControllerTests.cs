using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;
using SeatVision.Api.Controllers;
using SeatVision.Api.Data;
using SeatVision.Api.Models;
using Xunit;

namespace SeatVision.Api.Tests;

public class StadiumsControllerTests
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
    public async Task GetStadiums_ReturnsPagedList()
    {
        using var context = CreateContextWithSeededData();
        var logger = new Mock<ILogger<StadiumsController>>().Object;
        var controller = new StadiumsController(context, logger);

        var filter = new PaginationFilter { Page = 1, PageSize = 10 };
        var result = await controller.GetStadiums(filter, CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var response = Assert.IsType<PagedResponse<StadiumDto>>(okResult.Value);
        Assert.True(response.TotalCount >= 1);
        Assert.Contains(response.Items, s => s.Slug == "santiago-bernabeu");
    }

    [Fact]
    public async Task GetStadium_BySlug_ReturnsSantiagoBernabeuWithActiveGeometry()
    {
        using var context = CreateContextWithSeededData();
        var logger = new Mock<ILogger<StadiumsController>>().Object;
        var controller = new StadiumsController(context, logger);

        var result = await controller.GetStadium("santiago-bernabeu", CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var dto = Assert.IsType<StadiumDetailDto>(okResult.Value);
        Assert.Equal("Estadio Santiago Bernabéu", dto.Name);
        Assert.Equal(84744, dto.OfficialCapacity);
        Assert.NotNull(dto.ActiveGeometry);
        Assert.Equal("2024.1-procedural", dto.ActiveGeometry.VersionTag);
    }

    [Fact]
    public async Task GetStadium_UnknownSlug_ReturnsNotFound()
    {
        using var context = CreateContextWithSeededData();
        var logger = new Mock<ILogger<StadiumsController>>().Object;
        var controller = new StadiumsController(context, logger);

        var result = await controller.GetStadium("non-existent-stadium", CancellationToken.None);

        var notFoundResult = Assert.IsType<NotFoundObjectResult>(result);
        var error = Assert.IsType<ApiErrorResponse>(notFoundResult.Value);
        Assert.Equal(404, error.Status);
    }
}
