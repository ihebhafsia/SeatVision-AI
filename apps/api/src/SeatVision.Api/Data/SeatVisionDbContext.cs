using Microsoft.EntityFrameworkCore;

namespace SeatVision.Api.Data;

public class SeatVisionDbContext : DbContext
{
    public SeatVisionDbContext(DbContextOptions<SeatVisionDbContext> options)
        : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        // Phase 02 entity configurations will be added here
    }
}
