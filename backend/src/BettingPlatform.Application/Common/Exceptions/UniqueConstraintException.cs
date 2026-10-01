namespace BettingPlatform.Application.Common.Exceptions;

/// <summary>
/// Raised by the persistence layer when a write violates a unique index.
/// Services catch it to translate the violation into a meaningful business error.
/// </summary>
public sealed class UniqueConstraintException(string? constraintName, Exception innerException)
    : Exception($"Unique constraint '{constraintName}' was violated.", innerException)
{
    public string? ConstraintName { get; } = constraintName;
}
