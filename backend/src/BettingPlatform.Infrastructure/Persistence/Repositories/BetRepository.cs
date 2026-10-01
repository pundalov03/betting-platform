using BettingPlatform.Application.Abstractions.Persistence;
using BettingPlatform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace BettingPlatform.Infrastructure.Persistence.Repositories;

public sealed class BetRepository(AppDbContext db) : IBetRepository
{
    public Task<bool> ExistsAsync(int userId, int eventId, CancellationToken ct = default) =>
        db.Bets.AnyAsync(b => b.UserId == userId && b.EventId == eventId, ct);

    public Task<List<Bet>> GetByEventForUpdateAsync(int eventId, CancellationToken ct = default) =>
        db.Bets.Where(b => b.EventId == eventId).ToListAsync(ct);

    public async Task<IReadOnlyList<Bet>> GetByUserAsync(int userId, CancellationToken ct = default) =>
        await db.Bets
            .AsNoTracking()
            .Include(b => b.Event)
            .Include(b => b.Outcome)
            .Where(b => b.UserId == userId)
            .OrderByDescending(b => b.CreatedAt)
            .ToListAsync(ct);

    public void Add(Bet bet) => db.Bets.Add(bet);
}
