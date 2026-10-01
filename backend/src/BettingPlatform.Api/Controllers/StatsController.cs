using BettingPlatform.Application.Stats;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BettingPlatform.Api.Controllers;

[ApiController]
[Route("api/stats")]
[AllowAnonymous]
[Produces("application/json")]
public sealed class StatsController(IStatsService statsService) : ControllerBase
{
    /// <summary>Top events by total amount staked, then by number of bets.</summary>
    [HttpGet("popular-events")]
    [ProducesResponseType<IReadOnlyList<PopularEventDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<PopularEventDto>>> PopularEvents(
        [FromQuery] int take = 5, CancellationToken ct = default) =>
        Ok(await statsService.GetPopularEventsAsync(take, ct));

    /// <summary>Top users by current balance.</summary>
    [HttpGet("leaderboard")]
    [ProducesResponseType<IReadOnlyList<LeaderboardEntryDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<LeaderboardEntryDto>>> Leaderboard(
        [FromQuery] int take = 10, CancellationToken ct = default) =>
        Ok(await statsService.GetLeaderboardAsync(take, ct));
}
