namespace BettingPlatform.Application.Stats;

public interface IStatsService
{
    Task<IReadOnlyList<PopularEventDto>> GetPopularEventsAsync(int take = 5, CancellationToken ct = default);
    Task<IReadOnlyList<LeaderboardEntryDto>> GetLeaderboardAsync(int take = 10, CancellationToken ct = default);
}
