using System.ComponentModel.DataAnnotations;

namespace BettingPlatform.Application.Auth;

public sealed record RegisterRequest
{
    [Required, StringLength(32, MinimumLength = 3)]
    [RegularExpression("^[a-zA-Z0-9_.-]+$",
        ErrorMessage = "Username may contain only letters, digits, '.', '-' and '_'.")]
    public string Username { get; init; } = string.Empty;

    [Required, EmailAddress, StringLength(256)]
    public string Email { get; init; } = string.Empty;

    [Required, StringLength(128, MinimumLength = 6)]
    public string Password { get; init; } = string.Empty;
}

public sealed record LoginRequest
{
    /// <summary>Either the username or the email address.</summary>
    [Required, StringLength(256)]
    public string Login { get; init; } = string.Empty;

    [Required, StringLength(128)]
    public string Password { get; init; } = string.Empty;
}

public sealed record UserDto(int Id, string Username, string Email, string Role, decimal Balance);

public sealed record AuthResponse(string Token, DateTime ExpiresAt, UserDto User);
