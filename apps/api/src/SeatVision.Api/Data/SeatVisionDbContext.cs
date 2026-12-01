using Microsoft.EntityFrameworkCore;
using SeatVision.Api.Models;

namespace SeatVision.Api.Data;

public class SeatVisionDbContext : DbContext
{
    public SeatVisionDbContext(DbContextOptions<SeatVisionDbContext> options)
        : base(options)
    {
    }

    public DbSet<CinemaAuditorium> CinemaAuditoriums => Set<CinemaAuditorium>();
    public DbSet<SeatingZone> SeatingZones => Set<SeatingZone>();
    public DbSet<CinemaSeat> CinemaSeats => Set<CinemaSeat>();
    public DbSet<Movie> Movies => Set<Movie>();
    public DbSet<MovieScreening> MovieScreenings => Set<MovieScreening>();
    public DbSet<CinemaTicket> CinemaTickets => Set<CinemaTicket>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<CinemaAuditorium>(entity =>
        {
            entity.ToTable("CinemaAuditoriums");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Slug).IsUnique();
            entity.Property(e => e.Name).IsRequired().HasMaxLength(150);
            entity.Property(e => e.Slug).IsRequired().HasMaxLength(100);
            entity.Property(e => e.SourceId).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Confidence).HasConversion<int>();
        });

        modelBuilder.Entity<SeatingZone>(entity =>
        {
            entity.ToTable("SeatingZones");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.AuditoriumId, e.Code }).IsUnique();
            entity.Property(e => e.Code).IsRequired().HasMaxLength(20);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Category).IsRequired().HasMaxLength(20);
            entity.Property(e => e.SimulatedPrice).HasPrecision(8, 2);
            entity.Property(e => e.Confidence).HasConversion<int>();
            entity.HasOne(e => e.Auditorium).WithMany(a => a.Zones).HasForeignKey(e => e.AuditoriumId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<CinemaSeat>(entity =>
        {
            entity.ToTable("CinemaSeats");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.AuditoriumId, e.SeatCode }).IsUnique();
            entity.HasIndex(e => new { e.AuditoriumId, e.RowNumber, e.SeatNumber }).IsUnique();
            entity.Property(e => e.SeatCode).IsRequired().HasMaxLength(10);
            entity.Property(e => e.Confidence).HasConversion<int>();
            entity.HasOne(e => e.Auditorium).WithMany(a => a.Seats).HasForeignKey(e => e.AuditoriumId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(e => e.SeatingZone).WithMany(z => z.Seats).HasForeignKey(e => e.SeatingZoneId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Movie>(entity =>
        {
            entity.ToTable("Movies");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Rating).IsRequired().HasMaxLength(20);
            entity.Property(e => e.Confidence).HasConversion<int>();
        });

        modelBuilder.Entity<MovieScreening>(entity =>
        {
            entity.ToTable("MovieScreenings");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Format).IsRequired().HasMaxLength(40);
            entity.Property(e => e.Confidence).HasConversion<int>();
            entity.HasIndex(e => new { e.AuditoriumId, e.StartsAtUtc });
            entity.HasOne(e => e.Movie).WithMany(m => m.Screenings).HasForeignKey(e => e.MovieId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(e => e.Auditorium).WithMany(a => a.Screenings).HasForeignKey(e => e.AuditoriumId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<CinemaTicket>(entity =>
        {
            entity.ToTable("CinemaTickets");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.MovieScreeningId, e.CinemaSeatId }).IsUnique();
            entity.Property(e => e.Price).HasPrecision(8, 2);
            entity.Property(e => e.Currency).IsRequired().HasMaxLength(3);
            entity.Property(e => e.Availability).IsRequired().HasMaxLength(30);
            entity.Property(e => e.Confidence).HasConversion<int>();
            entity.HasOne(e => e.MovieScreening).WithMany(s => s.Tickets).HasForeignKey(e => e.MovieScreeningId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(e => e.CinemaSeat).WithMany(s => s.Tickets).HasForeignKey(e => e.CinemaSeatId).OnDelete(DeleteBehavior.Restrict);
        });
    }
}
