namespace BettingPlatform.Domain.Entities;

public class Bet
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int EventId { get; set; }
    public int OutcomeId { get; set; }
    public decimal Amount { get; set; }

    /// <summary>Odd of the outcome at the moment the bet was placed; the payout is locked to it.</summary>
    public decimal Odd { get; set; } = 1.0m;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>
    /// Amount credited to the user when the event was resolved.
    /// Null while the event is still open, zero for a losing bet.
    /// </summary>
    public decimal? Payout { get; set; }

    public User User { get; set; } = null!;
    public Event Event { get; set; } = null!;
    public Outcome Outcome { get; set; } = null!;
}
