using BettingPlatform.Application.Abstractions.Security;
using BettingPlatform.Application.Betting;
using BettingPlatform.Domain.Entities;
using BettingPlatform.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace BettingPlatform.Infrastructure.Persistence.Seeding;

/// <summary>
/// Fills an empty database with players, events, bets and comments that showcase the
/// crowd-driven odds. Bets are replayed in chronological order exactly as the real flow
/// would process them: stakes are debited from a 10.00 BYN starting balance, each bet locks
/// the odd current at that moment, and settled events pay winners stake × locked odd.
/// </summary>
public sealed class DemoDataSeeder(AppDbContext db, IPasswordHasher passwordHasher, ILogger<DemoDataSeeder> logger)
{
    public const string DemoPassword = "Demo123!";

    private static readonly string[] Usernames =
    [
        "alex", "maria", "dmitry", "olga", "ivan", "katya",
        "sergey", "anna", "pavel", "elena", "nikita", "vera"
    ];

    private sealed record BetSeed(string User, string Outcome, decimal Amount);

    private sealed record CommentSeed(string User, string Text);

    private sealed record EventSeed(
        string Title,
        string Description,
        int DaysAgo,
        string[] Outcomes,
        BetSeed[] Bets,
        CommentSeed[]? Comments = null,
        string? Winner = null,
        bool Cancelled = false);

    private static readonly EventSeed[] Events =
    [
        // ---- Settled events -------------------------------------------------------------
        new("Season opener: Dinamo Minsk vs BATE Borisov",
            "Result after 90 minutes plus stoppage time.",
            DaysAgo: 20,
            ["Dinamo Minsk", "Draw", "BATE Borisov"],
            [
                new("alex", "Dinamo Minsk", 3m),
                new("maria", "BATE Borisov", 4m),
                new("dmitry", "Draw", 2m),
                new("olga", "Dinamo Minsk", 1m),
                new("ivan", "BATE Borisov", 2m)
            ],
            [
                new("maria", "BATE always starts the season strong."),
                new("alex", "Not this time 😉")
            ],
            Winner: "Dinamo Minsk"),

        new("Will the new iPhone be announced before September 15?",
            "Counts if Apple officially presents the device at an event or in a press release.",
            DaysAgo: 18,
            ["Yes", "No"],
            [
                new("katya", "Yes", 2m),
                new("sergey", "No", 3m),
                new("anna", "Yes", 3m),
                new("pavel", "No", 1m)
            ],
            Winner: "Yes"),

        new("First snow in Minsk before November 1st?",
            "Any recorded snowfall at the Minsk weather station counts.",
            DaysAgo: 15,
            ["Yes", "No"],
            [
                new("elena", "No", 2m),
                new("nikita", "No", 1m)
            ],
            [new("elena", "Nobody believed in snow. Lesson learned.")],
            Winner: "Yes"),

        new("Minsk Half Marathon: will the course record fall?",
            "Counts only if the record is broken in the official race.",
            DaysAgo: 12,
            ["Yes", "No"],
            [
                new("vera", "Yes", 1m),
                new("alex", "No", 2m),
                new("katya", "Yes", 1m)
            ],
            [new("alex", "The race was called off because of the storm, all stakes came back.")],
            Cancelled: true),

        // ---- Live events ----------------------------------------------------------------
        new("Champions League Final: who lifts the trophy?",
            "Winner of the final, including extra time and penalties.",
            DaysAgo: 10,
            ["Real Madrid", "Manchester City", "Bayern Munich", "Arsenal"],
            [
                new("alex", "Real Madrid", 4m),
                new("maria", "Manchester City", 2m),
                new("dmitry", "Real Madrid", 2m),
                new("olga", "Bayern Munich", 3m),
                new("ivan", "Manchester City", 1.5m),
                new("katya", "Arsenal", 0.5m),
                new("sergey", "Real Madrid", 1m)
            ],
            [
                new("nikita", "Arsenal is at 28x right now. 1 BYN on them pays 28 if they do it."),
                new("dmitry", "Real Madrid in a final is a different team."),
                new("olga", "Bayern is underrated this year.")
            ]),

        new("Will Bitcoin close the year above $150,000?",
            "Based on the CoinMarketCap closing price on December 31st (UTC).",
            DaysAgo: 9,
            ["Yes", "No"],
            [
                new("nikita", "Yes", 5m),
                new("alex", "No", 2m),
                new("olga", "Yes", 1m),
                new("maria", "No", 1m),
                new("sergey", "No", 2m)
            ],
            [new("nikita", "Going all in. To the moon 🚀")]),

        new("Total goals in the Belarusian Premier League derby",
            "Number of goals scored in regular time.",
            DaysAgo: 8,
            ["0-1", "2-3", "4 or more"],
            [
                new("dmitry", "2-3", 2m),
                new("ivan", "0-1", 2m),
                new("katya", "2-3", 3m),
                new("vera", "4 or more", 1m),
                new("elena", "2-3", 1m)
            ]),

        new("Best Picture at the next Academy Awards",
            "Which type of film takes the main prize?",
            DaysAgo: 7,
            ["Drama", "Comedy", "Animated", "Documentary"],
            [
                new("anna", "Drama", 2m),
                new("pavel", "Drama", 3m),
                new("elena", "Animated", 1m),
                new("vera", "Comedy", 2m)
            ],
            [new("vera", "Documentary has no bets yet, so it sits at the 1.10 minimum.")]),

        new("Who will win the Formula 1 Drivers' Championship?",
            "Final standings after the last race of the season.",
            DaysAgo: 6,
            ["Max Verstappen", "Lando Norris", "Charles Leclerc", "Lewis Hamilton", "Oscar Piastri"],
            [
                new("anna", "Lando Norris", 3m),
                new("pavel", "Max Verstappen", 2m),
                new("nikita", "Oscar Piastri", 1m),
                new("vera", "Charles Leclerc", 2m)
            ]),

        new("Next Ballon d'Or winner",
            "Official France Football announcement.",
            DaysAgo: 4,
            ["Kylian Mbappé", "Lamine Yamal", "Erling Haaland", "Jude Bellingham"],
            [
                new("sergey", "Lamine Yamal", 2m),
                new("maria", "Kylian Mbappé", 1m)
            ]),

        new("Will a Belarusian tennis player reach a Grand Slam final this year?",
            "Singles, men's or women's draw.",
            DaysAgo: 3,
            ["Yes", "No"],
            [
                new("ivan", "Yes", 1m),
                new("olga", "No", 2m)
            ]),

        new("Will it rain in Minsk this Saturday?",
            "At least 1 mm of precipitation according to the official forecast service.",
            DaysAgo: 1,
            ["Yes", "No"],
            [])
    ];

