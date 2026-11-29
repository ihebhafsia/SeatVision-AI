using Microsoft.EntityFrameworkCore;
using SeatVision.Api.Models;

namespace SeatVision.Api.Data;

public class SeatVisionDbContext : DbContext
{
    public SeatVisionDbContext(DbContextOptions<SeatVisionDbContext> options)
        : base(options)
    {
    }

    public DbSet<Stadium> Stadiums => Set<Stadium>();
    public DbSet<GeometryVersion> GeometryVersions => Set<GeometryVersion>();
    public DbSet<Section> Sections => Set<Section>();
    public DbSet<Row> Rows => Set<Row>();
    public DbSet<Seat> Seats => Set<Seat>();
    public DbSet<Viewpoint> Viewpoints => Set<Viewpoint>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Stadium
        modelBuilder.Entity<Stadium>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Slug).IsUnique();
            entity.Property(e => e.Name).IsRequired().HasMaxLength(150);
            entity.Property(e => e.Slug).IsRequired().HasMaxLength(100);
            entity.Property(e => e.City).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Country).IsRequired().HasMaxLength(100);
            entity.Property(e => e.SourceId).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Confidence).HasConversion<int>();
        });

        // GeometryVersion
        modelBuilder.Entity<GeometryVersion>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.StadiumId, e.VersionTag }).IsUnique();
            entity.Property(e => e.VersionTag).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Description).HasMaxLength(250);
            entity.Property(e => e.MeshUri).HasMaxLength(500);
            entity.Property(e => e.Confidence).HasConversion<int>();

            entity.HasOne(e => e.Stadium)
                  .WithMany(s => s.GeometryVersions)
                  .HasForeignKey(e => e.StadiumId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // Section
        modelBuilder.Entity<Section>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.StadiumId, e.Code }).IsUnique();
            entity.HasIndex(e => e.Stand);
            entity.HasIndex(e => e.TierLevel);
            entity.HasIndex(e => e.CategoryCode);

            entity.Property(e => e.Code).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(150);
            entity.Property(e => e.Stand).IsRequired().HasMaxLength(50);
            entity.Property(e => e.TierLevel).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Gate).HasMaxLength(50);
            entity.Property(e => e.Vomitorio).HasMaxLength(50);
            entity.Property(e => e.CategoryCode).IsRequired().HasMaxLength(20);
            entity.Property(e => e.SourceId).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Confidence).HasConversion<int>();

            entity.HasOne(e => e.Stadium)
                  .WithMany(s => s.Sections)
                  .HasForeignKey(e => e.StadiumId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.GeometryVersion)
                  .WithMany(g => g.Sections)
                  .HasForeignKey(e => e.GeometryVersionId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // Row
        modelBuilder.Entity<Row>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.SectionId, e.RowNumber }).IsUnique();
            entity.Property(e => e.Confidence).HasConversion<int>();

            entity.HasOne(e => e.Section)
                  .WithMany(s => s.Rows)
                  .HasForeignKey(e => e.SectionId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // Seat
        modelBuilder.Entity<Seat>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.RowId, e.SeatNumber }).IsUnique();
            entity.HasIndex(e => e.SectionId);
            entity.Property(e => e.Confidence).HasConversion<int>();

            entity.HasOne(e => e.Row)
                  .WithMany(r => r.Seats)
                  .HasForeignKey(e => e.RowId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Section)
                  .WithMany()
                  .HasForeignKey(e => e.SectionId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // Viewpoint
        modelBuilder.Entity<Viewpoint>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.SectionId);
            entity.Property(e => e.QualityRating).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Confidence).HasConversion<int>();

            entity.HasOne(e => e.Section)
                  .WithMany(s => s.Viewpoints)
                  .HasForeignKey(e => e.SectionId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Row)
                  .WithMany(r => r.Viewpoints)
                  .HasForeignKey(e => e.RowId)
                  .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(e => e.Seat)
                  .WithMany()
                  .HasForeignKey(e => e.SeatId)
                  .OnDelete(DeleteBehavior.SetNull);
        });
    }
}
