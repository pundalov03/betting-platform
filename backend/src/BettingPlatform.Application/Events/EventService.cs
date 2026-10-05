using BettingPlatform.Application.Abstractions.Persistence;
using BettingPlatform.Application.Betting;
using BettingPlatform.Application.Common.Exceptions;
using BettingPlatform.Domain.Entities;

namespace BettingPlatform.Application.Events;

public sealed class EventService(
    IEventRepository events,
    IBetRepository bets,
    IUserRepository users,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider) : IEventService
{
    public async Task<IReadOnlyList<EventSummaryDto>> GetEventsAsync(EventStatusFilter status, CancellationToken ct = default)
    {
        var list = await events.GetListAsync(status, ct);
        if (list.Count == 0)
        {
            return [];
        }

        var pools = await events.GetOutcomePoolsAsync(list.Select(e => e.Id).ToList(), ct);
        return list.Select(e => e.ToSummaryDto(pools)).ToList();
    }

    public async Task<EventDetailsDto> GetEventAsync(int id, int? currentUserId, CancellationToken ct = default)
    {
        var @event = await events.GetDetailsAsync(id, ct)
                     ?? throw NotFoundException.For(nameof(Event), id);

        return @event.ToDetailsDto(currentUserId);
    }

    public async Task<EventDetailsDto> CreateEventAsync(CreateEventRequest request, CancellationToken ct = default)
    {
        var outcomeTitles = NormalizeOutcomes(request.Outcomes);
        if (outcomeTitles.Count < 2)
        {
            throw new BusinessRuleException("An event needs at least two distinct, non-empty outcomes.");
        }

        var @event = new Event
        {
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            CreatedAt = timeProvider.GetUtcNow().UtcDateTime,
            Outcomes = outcomeTitles.Select(t => new Outcome { Title = t }).ToList()
        };

        events.Add(@event);
        await unitOfWork.SaveChangesAsync(ct);

        return await GetEventAsync(@event.Id, null, ct);
    }

    public async Task<EventDetailsDto> UpdateEventAsync(int id, UpdateEventRequest request, CancellationToken ct = default)
    {
        var @event = await GetOpenEventAsync(id, ct);

        @event.Title = request.Title.Trim();
        @event.Description = request.Description.Trim();
        await unitOfWork.SaveChangesAsync(ct);

        return await GetEventAsync(id, null, ct);
    }

    public async Task<EventDetailsDto> AddOutcomeAsync(int id, AddOutcomeRequest request, CancellationToken ct = default)
    {
        var @event = await GetOpenEventAsync(id, ct);
        var title = request.Title.Trim();

        if (@event.Outcomes.Any(o => string.Equals(o.Title, title, StringComparison.OrdinalIgnoreCase)))
        {
            throw new ConflictException($"Outcome '{title}' already exists for this event.");
        }

        @event.Outcomes.Add(new Outcome { Title = title });
        await unitOfWork.SaveChangesAsync(ct);

        return await GetEventAsync(id, null, ct);
    }

    public async Task<EventResolutionDto> ResolveEventAsync(int id, ResolveEventRequest request, CancellationToken ct = default)
    {
        var winningOutcomeId = request.WinningOutcomeId
                               ?? throw new BusinessRuleException("Winning outcome must be specified.");

        var @event = await GetOpenEventAsync(id, ct);
        if (@event.Outcomes.All(o => o.Id != winningOutcomeId))
        {
            throw new BusinessRuleException("The winning outcome does not belong to this event.");
        }

        await using var transaction = await unitOfWork.BeginTransactionAsync(ct);

        // The conditional update takes the row lock and waits for in-flight bets on this
        // event to commit, so every accepted bet is settled.
        var closed = await events.TryCloseAsync(id, winningOutcomeId, timeProvider.GetUtcNow().UtcDateTime, ct);
        if (!closed)
        {
            throw new ConflictException("This event has already been resolved.");
        }

        var eventBets = await bets.GetByEventForUpdateAsync(id, ct);
        var settlement = OddsCalculator.Settle(
            eventBets.Select(b => new Stake(b.Id, b.OutcomeId, b.Amount, b.Odd)).ToList(),
            winningOutcomeId);

        foreach (var bet in eventBets)
        {
            bet.Payout = settlement.PayoutsByBetId[bet.Id];
        }

        var creditsByUser = eventBets
            .Where(b => b.Payout > 0m)
            .GroupBy(b => b.UserId)
            .Select(g => (UserId: g.Key, Amount: g.Sum(b => b.Payout!.Value)));

        foreach (var (userId, amount) in creditsByUser)
        {
            await users.CreditAsync(userId, amount, ct);
        }

        await unitOfWork.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return new EventResolutionDto(
            id,
            winningOutcomeId,
            settlement.TotalPool,
            settlement.WinningPool,
            WinnersCount: eventBets.Count(b => b.OutcomeId == winningOutcomeId),
            settlement.TotalPaidOut);
    }

    public async Task<EventCancellationDto> CancelEventAsync(int id, CancellationToken ct = default)
    {
        await GetOpenEventAsync(id, ct);

        await using var transaction = await unitOfWork.BeginTransactionAsync(ct);

        // Same locking as resolution: waits for in-flight bets, so every accepted stake is refunded.
        var cancelled = await events.TryCancelAsync(id, timeProvider.GetUtcNow().UtcDateTime, ct);
        if (!cancelled)
        {
            throw new ConflictException("This event is already closed.");
        }

        var eventBets = await bets.GetByEventForUpdateAsync(id, ct);
        foreach (var bet in eventBets)
        {
            bet.Payout = bet.Amount;
        }

        var refundsByUser = eventBets
            .GroupBy(b => b.UserId)
            .Select(g => (UserId: g.Key, Amount: g.Sum(b => b.Amount)));

        foreach (var (userId, amount) in refundsByUser)
        {
            await users.CreditAsync(userId, amount, ct);
        }

        await unitOfWork.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return new EventCancellationDto(id, eventBets.Count, eventBets.Sum(b => b.Amount));
    }

    private async Task<Event> GetOpenEventAsync(int id, CancellationToken ct)
    {
        var @event = await events.GetWithOutcomesAsync(id, ct)
                     ?? throw NotFoundException.For(nameof(Event), id);

        if (@event.IsClosed)
        {
            throw new ConflictException("This event is already closed.");
        }

        return @event;
    }

    private static List<string> NormalizeOutcomes(IEnumerable<string> outcomes) =>
        outcomes
            .Select(o => o?.Trim() ?? string.Empty)
            .Where(o => o.Length > 0)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
}
