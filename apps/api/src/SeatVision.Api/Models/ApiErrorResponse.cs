using System.Text.Json.Serialization;

namespace SeatVision.Api.Models;

/// <summary>
/// Standardized RFC 7807 Problem Details response.
/// </summary>
public class ApiErrorResponse
{
    [JsonPropertyName("type")]
    public string Type { get; set; } = "https://tools.ietf.org/html/rfc7807";

    [JsonPropertyName("title")]
    public string Title { get; set; } = "An error occurred while processing your request.";

    [JsonPropertyName("status")]
    public int Status { get; set; } = 500;

    [JsonPropertyName("detail")]
    public string? Detail { get; set; }

    [JsonPropertyName("instance")]
    public string? Instance { get; set; }

    [JsonPropertyName("traceId")]
    public string? TraceId { get; set; }

    [JsonPropertyName("errors")]
    public Dictionary<string, string[]>? Errors { get; set; }

    [JsonPropertyName("timestamp")]
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
