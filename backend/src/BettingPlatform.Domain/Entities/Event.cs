namespace BettingPlatform.Domain.Entities;

public class Event
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsClosed { get; set; }

    /// <summary>Cancelled events are closed without a winner and every stake is refunded.</summary>
    public bool IsCancelled { get; set; }

    public DateTime? ClosedAt { get; set; }

    public int? WinningOutcomeId { get; set; }
    public Outcome? WinningOutcome { get; set; }

    public ICollection<Outcome> Outcomes { get; set; } = new List<Outcome>();
    public ICollection<Bet> Bets { get; set; } = new List<Bet>();
    public ICollection<Comment> Comments { get; set; } = new List<Comment>();
}
