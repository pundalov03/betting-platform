using BettingPlatform.Application.Abstractions.Persistence;
using BettingPlatform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace BettingPlatform.Infrastructure.Persistence.Repositories;

public sealed class EventRepository(AppDbContext db) : IEventRepository
{
    public async Task<IReadOnlyList<Event>> GetListAsync(EventStatusFilter status, CancellationToken ct = default)
    {
        var query = db.Events.AsNoTracking().Include(e => e.Outcomes).AsQueryable();

        query = status switch
        {
            EventStatusFilter.Open => query.Where(e => !e.IsClosed),
            EventStatusFilter.Closed => query.Where(e => e.IsClosed),
            _ => query
        };

        return await query
            .OrderBy(e => e.IsClosed)
            .ThenByDescending(e => e.CreatedAt)
            .ToListAsync(ct);
    }

    public Task<Event?> GetWithOutcomesAsync(int id, CancellationToken ct = default) =>
        db.Events.Include(e => e.Outcomes).FirstOrDefaultAsync(e => e.Id == id, ct);

    public Task<Event?> GetDetailsAsync(int id, CancellationToken ct = default) =>
        db.Events
            .AsNoTracking()
            .AsSplitQuery()
            .Include(e => e.Outcomes)
            .Include(e => e.Bets).ThenInclude(b => b.User)
            .Include(e => e.Bets).ThenInclude(b => b.Outcome)
            .Include(e => e.Comments).ThenInclude(c => c.User)
            .FirstOrDefaultAsync(e => e.Id == id, ct);

    public Task<bool> ExistsAsync(int id, CancellationToken ct = default) =>
        db.Events.AnyAsync(e => e.Id == id, ct);

    public async Task<IReadOnlyDictionary<int, OutcomePool>> GetOutcomePoolsAsync(
        IReadOnlyCollection<int> eventIds, CancellationToken ct = default)
    {
        var pools = await db.Bets
            .Where(b => eventIds.Contains(b.EventId))
            .GroupBy(b => b.OutcomeId)
            .Select(g => new OutcomePool(g.Key, g.Sum(b => b.Amount), g.Count()))
            .ToListAsync(ct);

        return pools.ToDictionary(p => p.OutcomeId);
    }

    public async Task<IReadOnlyList<PopularEventRow>> GetPopularAsync(int take, CancellationToken ct = default) =>
        await db.Events
            .AsNoTracking()
            .Select(e => new
            {
                e.Id,
                e.Title,
                e.IsClosed,
                e.IsCancelled,
                e.CreatedAt,
                TotalPool = e.Bets.Sum(b => (decimal?)b.Amount) ?? 0m,
                BetsCount = e.Bets.Count
            })
            .Where(r => r.BetsCount > 0)
            .OrderByDescending(r => r.TotalPool)
            .ThenByDescending(r => r.BetsCount)
            .ThenByDescending(r => r.CreatedAt)
            .Take(take)
            .Select(r => new PopularEventRow(r.Id, r.Title, r.IsClosed, r.IsCancelled, r.CreatedAt, r.TotalPool, r.BetsCount))
            .ToListAsync(ct);

    public async Task<bool> LockIfOpenAsync(int id, CancellationToken ct = default)
    {
        // FOR SHARE lets concurrent bets on the same event proceed in parallel,
        // while the UPDATE issued by resolution has to wait for them to finish.
        var ids = await db.Database
            .SqlQuery<int>($"""SELECT "Id" AS "Value" FROM "Events" WHERE "Id" = {id} AND NOT "IsClosed" FOR SHARE""")
            .ToListAsync(ct);

        return ids.Count == 1;
    }

    public async Task<bool> TryCloseAsync(int id, int winningOutcomeId, DateTime closedAt, CancellationToken ct = default)
    {
        var affected = await db.Events
            .Where(e => e.Id == id && !e.IsClosed)
            .ExecuteUpdateAsync(s => s
                .SetProperty(e => e.IsClosed, true)
                .SetProperty(e => e.WinningOutcomeId, winningOutcomeId)
                .SetProperty(e => e.ClosedAt, closedAt), ct);

        return affected == 1;
    }

    public async Task<bool> TryCancelAsync(int id, DateTime closedAt, CancellationToken ct = default)
    {
        var affected = await db.Events
            .Where(e => e.Id == id && !e.IsClosed)
            .ExecuteUpdateAsync(s => s
                .SetProperty(e => e.IsClosed, true)
                .SetProperty(e => e.IsCancelled, true)
                .SetProperty(e => e.ClosedAt, closedAt), ct);

        return affected == 1;
    }

    public void Add(Event @event) => db.Events.Add(@event);
}
