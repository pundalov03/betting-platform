using BettingPlatform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace BettingPlatform.Infrastructure.Persistence;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public const string CaseInsensitiveCollation = "case_insensitive";

    public DbSet<User> Users => Set<User>();
    public DbSet<Event> Events => Set<Event>();
    public DbSet<Outcome> Outcomes => Set<Outcome>();
    public DbSet<Bet> Bets => Set<Bet>();
    public DbSet<Comment> Comments => Set<Comment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // ICU collation so that "Alice" and "alice" are treated as the same username.
        modelBuilder.HasCollation(CaseInsensitiveCollation, locale: "und-u-ks-level2", provider: "icu", deterministic: false);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }
}
