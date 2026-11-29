using Microsoft.AspNetCore.Diagnostics;
using Microsoft.EntityFrameworkCore;
using SeatVision.Api.Data;
using SeatVision.Api.Models;

var builder = WebApplication.CreateBuilder(args);

// Add Controllers & Swagger
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Title = "SeatVision AI API",
        Version = "v1",
        Description = "Stadium Sightline Calculation, Seat Visibility Assessment, and Ticket Pricing Decision Platform."
    });
});

// Configure PostgreSQL DbContext
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") 
    ?? "Host=localhost;Port=5433;Database=seatvision;Username=seatvision;Password=seatvision_dev_secret";

builder.Services.AddDbContext<SeatVisionDbContext>(options =>
{
    if (connectionString.Contains("InMemory", StringComparison.OrdinalIgnoreCase))
    {
        options.UseInMemoryDatabase("SeatVisionInMemory");
    }
    else
    {
        options.UseNpgsql(connectionString);
    }
});

// Configure CORS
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

// Auto-migrate and seed database on startup
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var logger = services.GetRequiredService<ILogger<Program>>();
    try
    {
        var context = services.GetRequiredService<SeatVisionDbContext>();
        if (!context.Database.IsInMemory())
        {
            // Apply migrations or ensure database created
            await context.Database.EnsureCreatedAsync();
        }
        await DatabaseSeeder.SeedAsync(context);
        logger.LogInformation("Database verified and seeded successfully.");
    }
    catch (Exception ex)
    {
        logger.LogWarning(ex, "Database connection not available at startup. Continuing with offline resilience.");
    }
}

// Global RFC 7807 Exception Handler
app.UseExceptionHandler(exceptionHandlerApp =>
{
    exceptionHandlerApp.Run(async context =>
    {
        context.Response.ContentType = "application/problem+json";
        var exceptionHandlerPathFeature = context.Features.Get<IExceptionHandlerPathFeature>();
        var exception = exceptionHandlerPathFeature?.Error;

        var statusCode = StatusCodes.Status500InternalServerError;
        var problemDetails = new ApiErrorResponse
        {
            Status = statusCode,
            Title = "An unhandled error occurred.",
            Detail = app.Environment.IsDevelopment() ? exception?.Message : "An unexpected internal server error occurred.",
            Instance = context.Request.Path,
            TraceId = context.TraceIdentifier,
            Timestamp = DateTime.UtcNow
        };

        context.Response.StatusCode = statusCode;
        await context.Response.WriteAsJsonAsync(problemDetails);
    });
});

// Enable Swagger in Development and Staging
if (app.Environment.IsDevelopment() || app.Environment.IsStaging())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "SeatVision AI API v1");
        c.RoutePrefix = "swagger";
    });
}

app.UseCors("DefaultCorsPolicy");
app.UseAuthorization();
app.MapControllers();

app.Run();

// Partial declaration for WebApplicationFactory in integration tests
public partial class Program { }
