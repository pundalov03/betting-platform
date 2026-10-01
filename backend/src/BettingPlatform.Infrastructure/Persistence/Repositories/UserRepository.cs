using BettingPlatform.Application.Abstractions.Persistence;
using BettingPlatform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace BettingPlatform.Infrastructure.Persistence.Repositories;

public sealed class UserRepository(AppDbContext db) : IUserRepository
{
    public Task<User?> GetByIdAsync(int id, CancellationToken ct = default) =>
        db.Users.FirstOrDefaultAsync(u => u.Id == id, ct);

    public Task<User?> GetByUsernameOrEmailAsync(string usernameOrEmail, CancellationToken ct = default)
    {
        var email = usernameOrEmail.ToLowerInvariant();
        return db.Users.FirstOrDefaultAsync(u => u.Username == usernameOrEmail || u.Email == email, ct);
    }

    public Task<bool> UsernameExistsAsync(string username, CancellationToken ct = default) =>
        db.Users.AnyAsync(u => u.Username == username, ct);

    public Task<bool> EmailExistsAsync(string email, CancellationToken ct = default) =>
        db.Users.AnyAsync(u => u.Email == email, ct);

    public void Add(User user) => db.Users.Add(user);
}
