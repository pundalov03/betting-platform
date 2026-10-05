namespace BettingPlatform.Application.Stats;

public sealed record PopularEventDto(
    int Id,
    string Title,
    bool IsClosed,
    bool IsCancelled,
    DateTime CreatedAt,
    decimal TotalPool,
    int BetsCount);

public sealed record LeaderboardEntryDto(
    int Rank,
    int UserId,
    string Username,
    decimal Balance,
    int BetsCount,
    int WonBetsCount);
