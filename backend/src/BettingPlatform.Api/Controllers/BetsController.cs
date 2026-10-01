using BettingPlatform.Api.Extensions;
using BettingPlatform.Application.Bets;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BettingPlatform.Api.Controllers;

[ApiController]
[Route("api/bets")]
[Authorize]
[Produces("application/json")]
public sealed class BetsController(IBetService betService) : ControllerBase
{
    /// <summary>Places a bet. Only one bet per event is allowed and the stake is taken from the balance.</summary>
    [HttpPost]
    [Authorize(Policy = AuthenticationExtensions.PlayerPolicy)]
    [ProducesResponseType<PlaceBetResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<PlaceBetResponse>> Place(PlaceBetRequest request, CancellationToken ct)
    {
        var response = await betService.PlaceBetAsync(User.GetUserId(), request, ct);
        return StatusCode(StatusCodes.Status201Created, response);
    }

    [HttpGet("my")]
    [ProducesResponseType<IReadOnlyList<MyBetDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<MyBetDto>>> GetMine(CancellationToken ct) =>
        Ok(await betService.GetUserBetsAsync(User.GetUserId(), ct));
}
