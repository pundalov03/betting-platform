using System.ComponentModel.DataAnnotations;
using BettingPlatform.Application.Bets;
using BettingPlatform.Application.Comments;

namespace BettingPlatform.Application.Events;

public sealed record OutcomeDto(
    int Id,
    string Title,
    decimal TotalAmount,
    int BetsCount,
    decimal Odd,
    bool IsWinner);

public record EventSummaryDto
{
    public int Id { get; init; }
    public string Title { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public DateTime CreatedAt { get; init; }
    public bool IsClosed { get; init; }
    public bool IsCancelled { get; init; }
    public DateTime? ClosedAt { get; init; }
    public int? WinningOutcomeId { get; init; }
    public decimal TotalPool { get; init; }
    public int BetsCount { get; init; }
    public IReadOnlyList<OutcomeDto> Outcomes { get; init; } = [];
}

public sealed record EventDetailsDto : EventSummaryDto
{
    public IReadOnlyList<BetDto> Bets { get; init; } = [];
    public IReadOnlyList<CommentDto> Comments { get; init; } = [];

    /// <summary>The current user's bet on this event, if any.</summary>
    public BetDto? MyBet { get; init; }
}

public sealed record CreateEventRequest
{
    [Required, StringLength(200, MinimumLength = 3)]
    public string Title { get; init; } = string.Empty;

    [StringLength(4000)]
    public string Description { get; init; } = string.Empty;

    [Required, MinLength(2, ErrorMessage = "An event needs at least two outcomes.")]
    [MaxLength(20, ErrorMessage = "An event can have at most 20 outcomes.")]
    public IReadOnlyList<string> Outcomes { get; init; } = [];
}

public sealed record UpdateEventRequest
{
    [Required, StringLength(200, MinimumLength = 3)]
    public string Title { get; init; } = string.Empty;

    [StringLength(4000)]
    public string Description { get; init; } = string.Empty;
}

public sealed record AddOutcomeRequest
{
    [Required, StringLength(200, MinimumLength = 1)]
    public string Title { get; init; } = string.Empty;
}

public sealed record ResolveEventRequest
{
    [Required]
    public int? WinningOutcomeId { get; init; }
}

public sealed record EventCancellationDto(int EventId, int RefundedBets, decimal TotalRefunded);

public sealed record EventResolutionDto(
    int EventId,
    int WinningOutcomeId,
    decimal TotalPool,
    decimal WinningPool,
    int WinnersCount,
    decimal TotalPaidOut);
