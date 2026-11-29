namespace SeatVision.Api.Models;

public class Row
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid SectionId { get; set; }
    public int RowNumber { get; set; }
    public double ElevationMeters { get; set; }
    public double DistanceToPitchMeters { get; set; }
    public double RiserHeightMeters { get; set; } = 0.30;
    public double TreadDepthMeters { get; set; } = 0.80;
    public int Capacity { get; set; }
    public DataConfidence Confidence { get; set; } = DataConfidence.Estimated;

    // Navigation properties
    public Section? Section { get; set; }
    public ICollection<Seat> Seats { get; set; } = new List<Seat>();
    public ICollection<Viewpoint> Viewpoints { get; set; } = new List<Viewpoint>();
}
