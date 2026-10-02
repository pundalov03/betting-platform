using BettingPlatform.Application.Abstractions.Security;
using BettingPlatform.Domain.Entities;
using BettingPlatform.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace BettingPlatform.Infrastructure.Persistence.Seeding;

public sealed class DbInitializer(
    AppDbContext db,
    IPasswordHasher passwordHasher,
    IOptions<SeedOptions> options,
    DemoDataSeeder demoDataSeeder,
    ILogger<DbInitializer> logger)
{
    private readonly SeedOptions _options = options.Value;

    public async Task InitializeAsync(CancellationToken ct = default)
    {
        if (_options.ApplyMigrations)
        {
            await db.Database.MigrateAsync(ct);
        }

        await SeedAdminAsync(ct);

        if (_options.DemoData)
        {
            await demoDataSeeder.SeedAsync(ct);
        }
    }

    private async Task SeedAdminAsync(CancellationToken ct)
    {
        var admin = _options.Admin;
        if (admin is null || string.IsNullOrWhiteSpace(admin.Email) || string.IsNullOrWhiteSpace(admin.Password))
        {
            return;
        }

        var email = admin.Email.Trim().ToLowerInvariant();
        if (await db.Users.AnyAsync(u => u.Email == email || u.Username == admin.Username, ct))
        {
            return;
        }

        db.Users.Add(new User
        {
            Username = admin.Username.Trim(),
            Email = email,
            PasswordHash = passwordHasher.Hash(admin.Password),
            Role = UserRole.Admin,
            Balance = User.StartingBalance
        });

        await db.SaveChangesAsync(ct);
        logger.LogInformation("Seeded administrator account {Email}", email);
    }
}
