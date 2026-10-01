using BettingPlatform.Domain.Enums;

namespace BettingPlatform.Domain.Entities;

public class User
{
    public const decimal StartingBalance = 10.00m;

    public int Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public UserRole Role { get; set; } = UserRole.User;
    public decimal Balance { get; set; } = StartingBalance;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Bet> Bets { get; set; } = new List<Bet>();
    public ICollection<Comment> Comments { get; set; } = new List<Comment>();
}
