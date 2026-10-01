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
            await SeedDemoEventsAsync(ct);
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

    private async Task SeedDemoEventsAsync(CancellationToken ct)
    {
        if (await db.Events.AnyAsync(ct))
        {
            return;
        }

        var events = new[]
        {
            CreateEvent(
                "Champions League Final: who lifts the trophy?",
                "Pick the winner of this season's final. Extra time and penalties count.",
                "Home side", "Away side"),
            CreateEvent(
                "Will it snow in Minsk on New Year's Eve?",
                "Resolved by the official weather service report for December 31st.",
                "Yes", "No"),
            CreateEvent(
                "Total goals in the Belarusian Premier League derby",
                "Number of goals scored in regular time.",
                "0-1", "2-3", "4 or more"),
            CreateEvent(
                "Best Picture at the next Academy Awards",
                "Which type of film takes the main prize?",
                "Drama", "Comedy", "Animated", "Documentary")
        };

        db.Events.AddRange(events);
        await db.SaveChangesAsync(ct);
        logger.LogInformation("Seeded {Count} demo events", events.Length);
    }

    private static Event CreateEvent(string title, string description, params string[] outcomes) => new()
    {
        Title = title,
        Description = description,
        Outcomes = outcomes.Select(o => new Outcome { Title = o }).ToList()
    };
}
