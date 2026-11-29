using System.Net;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;
using SeatVision.Api.Controllers;
using SeatVision.Api.Data;
using Xunit;

namespace SeatVision.Api.Tests;

public class HealthControllerTests
{
    private readonly SeatVisionDbContext _dbContext;
    private readonly ILogger<HealthController> _logger;

    public HealthControllerTests()
    {
        var options = new DbContextOptionsBuilder<SeatVisionDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        _dbContext = new SeatVisionDbContext(options);
        var loggerMock = new Mock<ILogger<HealthController>>();
        _logger = loggerMock.Object;
    }

    [Fact]
    public async Task GetHealth_ReturnsOk_WithHealthyStatus()
    {
        // Arrange
        var controller = new HealthController(_dbContext, _logger);

        // Act
        var result = await controller.GetHealth(CancellationToken.None);

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(result);
        Assert.Equal(200, okResult.StatusCode);
        Assert.NotNull(okResult.Value);
    }

    [Fact]
    public void GetLive_ReturnsOk_WithLiveStatus()
    {
        // Arrange
        var controller = new HealthController(_dbContext, _logger);

        // Act
        var result = controller.GetLive();

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(result);
        Assert.Equal(200, okResult.StatusCode);
    }
}
