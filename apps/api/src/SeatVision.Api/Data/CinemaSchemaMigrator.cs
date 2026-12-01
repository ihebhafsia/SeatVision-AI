using Microsoft.EntityFrameworkCore;

namespace SeatVision.Api.Data;

public static class CinemaSchemaMigrator
{
    public static async Task ApplyAsync(SeatVisionDbContext context, CancellationToken cancellationToken = default)
    {
        if (context.Database.IsInMemory())
            return;

        var sqlPath = Path.Combine(AppContext.BaseDirectory, "Data", "Migrations", "20261201_AddCinemaDomain.sql");
        var sql = await File.ReadAllTextAsync(sqlPath, cancellationToken);
        await context.Database.ExecuteSqlRawAsync(sql, cancellationToken);
    }
}
