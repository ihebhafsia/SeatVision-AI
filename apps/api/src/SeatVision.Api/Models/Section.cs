namespace SeatVision.Api.Models;

public class Section
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid StadiumId { get; set; }
    public Guid GeometryVersionId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Stand { get; set; } = string.Empty; // Lateral Oeste, Lateral Este, Fondo Norte, Fondo Sur
    public string TierLevel { get; set; } = string.Empty; // Grada Baja, Grada Alta, Tribuna, 1º Anfiteatro, etc.
    public string Gate { get; set; } = string.Empty;
    public string Vomitorio { get; set; } = string.Empty;
    public int Capacity { get; set; }
    public string CategoryCode { get; set; } = "CAT-2"; // CAT-1, CAT-2, CAT-3, CAT-4, VIP
    public double BaseRakeDegrees { get; set; }
    public double CentroidX { get; set; }
    public double CentroidY { get; set; }
    public double CentroidZ { get; set; }
    public string SourceId { get; set; } = string.Empty;
    public DataConfidence Confidence { get; set; } = DataConfidence.Estimated;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public Stadium? Stadium { get; set; }
    public GeometryVersion? GeometryVersion { get; set; }
    public ICollection<Row> Rows { get; set; } = new List<Row>();
    public ICollection<Viewpoint> Viewpoints { get; set; } = new List<Viewpoint>();
}
