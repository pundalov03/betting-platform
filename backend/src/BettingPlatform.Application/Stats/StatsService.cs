using BettingPlatform.Application.Abstractions.Persistence;

namespace BettingPlatform.Application.Stats;

public sealed class StatsService(IEventRepository events, IUserRepository users) : IStatsService
{
    private const int MaxPageSize = 50;

    public async Task<IReadOnlyList<PopularEventDto>> GetPopularEventsAsync(int take = 5, CancellationToken ct = default)
    {
        var rows = await events.GetPopularAsync(Math.Clamp(take, 1, MaxPageSize), ct);

        return rows
            .Select(r => new PopularEventDto(r.EventId, r.Title, r.IsClosed, r.IsCancelled, r.CreatedAt, r.TotalPool, r.BetsCount))
            .ToList();
    }

    public async Task<IReadOnlyList<LeaderboardEntryDto>> GetLeaderboardAsync(int take = 10, CancellationToken ct = default)
    {
        var rows = await users.GetLeaderboardAsync(Math.Clamp(take, 1, MaxPageSize), ct);

        return rows
            .Select((r, index) => new LeaderboardEntryDto(
                index + 1, r.UserId, r.Username, r.TotalWinnings, r.BetsCount, r.WonBetsCount))
            .ToList();
    }
}
