using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SeatVision.Api.Data;
using SeatVision.Api.Models;

namespace SeatVision.Api.Controllers;

[ApiController]
[Route("api/v1")]
public class SectionsController : ControllerBase
{
    private readonly SeatVisionDbContext _context;
    private readonly ILogger<SectionsController> _logger;

    public SectionsController(SeatVisionDbContext context, ILogger<SectionsController> logger)
    {
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Retrieve stadium sections with filtering (stand, tier, category) and pagination.
    /// </summary>
    [HttpGet("stadiums/{stadiumIdOrSlug}/sections")]
    [ProducesResponseType(typeof(PagedResponse<SectionDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetSections(
        string stadiumIdOrSlug,
        [FromQuery] PaginationFilter filter,
        [FromQuery] string? stand = null,
        [FromQuery] string? tier = null,
        [FromQuery] string? category = null,
        [FromQuery] string? search = null,
        CancellationToken cancellationToken = default)
    {
        bool isGuid = Guid.TryParse(stadiumIdOrSlug, out var stadiumId);
        var stadium = await _context.Stadiums
            .AsNoTracking()
            .FirstOrDefaultAsync(s => isGuid ? s.Id == stadiumId : s.Slug.ToLower() == stadiumIdOrSlug.ToLower(), cancellationToken);

        if (stadium == null)
        {
            return NotFound(new ApiErrorResponse
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Stadium Not Found",
                Detail = $"No stadium found matching identifier '{stadiumIdOrSlug}'.",
                Instance = HttpContext.Request.Path
            });
        }

        var query = _context.Sections
            .Where(s => s.StadiumId == stadium.Id)
            .AsNoTracking();

        if (!string.IsNullOrWhiteSpace(stand))
        {
            query = query.Where(s => s.Stand.ToLower() == stand.ToLower());
        }

        if (!string.IsNullOrWhiteSpace(tier))
        {
            query = query.Where(s => s.TierLevel.ToLower() == tier.ToLower());
        }

        if (!string.IsNullOrWhiteSpace(category))
        {
            query = query.Where(s => s.CategoryCode.ToLower() == category.ToLower());
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(s => s.Name.ToLower().Contains(search.ToLower()) || s.Code.ToLower().Contains(search.ToLower()));
        }

        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .OrderBy(s => s.Stand)
            .ThenBy(s => s.BaseRakeDegrees)
            .ThenBy(s => s.Code)
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(s => new SectionDto(
                s.Id,
                s.StadiumId,
                s.Code,
                s.Name,
                s.Stand,
                s.TierLevel,
                s.Gate,
                s.Vomitorio,
                s.Capacity,
                s.CategoryCode,
                s.BaseRakeDegrees,
                s.CentroidX,
                s.CentroidY,
                s.CentroidZ,
                s.SourceId,
                s.Confidence.ToString(),
                s.CreatedAtUtc
            ))
            .ToListAsync(cancellationToken);

        return Ok(new PagedResponse<SectionDto>(items, totalCount, filter.Page, filter.PageSize));
    }

    /// <summary>
    /// Retrieve single section detail including rows, seats summary, and viewpoint.
    /// </summary>
    [HttpGet("sections/{id:guid}")]
    [ProducesResponseType(typeof(SectionDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetSection(Guid id, CancellationToken cancellationToken)
    {
        var section = await _context.Sections
            .Include(s => s.Rows.OrderBy(r => r.RowNumber))
            .Include(s => s.Viewpoints)
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (section == null)
        {
            return NotFound(new ApiErrorResponse
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Section Not Found",
                Detail = $"No section found with ID '{id}'.",
                Instance = HttpContext.Request.Path
            });
        }

        var rows = section.Rows.Select(r => new RowDto(
            r.Id,
            r.RowNumber,
            r.ElevationMeters,
            r.DistanceToPitchMeters,
            r.RiserHeightMeters,
            r.TreadDepthMeters,
            r.Capacity,
            r.Confidence.ToString()
        )).ToList();

        var viewpoints = section.Viewpoints.Select(v => new ViewpointSummaryDto(
            v.Id,
            v.EyeX,
            v.EyeY,
            v.EyeZ,
            v.CalculatedCValueMm,
            v.QualityRating,
            v.VolumetricCoveragePercent,
            v.Confidence.ToString()
        )).ToList();

        var dto = new SectionDetailDto(
            section.Id,
            section.StadiumId,
            section.Code,
            section.Name,
            section.Stand,
            section.TierLevel,
            section.Gate,
            section.Vomitorio,
            section.Capacity,
            section.CategoryCode,
            section.BaseRakeDegrees,
            section.CentroidX,
            section.CentroidY,
            section.CentroidZ,
            section.SourceId,
            section.Confidence.ToString(),
            rows,
            viewpoints,
            section.CreatedAtUtc
        );

        return Ok(dto);
    }
}

public record SectionDto(
    Guid Id,
    Guid StadiumId,
    string Code,
    string Name,
    string Stand,
    string TierLevel,
    string Gate,
    string Vomitorio,
    int Capacity,
    string CategoryCode,
    double BaseRakeDegrees,
    double CentroidX,
    double CentroidY,
    double CentroidZ,
    string SourceId,
    string Confidence,
    DateTime CreatedAtUtc
);

public record SectionDetailDto(
    Guid Id,
    Guid StadiumId,
    string Code,
    string Name,
    string Stand,
    string TierLevel,
    string Gate,
    string Vomitorio,
    int Capacity,
    string CategoryCode,
    double BaseRakeDegrees,
    double CentroidX,
    double CentroidY,
    double CentroidZ,
    string SourceId,
    string Confidence,
    IReadOnlyList<RowDto> Rows,
    IReadOnlyList<ViewpointSummaryDto> Viewpoints,
    DateTime CreatedAtUtc
);

public record RowDto(
    Guid Id,
    int RowNumber,
    double ElevationMeters,
    double DistanceToPitchMeters,
    double RiserHeightMeters,
    double TreadDepthMeters,
    int Capacity,
    string Confidence
);

public record ViewpointSummaryDto(
    Guid Id,
    double EyeX,
    double EyeY,
    double EyeZ,
    double CalculatedCValueMm,
    string QualityRating,
    double VolumetricCoveragePercent,
    string Confidence
);
