using BettingPlatform.Application.Betting;

namespace BettingPlatform.Tests;

public class OddsCalculatorTests
{
    [Theory]
    [InlineData(100, 25, 4.0)]
    [InlineData(30, 10, 3.0)]
    [InlineData(11, 10, 1.1)]
    public void CalculateOdd_DividesTotalPoolByOutcomePool(decimal total, decimal outcome, decimal expected)
    {
        Assert.Equal(expected, OddsCalculator.CalculateOdd(total, outcome));
    }

    [Theory]
    [InlineData(0, 0)]
    [InlineData(50, 0)]
    public void CalculateOdd_ReturnsMinimum_WhenOutcomeHasNoStakes(decimal total, decimal outcome)
    {
        Assert.Equal(OddsCalculator.MinimumOdd, OddsCalculator.CalculateOdd(total, outcome));
    }

    [Theory]
    [InlineData(100, 100)]
    [InlineData(10, 9.5)]
    public void CalculateOdd_NeverGoesBelowMinimum(decimal total, decimal outcome)
    {
        Assert.Equal(1.10m, OddsCalculator.CalculateOdd(total, outcome));
    }

    [Fact]
    public void CalculateDisplayOdd_RoundsToTwoDecimals()
    {
        Assert.Equal(3.33m, OddsCalculator.CalculateDisplayOdd(10m, 3m));
        Assert.Equal(28m, OddsCalculator.CalculateDisplayOdd(14m, 0.5m));
    }

    [Fact]
    public void Settle_PaysWinnersAmountTimesLockedOdd()
    {
        var stakes = new[]
        {
            new Stake(BetId: 1, OutcomeId: 10, Amount: 10m, Odd: 28m),
            new Stake(BetId: 2, OutcomeId: 10, Amount: 3m, Odd: 1.5m),
            new Stake(BetId: 3, OutcomeId: 20, Amount: 5m, Odd: 4m)
        };

        var result = OddsCalculator.Settle(stakes, winningOutcomeId: 10);

        Assert.Equal(280m, result.PayoutsByBetId[1]);
        Assert.Equal(4.5m, result.PayoutsByBetId[2]);
        Assert.Equal(0m, result.PayoutsByBetId[3]);
        Assert.Equal(284.5m, result.TotalPaidOut);
        Assert.Equal(18m, result.TotalPool);
        Assert.Equal(13m, result.WinningPool);
    }

    [Fact]
    public void Settle_RoundsPayoutToTheCent()
    {
        var result = OddsCalculator.Settle([new Stake(1, 1, 1.5m, 3.33m)], winningOutcomeId: 1);

        Assert.Equal(5.00m, result.PayoutsByBetId[1]); // 4.995 -> 5.00
    }

    [Fact]
    public void Settle_PaysNothing_WhenNobodyBackedTheWinner()
    {
        var stakes = new[]
        {
            new Stake(1, 1, 4m, 2m),
            new Stake(2, 2, 6m, 1.5m)
        };

        var result = OddsCalculator.Settle(stakes, winningOutcomeId: 3);

        Assert.All(result.PayoutsByBetId.Values, payout => Assert.Equal(0m, payout));
        Assert.Equal(0m, result.TotalPaidOut);
    }

    [Fact]
    public void Settle_WithNoStakes_ProducesEmptyResult()
    {
        var result = OddsCalculator.Settle([], winningOutcomeId: 1);

        Assert.Empty(result.PayoutsByBetId);
        Assert.Equal(0m, result.TotalPool);
    }
}
