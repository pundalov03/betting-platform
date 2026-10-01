namespace BettingPlatform.Domain.Entities;

public class Outcome
{
    public int Id { get; set; }
    public int EventId { get; set; }
    public string Title { get; set; } = string.Empty;

    public Event Event { get; set; } = null!;
    public ICollection<Bet> Bets { get; set; } = new List<Bet>();
}
