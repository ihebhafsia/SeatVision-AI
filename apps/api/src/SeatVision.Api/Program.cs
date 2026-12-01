using Microsoft.AspNetCore.Diagnostics;
using Microsoft.EntityFrameworkCore;
using SeatVision.Api.Data;
using SeatVision.Api.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Title = "CineVision AI API",
        Version = "v1",
        Description = "Cinema auditorium geometry, screenings, seats, and simulated ticket data."
    });
});

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? "Host=localhost;Port=5433;Database=seatvision;Username=seatvision;Password=seatvision_dev_secret";

builder.Services.AddDbContext<SeatVisionDbContext>(options =>
{
    if (connectionString.Contains("InMemory", StringComparison.OrdinalIgnoreCase))
    {
        options.UseInMemoryDatabase("CineVisionInMemory");
    }
    else
    {
        options.UseNpgsql(connectionString);
    }
});

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? new[] { "http://localhost:3000", "http://localhost:3001" };

builder.Services.AddCors(options =>
{
    options.AddPolicy("DefaultCorsPolicy", policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<SeatVisionDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    try
    {
        if (!context.Database.IsInMemory())
        {
            await context.Database.EnsureCreatedAsync();
            await CinemaSchemaMigrator.ApplyAsync(context);
        }
        await CinemaSeeder.SeedAsync(context);
        logger.LogInformation("Cinema schema verified and demo auditorium seeded.");
    }
    catch (Exception ex)
    {
        logger.LogWarning(ex, "Database connection unavailable at startup. Continuing with offline resilience.");
    }
}

app.UseExceptionHandler(exceptionHandlerApp =>
{
    exceptionHandlerApp.Run(async context =>
    {
        var exception = context.Features.Get<IExceptionHandlerFeature>()?.Error;
        context.Response.ContentType = "application/problem+json";
        context.Response.StatusCode = StatusCodes.Status500InternalServerError;
        await context.Response.WriteAsJsonAsync(new ApiErrorResponse
        {
            Status = StatusCodes.Status500InternalServerError,
            Title = "An unhandled error occurred.",
            Detail = app.Environment.IsDevelopment() ? exception?.Message : "An unexpected internal server error occurred.",
            Instance = context.Request.Path,
            TraceId = context.TraceIdentifier,
            Timestamp = DateTime.UtcNow
        });
    });
});

if (app.Environment.IsDevelopment() || app.Environment.IsStaging())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "CineVision AI API v1");
        options.RoutePrefix = "swagger";
    });
}

app.UseCors("DefaultCorsPolicy");
app.UseAuthorization();
app.MapControllers();

app.Run();

public partial class Program { }
