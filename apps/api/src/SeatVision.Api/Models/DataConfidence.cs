namespace SeatVision.Api.Models;

/// <summary>
/// Explicit provenance confidence tag applied to all spatial, seating, and pricing entities.
/// Prevents unverified accuracy claims per MASTER_PLAN.md.
/// </summary>
public enum DataConfidence
{
    /// <summary>
    /// Ground-truth data verified against authoritative documentation (e.g. FIFA pitch dimensions, OSM footprint).
    /// </summary>
    Verified = 1,

    /// <summary>
    /// Parametrically modeled or mathematically derived from architectural cross-sections and sightline formulas.
    /// </summary>
    Estimated = 2,

    /// <summary>
    /// Explicitly labeled synthetic test fixtures for demonstration and development.
    /// </summary>
    Demo = 3,

    /// <summary>
    /// Data is unconfirmed or pending audit verification.
    /// </summary>
    Unknown = 4
}
