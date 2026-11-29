namespace SeatVision.Api.Models;

public class Viewpoint
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid SectionId { get; set; }
    public Guid? RowId { get; set; }
    public Guid? SeatId { get; set; }

    // Camera Eye Position in SI Meters (Origin = Pitch Center (0,0,0), Y-Up)
    public double EyeX { get; set; }
    public double EyeY { get; set; }
    public double EyeZ { get; set; }

    // Target Look-At Point on Pitch (Default = Pitch Center (0,0,0))
    public double TargetPitchX { get; set; } = 0.0;
    public double TargetPitchY { get; set; } = 0.0;
    public double TargetPitchZ { get; set; } = 0.0;

    // UEFA Sightline C-Value in mm (Formula: C = D*(N+R)/(D+T) - R)
    public double CalculatedCValueMm { get; set; }
    public string QualityRating { get; set; } = "Good"; // Optimal (>=120mm), Good (90-120mm), Acceptable (60-90mm), Obstructed (<60mm)

    // Volumetric 3D Ray-Cast Coverage to 11 Pitch Target Anchors (0 to 100%)
    public double VolumetricCoveragePercent { get; set; } = 100.0;

    public DataConfidence Confidence { get; set; } = DataConfidence.Estimated;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public Section? Section { get; set; }
    public Row? Row { get; set; }
    public Seat? Seat { get; set; }
}
