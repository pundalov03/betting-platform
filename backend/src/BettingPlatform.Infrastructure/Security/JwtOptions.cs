using System.ComponentModel.DataAnnotations;

namespace BettingPlatform.Infrastructure.Security;

public sealed class JwtOptions
{
    public const string SectionName = "Jwt";

    [Required]
    public string Issuer { get; init; } = string.Empty;

    [Required]
    public string Audience { get; init; } = string.Empty;

    /// <summary>HMAC-SHA256 signing key; must be at least 32 characters long.</summary>
    [Required, MinLength(32)]
    public string Secret { get; init; } = string.Empty;

    [Range(1, 60 * 24 * 30)]
    public int ExpiresInMinutes { get; init; } = 60 * 24;
}
