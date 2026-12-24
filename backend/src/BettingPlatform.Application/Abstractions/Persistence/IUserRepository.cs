using BettingPlatform.Domain.Entities;

namespace BettingPlatform.Application.Abstractions.Persistence;

public interface IUserRepository
{
    Task<User?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<User?> GetByUsernameOrEmailAsync(string usernameOrEmail, CancellationToken ct = default);
    Task<bool> UsernameExistsAsync(string username, CancellationToken ct = default);
    Task<bool> EmailExistsAsync(string email, CancellationToken ct = default);
    Task<decimal?> GetBalanceAsync(int id, CancellationToken ct = default);

    /// <summary>
    /// Atomically subtracts <paramref name="amount"/> from the balance, but only if the
    /// balance covers it. Returns false when funds are insufficient or the user does not exist.
    /// </summary>
    Task<bool> TryDebitAsync(int id, decimal amount, CancellationToken ct = default);

    Task CreditAsync(int id, decimal amount, CancellationToken ct = default);

    /// <summary>Regular (non-admin) users ordered by total winnings from correct bets, highest first.</summary>
    Task<IReadOnlyList<LeaderboardRow>> GetLeaderboardAsync(int take, CancellationToken ct = default);

    void Add(User user);
}
