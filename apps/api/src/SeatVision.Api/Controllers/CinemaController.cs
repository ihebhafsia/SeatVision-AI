using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SeatVision.Api.Data;
using SeatVision.Api.Models;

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

    [HttpGet("movies")]
    [ProducesResponseType(typeof(IReadOnlyList<MovieDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetMovies(CancellationToken cancellationToken)
    {
        var movies = await _context.Movies
            .AsNoTracking()
            .OrderBy(movie => movie.Title)
            .Select(movie => new MovieDto(
                movie.Id,
                movie.Title,
                movie.RuntimeMinutes,
                movie.Rating,
                movie.Confidence.ToString(),
                movie.Screenings.Count))
            .ToListAsync(cancellationToken);

        return Ok(movies);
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
    public async Task<IActionResult> GetScreenings(
        [FromQuery] PaginationFilter filter,
        [FromQuery] Guid? movieId,
        CancellationToken cancellationToken)
    {
        var query = _context.MovieScreenings.AsNoTracking();
        if (movieId.HasValue)
            query = query.Where(screening => screening.MovieId == movieId.Value);

        var total = await query.CountAsync(cancellationToken);
        var screenings = await query.Include(s => s.Movie).Include(s => s.Auditorium)
            .OrderBy(s => s.StartsAtUtc)
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(s => new
            {
                s.Id,
                s.MovieId,
                MovieTitle = s.Movie!.Title,
                AuditoriumName = s.Auditorium!.Name,
                s.StartsAtUtc,
                s.Format,
                s.IsSimulated,
                Confidence = s.Confidence.ToString()
            })
            .ToListAsync(cancellationToken);

        var screeningIds = screenings.Select(screening => screening.Id).ToList();
        var priceRows = screeningIds.Count == 0
            ? new List<ScreeningPriceRow>()
            : await _context.CinemaTickets
                .AsNoTracking()
                .Where(ticket => screeningIds.Contains(ticket.MovieScreeningId))
                .Select(ticket => new ScreeningPriceRow(
                    ticket.MovieScreeningId,
                    ticket.CinemaSeat!.SeatingZone!.Category,
                    ticket.Price,
                    ticket.Currency,
                    ticket.IsSimulated,
                    ticket.Availability,
                    ticket.SourceId,
                    ticket.ObservedAtUtc,
                    ticket.Confidence.ToString()))
                .ToListAsync(cancellationToken);

        var observedAtUtc = DateTime.UtcNow;
        var priceOffers = priceRows
            .GroupBy(ticket => new
            {
                ticket.MovieScreeningId,
                ticket.SeatingZone,
                ticket.Currency,
                ticket.IsSimulated,
                ticket.SourceId,
                ticket.Confidence
            })
            .Select(group =>
            {
                var isStale = !group.Key.IsSimulated &&
                    group.Any(ticket => observedAtUtc - ticket.ObservedAtUtc > TimeSpan.FromHours(6));
                var activePrices = isStale
                    ? new List<decimal>()
                    : group
                        .Where(ticket => ticket.IsSimulated || ticket.Availability == "Available")
                        .Select(ticket => ticket.Price)
                        .ToList();
                var latestObservedAtUtc = group.Max(ticket => ticket.ObservedAtUtc);

                return new
                {
                    group.Key.MovieScreeningId,
                    Offer = new ScreeningPriceOfferDto(
                        group.Key.SeatingZone,
                        group.Key.Currency,
                        activePrices.Count == 0 ? (decimal?)null : activePrices.Min(),
                        activePrices.Count == 0 ? (decimal?)null : activePrices.Max(),
                        group.Key.IsSimulated,
                        isStale,
                        group.Key.SourceId,
                        group.Key.Confidence,
                        latestObservedAtUtc,
                        group.Count(ticket => ticket.Availability == "Available"),
                        group.Count(ticket => ticket.Availability == "Unavailable"))
                };
            })
            .ToLookup(item => item.MovieScreeningId, item => item.Offer);

        var items = screenings.Select(screening => new MovieScreeningDto(
            screening.Id,
            screening.MovieId,
            screening.MovieTitle,
            screening.AuditoriumName,
            screening.StartsAtUtc,
            screening.Format,
            screening.IsSimulated,
            screening.Confidence,
            priceOffers[screening.Id]
                .OrderBy(offer => offer.SeatingZone)
                .ThenBy(offer => offer.SourceId)
                .ToList())).ToList();

        return Ok(new PagedResponse<MovieScreeningDto>(items, total, filter.Page, filter.PageSize));
    }

    private sealed record ScreeningPriceRow(
        Guid MovieScreeningId,
        string SeatingZone,
        decimal Price,
        string Currency,
        bool IsSimulated,
        string Availability,
        string SourceId,
        DateTime ObservedAtUtc,
        string Confidence);
}

public record MovieDto(Guid Id, string Title, int RuntimeMinutes, string Rating, string Confidence, int ScreeningCount);
public record CinemaAuditoriumDto(Guid Id, string Name, string Slug, int RowCount, int SeatsPerRow,
    string Confidence, IReadOnlyList<SeatingZoneDto> Zones, IReadOnlyList<CinemaSeatDto> Seats);
public record SeatingZoneDto(string Code, string Name, string Category, decimal SimulatedPrice, string Confidence);
public record CinemaSeatDto(Guid Id, int RowNumber, int SeatNumber, string SeatCode,
    double PositionX, double PositionY, double PositionZ, string ZoneCode, string Confidence);
public record ScreeningPriceOfferDto(
    string SeatingZone,
    string Currency,
    decimal? MinimumPrice,
    decimal? MaximumPrice,
    bool IsSimulated,
    bool IsStale,
    string SourceId,
    string Confidence,
    DateTime LatestObservedAtUtc,
    int AvailableCount,
    int UnavailableCount);
public record MovieScreeningDto(
    Guid Id,
    Guid MovieId,
    string MovieTitle,
    string AuditoriumName,
    DateTime StartsAtUtc,
    string Format,
    bool IsSimulated,
    string Confidence,
    IReadOnlyList<ScreeningPriceOfferDto> PriceOffers);
