namespace BettingPlatform.Application.Betting;

/// <summary>
/// Odds are driven by the crowd: every stake goes into the event pool and
///
///   odd(X) = total pool of the event / total staked on outcome X
///
/// A bet locks the odd that is current when it is placed, and a winning bet
/// is paid <c>amount * lockedOdd</c> regardless of how the odds move afterwards.
/// </summary>
public static class OddsCalculator
{
    /// <summary>
    /// Floor for every odd. It also applies when an outcome has no stakes yet and the formula
    /// is undefined, so even the first bet on an outcome (or a bet on a heavy favourite) can win something.
    /// </summary>
    public const decimal MinimumOdd = 1.10m;

    public static decimal CalculateOdd(decimal totalPool, decimal outcomePool)
    {
        if (outcomePool <= 0m || totalPool <= 0m)
        {
            return MinimumOdd;
        }

        return Math.Max(MinimumOdd, totalPool / outcomePool);
    }

    /// <summary>
    /// Odd rounded to two decimals. This is the value shown to players and the one a bet locks,
    /// so what the player sees is exactly what they get.
    /// </summary>
    public static decimal CalculateDisplayOdd(decimal totalPool, decimal outcomePool) =>
        Math.Round(CalculateOdd(totalPool, outcomePool), 2, MidpointRounding.AwayFromZero);

    /// <summary>
    /// Payout of every stake once the event is settled: winning stakes receive
    /// <c>amount * lockedOdd</c> rounded to the cent, losing stakes receive zero.
    /// </summary>
    public static SettlementResult Settle(IReadOnlyCollection<Stake> stakes, int winningOutcomeId)
    {
        var payouts = stakes.ToDictionary(
            s => s.BetId,
            s => s.OutcomeId == winningOutcomeId
                ? Math.Round(s.Amount * s.Odd, 2, MidpointRounding.AwayFromZero)
                : 0m);

        return new SettlementResult(
            TotalPool: stakes.Sum(s => s.Amount),
            WinningPool: stakes.Where(s => s.OutcomeId == winningOutcomeId).Sum(s => s.Amount),
            TotalPaidOut: payouts.Values.Sum(),
            PayoutsByBetId: payouts);
    }
}

public readonly record struct Stake(int BetId, int OutcomeId, decimal Amount, decimal Odd);

public sealed record SettlementResult(
    decimal TotalPool,
    decimal WinningPool,
    decimal TotalPaidOut,
    IReadOnlyDictionary<int, decimal> PayoutsByBetId);