    public async Task SeedAsync(CancellationToken ct = default)
    {
        if (await db.Events.AnyAsync(ct))
        {
            return;
        }

        var users = await CreateUsersAsync(ct);
        var now = DateTime.UtcNow;
        var created = new List<(Event Event, EventSeed Seed)>();

        // Events and outcomes are saved first so outcome ids follow the declared order.
        foreach (var seed in Events.OrderByDescending(e => e.DaysAgo))
        {
            var @event = new Event
            {
                Title = seed.Title,
                Description = seed.Description,
                CreatedAt = now.AddDays(-seed.DaysAgo),
                Outcomes = seed.Outcomes.Select(t => new Outcome { Title = t }).ToList()
            };

            db.Events.Add(@event);
            created.Add((@event, seed));
            await db.SaveChangesAsync(ct);
        }

        foreach (var (@event, seed) in created)
        {
            var createdAt = @event.CreatedAt;
            var outcomes = @event.Outcomes.ToDictionary(o => o.Title);

            for (var i = 0; i < seed.Bets.Length; i++)
            {
                var betSeed = seed.Bets[i];
                var user = users[betSeed.User];

                if (user.Balance < betSeed.Amount)
                {
                    logger.LogWarning("Skipping demo bet of {User}: insufficient balance", user.Username);
                    continue;
                }

                // Same rule as the API: the bet locks the odd as it is right before the stake lands.
                var outcome = outcomes[betSeed.Outcome];
                var odd = OddsCalculator.CalculateDisplayOdd(
                    @event.Bets.Sum(b => b.Amount),
                    @event.Bets.Where(b => b.Outcome == outcome).Sum(b => b.Amount));

                user.Balance -= betSeed.Amount;
                @event.Bets.Add(new Bet
                {
                    User = user,
                    Outcome = outcome,
                    Amount = betSeed.Amount,
                    Odd = odd,
                    CreatedAt = createdAt.AddHours(1 + i * 3)
                });
            }

            foreach (var (comment, index) in (seed.Comments ?? []).Select((c, i) => (c, i)))
            {
                @event.Comments.Add(new Comment
                {
                    User = users[comment.User],
                    Text = comment.Text,
                    CreatedAt = createdAt.AddHours(2 + index * 4)
                });
            }

            if (seed.Winner is not null)
            {
                Settle(@event, outcomes[seed.Winner], createdAt.AddDays(5));
            }
            else if (seed.Cancelled)
            {
                Cancel(@event, createdAt.AddDays(3));
            }
        }

        await db.SaveChangesAsync(ct);

        logger.LogInformation("Seeded {Users} demo users and {Events} demo events", users.Count, created.Count);
    }

    private async Task<Dictionary<string, User>> CreateUsersAsync(CancellationToken ct)
    {
        var existing = await db.Users.Where(u => Usernames.Contains(u.Username)).ToListAsync(ct);
        var result = existing.ToDictionary(u => u.Username, StringComparer.OrdinalIgnoreCase);

        // One hash for all demo accounts keeps startup fast; they share the same password anyway.
        var passwordHash = passwordHasher.Hash(DemoPassword);

        foreach (var username in Usernames.Where(u => !result.ContainsKey(u)))
        {
            var user = new User
            {
                Username = username,
                Email = $"{username}@demo.local",
                PasswordHash = passwordHash,
                Role = UserRole.User,
                Balance = User.StartingBalance,
                CreatedAt = DateTime.UtcNow.AddDays(-30)
            };

            db.Users.Add(user);
            result[username] = user;
        }

        return result;
    }

    private static void Cancel(Event @event, DateTime closedAt)
    {
        foreach (var bet in @event.Bets)
        {
            bet.Payout = bet.Amount;
            bet.User.Balance += bet.Amount;
        }

        @event.IsClosed = true;
        @event.IsCancelled = true;
        @event.ClosedAt = closedAt;
    }

    private static void Settle(Event @event, Outcome winner, DateTime closedAt)
    {
        var bets = @event.Bets.ToList();
        var settlement = OddsCalculator.Settle(
            bets.Select((b, i) => new Stake(i, b.Outcome == winner ? 1 : 0, b.Amount, b.Odd)).ToList(),
            winningOutcomeId: 1);

        for (var i = 0; i < bets.Count; i++)
        {
            var payout = settlement.PayoutsByBetId[i];
            bets[i].Payout = payout;
            bets[i].User.Balance += payout;
        }

        @event.IsClosed = true;
        @event.ClosedAt = closedAt;
        @event.WinningOutcomeId = winner.Id;
    }
}
