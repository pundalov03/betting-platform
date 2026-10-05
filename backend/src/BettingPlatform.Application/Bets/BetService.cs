using BettingPlatform.Application.Abstractions.Persistence;
using BettingPlatform.Application.Betting;
using BettingPlatform.Application.Common.Exceptions;
using BettingPlatform.Application.Events;
using BettingPlatform.Domain.Entities;

namespace BettingPlatform.Application.Bets;

public sealed class BetService(
    IEventRepository events,
    IBetRepository bets,
    IUserRepository users,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider) : IBetService
{
    public async Task<PlaceBetResponse> PlaceBetAsync(int userId, PlaceBetRequest request, CancellationToken ct = default)
    {
        var eventId = request.EventId ?? throw new BusinessRuleException("Event must be specified.");
        var outcomeId = request.OutcomeId ?? throw new BusinessRuleException("Outcome must be specified.");
        var amount = request.Amount ?? throw new BusinessRuleException("Amount must be specified.");

        if (amount <= 0m)
        {
            throw new BusinessRuleException("Bet amount must be greater than zero.");
        }

        if (decimal.Round(amount, 2) != amount)
        {
            throw new BusinessRuleException("Bet amount can have at most two decimal places.");
        }

        var @event = await events.GetWithOutcomesAsync(eventId, ct)
                     ?? throw NotFoundException.For(nameof(Event), eventId);

        if (@event.IsClosed)
        {
            throw new BusinessRuleException("Betting on this event is closed.");
        }

        var outcome = @event.Outcomes.FirstOrDefault(o => o.Id == outcomeId)
                      ?? throw new BusinessRuleException("The selected outcome does not belong to this event.");

        if (await bets.ExistsAsync(userId, eventId, ct))
        {
            throw new ConflictException("You have already placed a bet on this event.");
        }

        await using var transaction = await unitOfWork.BeginTransactionAsync(ct);

        // Re-check under a lock: the event may have been resolved after it was read above.
        if (!await events.LockIfOpenAsync(eventId, ct))
        {
            throw new BusinessRuleException("Betting on this event is closed.");
        }

        // The odd is locked at the moment of placement; the stake itself does not affect it.
        var odd = await GetCurrentOddAsync(eventId, outcome.Id, ct);
        if (request.ExpectedOdd is { } expected && expected != odd)
        {
            throw new ConflictException(
                $"The odd for '{outcome.Title}' has changed from {expected:0.00} to {odd:0.00}. Please review your bet.");
        }

        if (!await users.TryDebitAsync(userId, amount, ct))
        {
            var balance = await users.GetBalanceAsync(userId, ct)
                          ?? throw NotFoundException.For(nameof(User), userId);

            throw new BusinessRuleException(
                $"Insufficient balance. Available: {balance:0.00} BYN, requested: {amount:0.00} BYN.");
        }

        var bet = new Bet
        {
            UserId = userId,
            EventId = eventId,
            OutcomeId = outcome.Id,
            Amount = amount,
            Odd = odd,
            CreatedAt = timeProvider.GetUtcNow().UtcDateTime
        };

        bets.Add(bet);

        try
        {
            await unitOfWork.SaveChangesAsync(ct);
        }
        catch (UniqueConstraintException ex) when (ex.ConstraintName == ConstraintNames.BetsUserEventUnique)
        {
            throw new ConflictException("You have already placed a bet on this event.");
        }

        await transaction.CommitAsync(ct);

        var user = await users.GetByIdAsync(userId, ct)
                   ?? throw NotFoundException.For(nameof(User), userId);

        var dto = new BetDto(
            bet.Id, user.Id, user.Username, eventId, outcome.Id, outcome.Title, bet.Amount, bet.Odd, null, bet.CreatedAt);

        return new PlaceBetResponse(dto, user.Balance);
    }

    private async Task<decimal> GetCurrentOddAsync(int eventId, int outcomeId, CancellationToken ct)
    {
        var pools = await events.GetOutcomePoolsAsync([eventId], ct);
        var totalPool = pools.Values.Sum(p => p.TotalAmount);
        var outcomePool = pools.TryGetValue(outcomeId, out var pool) ? pool.TotalAmount : 0m;

        return OddsCalculator.CalculateDisplayOdd(totalPool, outcomePool);
    }

    public async Task<IReadOnlyList<MyBetDto>> GetUserBetsAsync(int userId, CancellationToken ct = default)
    {
        var userBets = await bets.GetByUserAsync(userId, ct);

        return userBets
            .Select(b => new MyBetDto(
                b.Id,
                b.EventId,
                b.Event.Title,
                b.Event.IsClosed,
                b.Event.IsCancelled,
                b.OutcomeId,
                b.Outcome.Title,
                b.Event.IsClosed && !b.Event.IsCancelled ? b.Event.WinningOutcomeId == b.OutcomeId : null,
                b.Amount,
                b.Odd,
                b.Payout,
                b.CreatedAt))
            .ToList();
    }
}
