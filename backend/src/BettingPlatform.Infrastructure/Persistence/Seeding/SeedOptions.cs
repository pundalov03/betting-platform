namespace BettingPlatform.Infrastructure.Persistence.Seeding;

public sealed class SeedOptions
{
    public const string SectionName = "Seed";

    public bool ApplyMigrations { get; init; } = true;
    public bool DemoData { get; init; }
    public AdminAccount? Admin { get; init; }

    public sealed class AdminAccount
    {
        public string Username { get; init; } = string.Empty;
        public string Email { get; init; } = string.Empty;
        public string Password { get; init; } = string.Empty;
    }
}
