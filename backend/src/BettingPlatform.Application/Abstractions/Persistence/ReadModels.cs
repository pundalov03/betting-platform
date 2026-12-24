namespace BettingPlatform.Application.Abstractions.Persistence;

public sealed record OutcomePool(int OutcomeId, decimal TotalAmount, int BetsCount);

public sealed record PopularEventRow(
    int EventId,
    string Title,
    bool IsClosed,
    bool IsCancelled,
    DateTime CreatedAt,
    decimal TotalPool,
    int BetsCount);

public sealed record LeaderboardRow(
    int UserId,
    string Username,
    decimal TotalWinnings,
    int BetsCount,
    int WonBetsCount);

public enum EventStatusFilter
{
    All,
    Open,
    Closed
}
