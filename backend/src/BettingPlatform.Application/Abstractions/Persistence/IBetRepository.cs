using BettingPlatform.Domain.Entities;

namespace BettingPlatform.Application.Abstractions.Persistence;

public interface IBetRepository
{
    Task<bool> ExistsAsync(int userId, int eventId, CancellationToken ct = default);

    /// <summary>Tracked bets of an event, for settlement.</summary>
    Task<List<Bet>> GetByEventForUpdateAsync(int eventId, CancellationToken ct = default);

    /// <summary>Read-only bets of a user including event and outcome.</summary>
    Task<IReadOnlyList<Bet>> GetByUserAsync(int userId, CancellationToken ct = default);

    void Add(Bet bet);
}
