using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SeatVision.Api.Controllers;
using SeatVision.Api.Data;
using SeatVision.Api.Models;
using Xunit;

namespace SeatVision.Api.Tests;

public class CinemaCatalogControllerTests
{
    [Fact]
    public async Task GetMoviesAndScreenings_ReturnDemoCatalogAndZonePriceOffers()
    {
        var options = new DbContextOptionsBuilder<SeatVisionDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        await using var context = new SeatVisionDbContext(options);
        await CinemaSeeder.SeedAsync(context);
        var controller = new CinemaController(context);

        var movieResult = Assert.IsType<OkObjectResult>(await controller.GetMovies(CancellationToken.None));
        var movies = Assert.IsAssignableFrom<IReadOnlyList<MovieDto>>(movieResult.Value);
        Assert.Equal(3, movies.Count);

        var screeningResult = Assert.IsType<OkObjectResult>(
            await controller.GetScreenings(new PaginationFilter { PageSize = 100 }, null, CancellationToken.None));
        var screenings = Assert.IsType<PagedResponse<MovieScreeningDto>>(screeningResult.Value);
        Assert.Equal(3, screenings.TotalCount);
        Assert.All(screenings.Items, screening =>
        {
            Assert.True(screening.IsSimulated);
            Assert.Equal(3, screening.PriceOffers.Count);
            Assert.All(screening.PriceOffers, offer =>
            {
                Assert.True(offer.IsSimulated);
                Assert.False(offer.IsStale);
                Assert.Equal("cinevision-procedural-demo", offer.SourceId);
                Assert.NotNull(offer.MinimumPrice);
                Assert.Equal(offer.MinimumPrice, offer.MaximumPrice);
                Assert.Equal(0, offer.AvailableCount);
            });
        });
    }

    [Fact]
    public async Task GetScreenings_CanBeFilteredByMovie()
    {
        var options = new DbContextOptionsBuilder<SeatVisionDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        await using var context = new SeatVisionDbContext(options);
        await CinemaSeeder.SeedAsync(context);
        var movieId = await context.Movies
            .Where(movie => movie.Title == "The Glass Horizon (Demo)")
            .Select(movie => movie.Id)
            .SingleAsync();
        var controller = new CinemaController(context);

        var result = Assert.IsType<OkObjectResult>(
            await controller.GetScreenings(new PaginationFilter { PageSize = 100 }, movieId, CancellationToken.None));
        var screenings = Assert.IsType<PagedResponse<MovieScreeningDto>>(result.Value);

        var screening = Assert.Single(screenings.Items);
        Assert.Equal(movieId, screening.MovieId);
        Assert.Equal("The Glass Horizon (Demo)", screening.MovieTitle);
    }

    [Fact]
    public async Task GetScreenings_MarksOldUnavailableNonSimulatedOffersAsStaleWithoutReportingPrice()
    {
        var options = new DbContextOptionsBuilder<SeatVisionDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        await using var context = new SeatVisionDbContext(options);
        await CinemaSeeder.SeedAsync(context);
        var ticket = await context.CinemaTickets.FirstAsync();
        ticket.IsSimulated = false;
        ticket.Availability = "Unavailable";
        ticket.SourceId = "authorized-provider-fixture";
        ticket.ObservedAtUtc = DateTime.UtcNow.AddHours(-7);
        await context.SaveChangesAsync();
        var controller = new CinemaController(context);

        var result = Assert.IsType<OkObjectResult>(
            await controller.GetScreenings(new PaginationFilter { PageSize = 100 }, null, CancellationToken.None));
        var screenings = Assert.IsType<PagedResponse<MovieScreeningDto>>(result.Value);
        var offer = Assert.Single(screenings.Items
            .SelectMany(screening => screening.PriceOffers)
            .Where(priceOffer => priceOffer.SourceId == "authorized-provider-fixture"));

        Assert.True(offer.IsStale);
        Assert.Null(offer.MinimumPrice);
        Assert.Null(offer.MaximumPrice);
        Assert.Equal(0, offer.AvailableCount);
        Assert.Equal(1, offer.UnavailableCount);
    }
}
