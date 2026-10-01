using BettingPlatform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BettingPlatform.Infrastructure.Persistence.Configurations;

public class OutcomeConfiguration : IEntityTypeConfiguration<Outcome>
{
    public void Configure(EntityTypeBuilder<Outcome> builder)
    {
        builder.ToTable("Outcomes");

        builder.HasKey(o => o.Id);

        builder.Property(o => o.Title).HasMaxLength(200).IsRequired();

        builder.HasIndex(o => new { o.EventId, o.Title }).IsUnique();
    }
}
