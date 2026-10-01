namespace BettingPlatform.Application.Betting;

/// <summary>
/// Pari-mutuel odds: every stake goes into a single pool per event and
/// the pool is shared among those who backed the winning outcome.
///
///   odd(X) = total pool of the event / total staked on outcome X
/// </summary>
public static class OddsCalculator
{
    /// <summary>Displayed when an outcome has no stakes yet and its odd is undefined.</summary>
    public const decimal DefaultOdd = 1.0m;

    public static decimal CalculateOdd(decimal totalPool, decimal outcomePool)
    {
        if (outcomePool <= 0m || totalPool <= 0m)
        {
            return DefaultOdd;
        }

        return totalPool / outcomePool;
    }

    /// <summary>Odd rounded for presentation purposes.</summary>
    public static decimal CalculateDisplayOdd(decimal totalPool, decimal outcomePool) =>
        Math.Round(CalculateOdd(totalPool, outcomePool), 2, MidpointRounding.AwayFromZero);

    /// <summary>
    /// Calculates the amount credited for every stake once the event is settled.
    /// <para>
    /// Winning stakes receive <c>amount * finalOdd</c>; losing stakes receive zero.
    /// Each payout is rounded down to the cent so the sum of payouts never exceeds the pool.
    /// </para>
    /// <para>
    /// If nobody backed the winning outcome there is no one to distribute the pool to,
    /// so every stake is refunded in full instead of being silently kept by the house.
    /// </para>
    /// </summary>
    public static SettlementResult Settle(IReadOnlyCollection<Stake> stakes, int winningOutcomeId)
    {
        var totalPool = stakes.Sum(s => s.Amount);
        var winningPool = stakes.Where(s => s.OutcomeId == winningOutcomeId).Sum(s => s.Amount);

        if (winningPool == 0m)
        {
            var refunds = stakes.ToDictionary(s => s.BetId, s => s.Amount);
            return new SettlementResult(totalPool, winningPool, DefaultOdd, refunds, IsRefund: stakes.Count > 0);
        }

        var finalOdd = CalculateOdd(totalPool, winningPool);

        var payouts = stakes.ToDictionary(
            s => s.BetId,
            s => s.OutcomeId == winningOutcomeId
                ? Math.Round(s.Amount * finalOdd, 2, MidpointRounding.ToZero)
                : 0m);

        return new SettlementResult(totalPool, winningPool, finalOdd, payouts, IsRefund: false);
    }
}

public readonly record struct Stake(int BetId, int OutcomeId, decimal Amount);

public sealed record SettlementResult(
    decimal TotalPool,
    decimal WinningPool,
    decimal FinalOdd,
    IReadOnlyDictionary<int, decimal> PayoutsByBetId,
    bool IsRefund);
