using BettingPlatform.Application.Abstractions.Persistence;
using BettingPlatform.Domain.Entities;
using BettingPlatform.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace BettingPlatform.Infrastructure.Persistence.Repositories;

public sealed class UserRepository(AppDbContext db) : IUserRepository
{
    public Task<User?> GetByIdAsync(int id, CancellationToken ct = default) =>
        db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == id, ct);

    public Task<User?> GetByUsernameOrEmailAsync(string usernameOrEmail, CancellationToken ct = default)
    {
        var email = usernameOrEmail.ToLowerInvariant();
        return db.Users.AsNoTracking()
            .FirstOrDefaultAsync(u => u.Username == usernameOrEmail || u.Email == email, ct);
    }

    public Task<bool> UsernameExistsAsync(string username, CancellationToken ct = default) =>
        db.Users.AnyAsync(u => u.Username == username, ct);

    public Task<bool> EmailExistsAsync(string email, CancellationToken ct = default) =>
        db.Users.AnyAsync(u => u.Email == email, ct);

    public Task<decimal?> GetBalanceAsync(int id, CancellationToken ct = default) =>
        db.Users.Where(u => u.Id == id).Select(u => (decimal?)u.Balance).FirstOrDefaultAsync(ct);

    public async Task<bool> TryDebitAsync(int id, decimal amount, CancellationToken ct = default)
    {
        // Single conditional UPDATE: the balance check and the deduction happen atomically,
        // so two parallel bets can never overdraw the account.
        var affected = await db.Users
            .Where(u => u.Id == id && u.Balance >= amount)
            .ExecuteUpdateAsync(s => s.SetProperty(u => u.Balance, u => u.Balance - amount), ct);

        return affected == 1;
    }

    public Task CreditAsync(int id, decimal amount, CancellationToken ct = default) =>
        db.Users
            .Where(u => u.Id == id)
            .ExecuteUpdateAsync(s => s.SetProperty(u => u.Balance, u => u.Balance + amount), ct);

    public async Task<IReadOnlyList<LeaderboardRow>> GetLeaderboardAsync(int take, CancellationToken ct = default) =>
        await db.Users
            .AsNoTracking()
            .Where(u => u.Role == UserRole.User)
            .Select(u => new
            {
                u.Id,
                u.Username,
                // Only winning bets count: refunds of cancelled events are not winnings.
                TotalWinnings = u.Bets
                    .Where(b => b.Event.IsClosed && b.Event.WinningOutcomeId == b.OutcomeId)
                    .Sum(b => b.Payout) ?? 0m,
                BetsCount = u.Bets.Count,
                WonBetsCount = u.Bets.Count(b => b.Event.IsClosed && b.Event.WinningOutcomeId == b.OutcomeId)
            })
            .OrderByDescending(r => r.TotalWinnings)
            .ThenByDescending(r => r.WonBetsCount)
            .ThenBy(r => r.Id)
            .Take(take)
            .Select(r => new LeaderboardRow(r.Id, r.Username, r.TotalWinnings, r.BetsCount, r.WonBetsCount))
            .ToListAsync(ct);

    public void Add(User user) => db.Users.Add(user);
}
