namespace SeatVision.Api.Models;

public class Seat
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid RowId { get; set; }
    public Guid SectionId { get; set; }
    public int SeatNumber { get; set; }
    public double LocalX { get; set; }
    public double LocalY { get; set; }
    public double LocalZ { get; set; }
    public bool IsWheelchairAccessible { get; set; } = false;
    public DataConfidence Confidence { get; set; } = DataConfidence.Estimated;

    // Navigation properties
    public Row? Row { get; set; }
    public Section? Section { get; set; }
}
