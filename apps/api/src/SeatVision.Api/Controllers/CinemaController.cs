using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SeatVision.Api.Data;

namespace SeatVision.Api.Controllers;

[ApiController]
[Route("api/v1/cinema")]
public class CinemaController : ControllerBase
{
    private readonly SeatVisionDbContext _context;

    public CinemaController(SeatVisionDbContext context)
    {
        _context = context;
    }

    [HttpGet("auditoriums/{slug}")]
    [ProducesResponseType(typeof(CinemaAuditoriumDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetAuditorium(string slug, CancellationToken cancellationToken)
    {
        var auditorium = await _context.CinemaAuditoriums
            .AsNoTracking()
            .Include(a => a.Zones)
            .Include(a => a.Seats)
                .ThenInclude(seat => seat.SeatingZone)
            .FirstOrDefaultAsync(a => a.Slug == slug, cancellationToken);

        if (auditorium == null)
            return NotFound(new Models.ApiErrorResponse
            {
                Status = 404,
                Title = "Cinema Auditorium Not Found",
                Detail = $"No cinema auditorium found with slug '{slug}'.",
                Instance = HttpContext.Request.Path
            });

        var dto = new CinemaAuditoriumDto(
            auditorium.Id,
            auditorium.Name,
            auditorium.Slug,
            auditorium.RowCount,
            auditorium.SeatsPerRow,
            auditorium.Confidence.ToString(),
            auditorium.Zones.Select(zone => new SeatingZoneDto(zone.Code, zone.Name, zone.Category, zone.SimulatedPrice, zone.Confidence.ToString())).ToList(),
            auditorium.Seats.OrderBy(seat => seat.RowNumber).ThenBy(seat => seat.SeatNumber)
                .Select(seat => new CinemaSeatDto(seat.Id, seat.RowNumber, seat.SeatNumber, seat.SeatCode,
                    seat.PositionX, seat.PositionY, seat.PositionZ, seat.SeatingZone?.Code ?? "STANDARD", seat.Confidence.ToString())).ToList()
        );
        return Ok(dto);
    }

    [HttpGet("screenings")]
    public async Task<IActionResult> GetScreenings([FromQuery] PaginationFilter filter, CancellationToken cancellationToken)
    {
        var query = _context.MovieScreenings.AsNoTracking();
        var total = await query.CountAsync(cancellationToken);
        var items = await query.Include(s => s.Movie).Include(s => s.Auditorium)
            .OrderBy(s => s.StartsAtUtc)
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(s => new MovieScreeningDto(s.Id, s.Movie!.Title, s.Auditorium!.Name, s.StartsAtUtc,
                s.Format, s.IsSimulated, s.Confidence.ToString()))
            .ToListAsync(cancellationToken);

        return Ok(new PagedResponse<MovieScreeningDto>(items, total, filter.Page, filter.PageSize));
    }
}

public record CinemaAuditoriumDto(Guid Id, string Name, string Slug, int RowCount, int SeatsPerRow,
    string Confidence, IReadOnlyList<SeatingZoneDto> Zones, IReadOnlyList<CinemaSeatDto> Seats);
public record SeatingZoneDto(string Code, string Name, string Category, decimal SimulatedPrice, string Confidence);
public record CinemaSeatDto(Guid Id, int RowNumber, int SeatNumber, string SeatCode,
    double PositionX, double PositionY, double PositionZ, string ZoneCode, string Confidence);
public record MovieScreeningDto(Guid Id, string MovieTitle, string AuditoriumName, DateTime StartsAtUtc,
    string Format, bool IsSimulated, string Confidence);
