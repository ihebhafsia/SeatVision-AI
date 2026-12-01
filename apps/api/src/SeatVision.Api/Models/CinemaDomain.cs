namespace SeatVision.Api.Models;

public class CinemaAuditorium
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public int RowCount { get; set; }
    public int SeatsPerRow { get; set; }
    public string SourceId { get; set; } = string.Empty;
    public DataConfidence Confidence { get; set; } = DataConfidence.Demo;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public ICollection<SeatingZone> Zones { get; set; } = new List<SeatingZone>();
    public ICollection<CinemaSeat> Seats { get; set; } = new List<CinemaSeat>();
    public ICollection<MovieScreening> Screenings { get; set; } = new List<MovieScreening>();
}

public class SeatingZone
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid AuditoriumId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public decimal SimulatedPrice { get; set; }
    public string SourceId { get; set; } = string.Empty;
    public DataConfidence Confidence { get; set; } = DataConfidence.Demo;
    public CinemaAuditorium? Auditorium { get; set; }
    public ICollection<CinemaSeat> Seats { get; set; } = new List<CinemaSeat>();
}

public class CinemaSeat
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid AuditoriumId { get; set; }
    public Guid SeatingZoneId { get; set; }
    public int RowNumber { get; set; }
    public int SeatNumber { get; set; }
    public string SeatCode { get; set; } = string.Empty;
    public double PositionX { get; set; }
    public double PositionY { get; set; }
    public double PositionZ { get; set; }
    public string SourceId { get; set; } = string.Empty;
    public DataConfidence Confidence { get; set; } = DataConfidence.Demo;
    public CinemaAuditorium? Auditorium { get; set; }
    public SeatingZone? SeatingZone { get; set; }
    public ICollection<CinemaTicket> Tickets { get; set; } = new List<CinemaTicket>();
}

public class Movie
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Title { get; set; } = string.Empty;
    public int RuntimeMinutes { get; set; }
    public string Rating { get; set; } = string.Empty;
    public string SourceId { get; set; } = string.Empty;
    public DataConfidence Confidence { get; set; } = DataConfidence.Demo;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public ICollection<MovieScreening> Screenings { get; set; } = new List<MovieScreening>();
}

public class MovieScreening
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid MovieId { get; set; }
    public Guid AuditoriumId { get; set; }
    public DateTime StartsAtUtc { get; set; }
    public string Format { get; set; } = "Standard";
    public bool IsSimulated { get; set; } = true;
    public string SourceId { get; set; } = string.Empty;
    public DataConfidence Confidence { get; set; } = DataConfidence.Demo;
    public Movie? Movie { get; set; }
    public CinemaAuditorium? Auditorium { get; set; }
    public ICollection<CinemaTicket> Tickets { get; set; } = new List<CinemaTicket>();
}

public class CinemaTicket
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid MovieScreeningId { get; set; }
    public Guid CinemaSeatId { get; set; }
    public decimal Price { get; set; }
    public string Currency { get; set; } = "EUR";
    public bool IsSimulated { get; set; } = true;
    public string Availability { get; set; } = "Demo";
    public string SourceId { get; set; } = string.Empty;
    public DateTime ObservedAtUtc { get; set; } = DateTime.UtcNow;
    public DataConfidence Confidence { get; set; } = DataConfidence.Demo;
    public MovieScreening? MovieScreening { get; set; }
    public CinemaSeat? CinemaSeat { get; set; }
}
