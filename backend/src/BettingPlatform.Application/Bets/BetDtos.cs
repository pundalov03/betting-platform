using System.ComponentModel.DataAnnotations;

namespace BettingPlatform.Application.Bets;

public sealed record BetDto(
    int Id,
    int UserId,
    string Username,
    int EventId,
    int OutcomeId,
    string OutcomeTitle,
    decimal Amount,
    decimal Odd,
    decimal? Payout,
    DateTime CreatedAt);

public sealed record MyBetDto(
    int Id,
    int EventId,
    string EventTitle,
    bool EventIsClosed,
    bool EventIsCancelled,
    int OutcomeId,
    string OutcomeTitle,
    bool? IsWon,
    decimal Amount,
    decimal Odd,
    decimal? Payout,
    DateTime CreatedAt);

public sealed record PlaceBetRequest
{
    [Required]
    public int? EventId { get; init; }

    [Required]
    public int? OutcomeId { get; init; }

    [Required, Range(typeof(decimal), "0.01", "1000000", ErrorMessage = "Amount must be between 0.01 and 1,000,000.")]
    public decimal? Amount { get; init; }

    /// <summary>
    /// Odd the player saw when submitting. If it no longer matches the current odd the bet is
    /// rejected, so nobody gets locked into an odd they did not agree to.
    /// </summary>
    [Range(typeof(decimal), "1", "1000000")]
    public decimal? ExpectedOdd { get; init; }
}

public sealed record PlaceBetResponse(BetDto Bet, decimal Balance);
