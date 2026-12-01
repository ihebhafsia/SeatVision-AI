using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SeatVision.Api.Data;

namespace SeatVision.Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class HealthController : ControllerBase
{
    private readonly SeatVisionDbContext _dbContext;
    private readonly ILogger<HealthController> _logger;

    public HealthController(SeatVisionDbContext dbContext, ILogger<HealthController> logger)
    {
        _dbContext = dbContext;
        _logger = logger;
    }

    /// <summary>
    /// Basic liveness check.
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetHealth(CancellationToken cancellationToken)
    {
        bool dbHealthy = false;
        string dbStatus = "unreachable";

        try
        {
            dbHealthy = await _dbContext.Database.CanConnectAsync(cancellationToken);
            dbStatus = dbHealthy ? "connected" : "disconnected";
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Database connection check failed during health poll.");
            dbStatus = "error";
        }

        var response = new
        {
            service = "CineVision.Api",
            version = "0.1.0",
            status = "healthy",
            timestamp = DateTime.UtcNow.ToString("o"),
            environment = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Production",
            database = dbStatus
        };

        return Ok(response);
    }

    /// <summary>
    /// Kubernetes/Docker liveness probe.
    /// </summary>
    [HttpGet("/health/live")]
    public IActionResult GetLive()
    {
        return Ok(new { status = "live", timestamp = DateTime.UtcNow });
    }

    /// <summary>
    /// Kubernetes/Docker readiness probe.
    /// </summary>
    [HttpGet("/health/ready")]
    public async Task<IActionResult> GetReady(CancellationToken cancellationToken)
    {
        try
        {
            var canConnect = await _dbContext.Database.CanConnectAsync(cancellationToken);
            if (canConnect)
            {
                return Ok(new { status = "ready", timestamp = DateTime.UtcNow });
            }
            return StatusCode(503, new { status = "not_ready", reason = "database_unreachable" });
        }
        catch (Exception ex)
        {
            return StatusCode(503, new { status = "not_ready", reason = ex.Message });
        }
    }
}
