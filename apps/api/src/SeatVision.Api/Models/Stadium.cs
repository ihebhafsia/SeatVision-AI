namespace SeatVision.Api.Models;

public class Stadium
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public int OfficialCapacity { get; set; }
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public double CentroidLatitude { get; set; }
    public double CentroidLongitude { get; set; }
    public double PitchOrientationAzimuthDegrees { get; set; }
    public double PitchLengthMeters { get; set; } = 105.0;
    public double PitchWidthMeters { get; set; } = 68.0;
    public int RenovationYear { get; set; } = 2024;
    public string SourceId { get; set; } = string.Empty;
    public DataConfidence Confidence { get; set; } = DataConfidence.Verified;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public ICollection<GeometryVersion> GeometryVersions { get; set; } = new List<GeometryVersion>();
    public ICollection<Section> Sections { get; set; } = new List<Section>();
}
