using BettingPlatform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BettingPlatform.Infrastructure.Persistence.Configurations;

public class EventConfiguration : IEntityTypeConfiguration<Event>
{
    public void Configure(EntityTypeBuilder<Event> builder)
    {
        builder.ToTable("Events");

        builder.HasKey(e => e.Id);

        builder.Property(e => e.Title).HasMaxLength(200).IsRequired();
        builder.Property(e => e.Description).HasMaxLength(4000).IsRequired();
        builder.Property(e => e.CreatedAt).HasDefaultValueSql("now()");

        builder.HasMany(e => e.Outcomes)
            .WithOne(o => o.Event)
            .HasForeignKey(o => o.EventId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(e => e.WinningOutcome)
            .WithMany()
            .HasForeignKey(e => e.WinningOutcomeId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(e => new { e.IsClosed, e.CreatedAt });
    }
}
