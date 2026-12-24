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
    decimal TotalWinnings,
    int BetsCount,
    int WonBetsCount);
