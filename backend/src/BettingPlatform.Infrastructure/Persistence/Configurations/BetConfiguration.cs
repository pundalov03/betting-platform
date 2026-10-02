using BettingPlatform.Application.Abstractions.Persistence;
using BettingPlatform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BettingPlatform.Infrastructure.Persistence.Configurations;

public class BetConfiguration : IEntityTypeConfiguration<Bet>
{
    public void Configure(EntityTypeBuilder<Bet> builder)
    {
        builder.ToTable("Bets", t =>
            t.HasCheckConstraint("CK_Bets_Amount_Positive", "\"Amount\" > 0"));

        builder.HasKey(b => b.Id);

        builder.Property(b => b.Amount).HasPrecision(18, 2);
        builder.Property(b => b.Payout).HasPrecision(18, 2);
        builder.Property(b => b.Odd).HasPrecision(10, 2).HasDefaultValue(1.0m);
        builder.Property(b => b.CreatedAt).HasDefaultValueSql("now()");

        builder.HasOne(b => b.User)
            .WithMany(u => u.Bets)
            .HasForeignKey(b => b.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(b => b.Event)
            .WithMany(e => e.Bets)
            .HasForeignKey(b => b.EventId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(b => b.Outcome)
            .WithMany(o => o.Bets)
            .HasForeignKey(b => b.OutcomeId)
            .OnDelete(DeleteBehavior.Restrict);

        // One bet per user per event is also guaranteed by the database,
        // so concurrent requests cannot slip past the service-level check.
        builder.HasIndex(b => new { b.UserId, b.EventId })
            .IsUnique()
            .HasDatabaseName(ConstraintNames.BetsUserEventUnique);

        builder.HasIndex(b => b.OutcomeId);
    }
}
