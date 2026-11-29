using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SeatVision.Api.Data;
using SeatVision.Api.Models;

namespace SeatVision.Api.Controllers;

[ApiController]
[Route("api/v1")]
public class ViewpointsController : ControllerBase
{
    private readonly SeatVisionDbContext _context;
    private readonly ILogger<ViewpointsController> _logger;

    public ViewpointsController(SeatVisionDbContext context, ILogger<ViewpointsController> logger)
    {
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Retrieve all viewpoints for a given section.
    /// </summary>
    [HttpGet("sections/{sectionId:guid}/viewpoints")]
    [ProducesResponseType(typeof(IEnumerable<ViewpointDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetSectionViewpoints(Guid sectionId, CancellationToken cancellationToken)
    {
        var sectionExists = await _context.Sections.AnyAsync(s => s.Id == sectionId, cancellationToken);
        if (!sectionExists)
        {
            return NotFound(new ApiErrorResponse
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Section Not Found",
                Detail = $"No section found with ID '{sectionId}'.",
                Instance = HttpContext.Request.Path
            });
        }

        var viewpoints = await _context.Viewpoints
            .Where(v => v.SectionId == sectionId)
            .Include(v => v.Row)
            .Include(v => v.Seat)
            .AsNoTracking()
            .Select(v => new ViewpointDto(
                v.Id,
                v.SectionId,
                v.RowId,
                v.Row != null ? v.Row.RowNumber : (int?)null,
                v.SeatId,
                v.Seat != null ? v.Seat.SeatNumber : (int?)null,
                v.EyeX,
                v.EyeY,
                v.EyeZ,
                v.TargetPitchX,
                v.TargetPitchY,
                v.TargetPitchZ,
                v.CalculatedCValueMm,
                v.QualityRating,
                v.VolumetricCoveragePercent,
                v.Confidence.ToString(),
                v.CreatedAtUtc
            ))
            .ToListAsync(cancellationToken);

        return Ok(viewpoints);
    }

    /// <summary>
    /// Retrieve single viewpoint by ID.
    /// </summary>
    [HttpGet("viewpoints/{id:guid}")]
    [ProducesResponseType(typeof(ViewpointDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetViewpoint(Guid id, CancellationToken cancellationToken)
    {
        var v = await _context.Viewpoints
            .Include(vp => vp.Row)
            .Include(vp => vp.Seat)
            .AsNoTracking()
            .FirstOrDefaultAsync(vp => vp.Id == id, cancellationToken);

        if (v == null)
        {
            return NotFound(new ApiErrorResponse
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Viewpoint Not Found",
                Detail = $"No viewpoint found with ID '{id}'.",
                Instance = HttpContext.Request.Path
            });
        }

        var dto = new ViewpointDto(
            v.Id,
            v.SectionId,
            v.RowId,
            v.Row != null ? v.Row.RowNumber : (int?)null,
            v.SeatId,
            v.Seat != null ? v.Seat.SeatNumber : (int?)null,
            v.EyeX,
            v.EyeY,
            v.EyeZ,
            v.TargetPitchX,
            v.TargetPitchY,
            v.TargetPitchZ,
            v.CalculatedCValueMm,
            v.QualityRating,
            v.VolumetricCoveragePercent,
            v.Confidence.ToString(),
            v.CreatedAtUtc
        );

        return Ok(dto);
    }
}

public record ViewpointDto(
    Guid Id,
    Guid SectionId,
    Guid? RowId,
    int? RowNumber,
    Guid? SeatId,
    int? SeatNumber,
    double EyeX,
    double EyeY,
    double EyeZ,
    double TargetPitchX,
    double TargetPitchY,
    double TargetPitchZ,
    double CalculatedCValueMm,
    string QualityRating,
    double VolumetricCoveragePercent,
    string Confidence,
    DateTime CreatedAtUtc
);
