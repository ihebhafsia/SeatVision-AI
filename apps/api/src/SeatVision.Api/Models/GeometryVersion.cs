namespace SeatVision.Api.Models;

public class GeometryVersion
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid StadiumId { get; set; }
    public string VersionTag { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string MeshUri { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public DataConfidence Confidence { get; set; } = DataConfidence.Estimated;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public Stadium? Stadium { get; set; }
    public ICollection<Section> Sections { get; set; } = new List<Section>();
}
