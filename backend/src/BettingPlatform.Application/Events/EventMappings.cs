using BettingPlatform.Application.Abstractions.Persistence;
using BettingPlatform.Application.Betting;
using BettingPlatform.Application.Bets;
using BettingPlatform.Application.Comments;
using BettingPlatform.Domain.Entities;

namespace BettingPlatform.Application.Events;

internal static class EventMappings
{
    public static EventSummaryDto ToSummaryDto(this Event @event, IReadOnlyDictionary<int, OutcomePool> pools)
    {
        var (outcomes, totalPool, betsCount) = BuildOutcomes(@event, pools);

        return new EventSummaryDto
        {
            Id = @event.Id,
            Title = @event.Title,
            Description = @event.Description,
            CreatedAt = @event.CreatedAt,
            IsClosed = @event.IsClosed,
            IsCancelled = @event.IsCancelled,
            ClosedAt = @event.ClosedAt,
            WinningOutcomeId = @event.WinningOutcomeId,
            TotalPool = totalPool,
            BetsCount = betsCount,
            Outcomes = outcomes
        };
    }

    public static EventDetailsDto ToDetailsDto(this Event @event, int? currentUserId)
    {
        var pools = @event.Bets
            .GroupBy(b => b.OutcomeId)
            .ToDictionary(g => g.Key, g => new OutcomePool(g.Key, g.Sum(b => b.Amount), g.Count()));

        var (outcomes, totalPool, betsCount) = BuildOutcomes(@event, pools);

        var bets = @event.Bets
            .OrderByDescending(b => b.CreatedAt)
            .Select(b => b.ToDto())
            .ToList();

        return new EventDetailsDto
        {
            Id = @event.Id,
            Title = @event.Title,
            Description = @event.Description,
            CreatedAt = @event.CreatedAt,
            IsClosed = @event.IsClosed,
            IsCancelled = @event.IsCancelled,
            ClosedAt = @event.ClosedAt,
            WinningOutcomeId = @event.WinningOutcomeId,
            TotalPool = totalPool,
            BetsCount = betsCount,
            Outcomes = outcomes,
            Bets = bets,
            Comments = @event.Comments
                .OrderByDescending(c => c.CreatedAt)
                .Select(c => c.ToDto())
                .ToList(),
            MyBet = currentUserId is null ? null : bets.FirstOrDefault(b => b.UserId == currentUserId)
        };
    }

    public static BetDto ToDto(this Bet bet) => new(
        bet.Id,
        bet.UserId,
        bet.User?.Username ?? string.Empty,
        bet.EventId,
        bet.OutcomeId,
        bet.Outcome?.Title ?? string.Empty,
        bet.Amount,
        bet.Odd,
        bet.Payout,
        bet.CreatedAt);

    public static CommentDto ToDto(this Comment comment) => new(
        comment.Id,
        comment.UserId,
        comment.User?.Username ?? string.Empty,
        comment.EventId,
        comment.Text,
        comment.CreatedAt);

    private static (IReadOnlyList<OutcomeDto> Outcomes, decimal TotalPool, int BetsCount) BuildOutcomes(
        Event @event,
        IReadOnlyDictionary<int, OutcomePool> pools)
    {
        var eventPools = @event.Outcomes
            .Select(o => pools.TryGetValue(o.Id, out var pool) ? pool : new OutcomePool(o.Id, 0m, 0))
            .ToList();

        var totalPool = eventPools.Sum(p => p.TotalAmount);
        var betsCount = eventPools.Sum(p => p.BetsCount);

        var outcomes = @event.Outcomes
            .OrderBy(o => o.Id)
            .Select(o =>
            {
                var pool = eventPools.First(p => p.OutcomeId == o.Id);
                return new OutcomeDto(
                    o.Id,
                    o.Title,
                    pool.TotalAmount,
                    pool.BetsCount,
                    OddsCalculator.CalculateDisplayOdd(totalPool, pool.TotalAmount),
                    @event.WinningOutcomeId == o.Id);
            })
            .ToList();

        return (outcomes, totalPool, betsCount);
    }
}
