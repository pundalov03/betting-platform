using BettingPlatform.Domain.Entities;

namespace BettingPlatform.Application.Abstractions.Persistence;

public interface IEventRepository
{
    /// <summary>Events with their outcomes, read-only.</summary>
    Task<IReadOnlyList<Event>> GetListAsync(EventStatusFilter status, CancellationToken ct = default);

    /// <summary>Tracked event with its outcomes, for modifications.</summary>
    Task<Event?> GetWithOutcomesAsync(int id, CancellationToken ct = default);

    /// <summary>Read-only event with outcomes, bets (and bettors) and comments (and authors).</summary>
    Task<Event?> GetDetailsAsync(int id, CancellationToken ct = default);

    Task<bool> ExistsAsync(int id, CancellationToken ct = default);

    /// <summary>Aggregated stake totals keyed by outcome id for the given events.</summary>
    Task<IReadOnlyDictionary<int, OutcomePool>> GetOutcomePoolsAsync(
        IReadOnlyCollection<int> eventIds, CancellationToken ct = default);

    Task<IReadOnlyList<PopularEventRow>> GetPopularAsync(int take, CancellationToken ct = default);

    /// <summary>
    /// Takes a shared row lock on the event if it is still open. Must be called inside a
    /// transaction; it blocks concurrent resolution until the transaction completes.
    /// </summary>
    Task<bool> LockIfOpenAsync(int id, CancellationToken ct = default);

    /// <summary>
    /// Atomically marks an open event as closed. Returns false if the event
    /// was already closed (e.g. by a concurrent request).
    /// </summary>
    Task<bool> TryCloseAsync(int id, int winningOutcomeId, DateTime closedAt, CancellationToken ct = default);

    /// <summary>Atomically marks an open event as closed and cancelled. Returns false if it was already closed.</summary>
    Task<bool> TryCancelAsync(int id, DateTime closedAt, CancellationToken ct = default);

    void Add(Event @event);
}
