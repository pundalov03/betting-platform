using BettingPlatform.Application.Betting;

namespace BettingPlatform.Tests;

public class OddsCalculatorTests
{
    [Theory]
    [InlineData(100, 25, 4.0)]
    [InlineData(100, 100, 1.0)]
    [InlineData(30, 10, 3.0)]
    public void CalculateOdd_DividesTotalPoolByOutcomePool(decimal total, decimal outcome, decimal expected)
    {
        Assert.Equal(expected, OddsCalculator.CalculateOdd(total, outcome));
    }

    [Theory]
    [InlineData(0, 0)]
    [InlineData(50, 0)]
    public void CalculateOdd_ReturnsDefault_WhenOutcomeHasNoStakes(decimal total, decimal outcome)
    {
        Assert.Equal(OddsCalculator.DefaultOdd, OddsCalculator.CalculateOdd(total, outcome));
    }

    [Fact]
    public void CalculateDisplayOdd_RoundsToTwoDecimals()
    {
        Assert.Equal(3.33m, OddsCalculator.CalculateDisplayOdd(10m, 3m));
    }

    [Fact]
    public void Settle_PaysWinnersAmountTimesFinalOdd()
    {
        var stakes = new[]
        {
            new Stake(BetId: 1, OutcomeId: 10, Amount: 5m),
            new Stake(BetId: 2, OutcomeId: 10, Amount: 15m),
            new Stake(BetId: 3, OutcomeId: 20, Amount: 20m)
        };

        var result = OddsCalculator.Settle(stakes, winningOutcomeId: 10);

        Assert.False(result.IsRefund);
        Assert.Equal(40m, result.TotalPool);
        Assert.Equal(20m, result.WinningPool);
        Assert.Equal(2m, result.FinalOdd);
        Assert.Equal(10m, result.PayoutsByBetId[1]);
        Assert.Equal(30m, result.PayoutsByBetId[2]);
        Assert.Equal(0m, result.PayoutsByBetId[3]);
    }

    [Fact]
    public void Settle_NeverPaysOutMoreThanThePool()
    {
        var stakes = new[]
        {
            new Stake(1, 1, 1m),
            new Stake(2, 1, 1m),
            new Stake(3, 1, 1m),
            new Stake(4, 2, 7m)
        };

        var result = OddsCalculator.Settle(stakes, winningOutcomeId: 1);

        // 10 / 3 = 3.333... per winner, rounded down to the cent.
        Assert.All(new[] { 1, 2, 3 }, id => Assert.Equal(3.33m, result.PayoutsByBetId[id]));
        Assert.True(result.PayoutsByBetId.Values.Sum() <= result.TotalPool);
    }

    [Fact]
    public void Settle_RefundsEveryone_WhenNobodyBackedTheWinner()
    {
        var stakes = new[]
        {
            new Stake(1, 1, 4m),
            new Stake(2, 2, 6m)
        };

        var result = OddsCalculator.Settle(stakes, winningOutcomeId: 3);

        Assert.True(result.IsRefund);
        Assert.Equal(4m, result.PayoutsByBetId[1]);
        Assert.Equal(6m, result.PayoutsByBetId[2]);
    }

    [Fact]
    public void Settle_WithNoStakes_ProducesEmptyResult()
    {
        var result = OddsCalculator.Settle([], winningOutcomeId: 1);

        Assert.False(result.IsRefund);
        Assert.Empty(result.PayoutsByBetId);
        Assert.Equal(0m, result.TotalPool);
    }
}
