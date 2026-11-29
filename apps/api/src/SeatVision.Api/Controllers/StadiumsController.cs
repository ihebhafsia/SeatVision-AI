using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SeatVision.Api.Data;
using SeatVision.Api.Models;

namespace SeatVision.Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class StadiumsController : ControllerBase
{
    private readonly SeatVisionDbContext _context;
    private readonly ILogger<StadiumsController> _logger;

    public StadiumsController(SeatVisionDbContext context, ILogger<StadiumsController> logger)
    {
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Retrieve all configured stadiums with pagination.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(PagedResponse<StadiumDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetStadiums([FromQuery] PaginationFilter filter, CancellationToken cancellationToken)
    {
        var query = _context.Stadiums.AsNoTracking();
        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .OrderBy(s => s.Name)
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(s => new StadiumDto(
                s.Id,
                s.Name,
                s.Slug,
                s.OfficialCapacity,
                s.City,
                s.Country,
                s.CentroidLatitude,
                s.CentroidLongitude,
                s.PitchOrientationAzimuthDegrees,
                s.PitchLengthMeters,
                s.PitchWidthMeters,
                s.RenovationYear,
                s.SourceId,
                s.Confidence.ToString(),
                s.CreatedAtUtc
            ))
            .ToListAsync(cancellationToken);

        return Ok(new PagedResponse<StadiumDto>(items, totalCount, filter.Page, filter.PageSize));
    }

    /// <summary>
    /// Retrieve stadium details by ID or unique slug (e.g. 'santiago-bernabeu').
    /// </summary>
    [HttpGet("{idOrSlug}")]
    [ProducesResponseType(typeof(StadiumDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetStadium(string idOrSlug, CancellationToken cancellationToken)
    {
        var query = _context.Stadiums
            .Include(s => s.GeometryVersions.Where(g => g.IsActive))
            .AsNoTracking();

        Stadium? stadium;
        if (Guid.TryParse(idOrSlug, out var id))
        {
            stadium = await query.FirstOrDefaultAsync(s => s.Id == id, cancellationToken);
        }
        else
        {
            stadium = await query.FirstOrDefaultAsync(s => s.Slug.ToLower() == idOrSlug.ToLower(), cancellationToken);
        }

        if (stadium == null)
        {
            return NotFound(new ApiErrorResponse
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Stadium Not Found",
                Detail = $"No stadium found matching identifier '{idOrSlug}'.",
                Instance = HttpContext.Request.Path
            });
        }

        var activeGeometry = stadium.GeometryVersions.FirstOrDefault();
        var dto = new StadiumDetailDto(
            stadium.Id,
            stadium.Name,
            stadium.Slug,
            stadium.OfficialCapacity,
            stadium.City,
            stadium.Country,
            stadium.CentroidLatitude,
            stadium.CentroidLongitude,
            stadium.PitchOrientationAzimuthDegrees,
            stadium.PitchLengthMeters,
            stadium.PitchWidthMeters,
            stadium.RenovationYear,
            stadium.SourceId,
            stadium.Confidence.ToString(),
            activeGeometry != null ? new GeometryVersionDto(activeGeometry.Id, activeGeometry.VersionTag, activeGeometry.Description, activeGeometry.MeshUri, activeGeometry.Confidence.ToString()) : null,
            stadium.CreatedAtUtc
        );

        return Ok(dto);
    }

    /// <summary>
    /// Retrieve geometry versions for a given stadium.
    /// </summary>
    [HttpGet("{idOrSlug}/geometry")]
    [ProducesResponseType(typeof(IEnumerable<GeometryVersionDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetStadiumGeometry(string idOrSlug, CancellationToken cancellationToken)
    {
        bool isGuid = Guid.TryParse(idOrSlug, out var id);
        var stadiumExists = await _context.Stadiums
            .AnyAsync(s => isGuid ? s.Id == id : s.Slug.ToLower() == idOrSlug.ToLower(), cancellationToken);

        if (!stadiumExists)
        {
            return NotFound(new ApiErrorResponse
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Stadium Not Found",
                Detail = $"No stadium found matching identifier '{idOrSlug}'.",
                Instance = HttpContext.Request.Path
            });
        }

        var versions = await _context.GeometryVersions
            .Where(g => isGuid ? g.StadiumId == id : g.Stadium!.Slug.ToLower() == idOrSlug.ToLower())
            .OrderByDescending(g => g.IsActive)
            .ThenByDescending(g => g.CreatedAtUtc)
            .Select(g => new GeometryVersionDto(
                g.Id,
                g.VersionTag,
                g.Description,
                g.MeshUri,
                g.Confidence.ToString()
            ))
            .ToListAsync(cancellationToken);

        return Ok(versions);
    }
}

public record StadiumDto(
    Guid Id,
    string Name,
    string Slug,
    int OfficialCapacity,
    string City,
    string Country,
    double CentroidLatitude,
    double CentroidLongitude,
    double PitchOrientationAzimuthDegrees,
    double PitchLengthMeters,
    double PitchWidthMeters,
    int RenovationYear,
    string SourceId,
    string Confidence,
    DateTime CreatedAtUtc
);

public record StadiumDetailDto(
    Guid Id,
    string Name,
    string Slug,
    int OfficialCapacity,
    string City,
    string Country,
    double CentroidLatitude,
    double CentroidLongitude,
    double PitchOrientationAzimuthDegrees,
    double PitchLengthMeters,
    double PitchWidthMeters,
    int RenovationYear,
    string SourceId,
    string Confidence,
    GeometryVersionDto? ActiveGeometry,
    DateTime CreatedAtUtc
);

public record GeometryVersionDto(
    Guid Id,
    string VersionTag,
    string Description,
    string MeshUri,
    string Confidence
);
