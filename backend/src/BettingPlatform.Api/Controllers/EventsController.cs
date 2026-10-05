using BettingPlatform.Api.Extensions;
using BettingPlatform.Application.Abstractions.Persistence;
using BettingPlatform.Application.Events;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BettingPlatform.Api.Controllers;

[ApiController]
[Route("api/events")]
[Produces("application/json")]
public sealed class EventsController(IEventService eventService) : ControllerBase
{
    /// <summary>Lists events with the current pool and live odds for every outcome.</summary>
    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType<IReadOnlyList<EventSummaryDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<EventSummaryDto>>> GetAll(
        [FromQuery] EventStatusFilter status = EventStatusFilter.All,
        CancellationToken ct = default) =>
        Ok(await eventService.GetEventsAsync(status, ct));

    /// <summary>Single event with outcomes, bets and comments.</summary>
    [HttpGet("{id:int}")]
    [AllowAnonymous]
    [ProducesResponseType<EventDetailsDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<EventDetailsDto>> GetById(int id, CancellationToken ct)
    {
        int? userId = User.Identity?.IsAuthenticated == true ? User.GetUserId() : null;
        return Ok(await eventService.GetEventAsync(id, userId, ct));
    }

    [HttpPost]
    [Authorize(Policy = AuthenticationExtensions.AdminPolicy)]
    [ProducesResponseType<EventDetailsDto>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<EventDetailsDto>> Create(CreateEventRequest request, CancellationToken ct)
    {
        var created = await eventService.CreateEventAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    [Authorize(Policy = AuthenticationExtensions.AdminPolicy)]
    [ProducesResponseType<EventDetailsDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<EventDetailsDto>> Update(int id, UpdateEventRequest request, CancellationToken ct) =>
        Ok(await eventService.UpdateEventAsync(id, request, ct));

    [HttpPost("{id:int}/outcomes")]
    [Authorize(Policy = AuthenticationExtensions.AdminPolicy)]
    [ProducesResponseType<EventDetailsDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<EventDetailsDto>> AddOutcome(int id, AddOutcomeRequest request, CancellationToken ct) =>
        Ok(await eventService.AddOutcomeAsync(id, request, ct));

    /// <summary>Closes the event, fixes the winning outcome and pays out the winners.</summary>
    [HttpPost("{id:int}/resolve")]
    [Authorize(Policy = AuthenticationExtensions.AdminPolicy)]
    [ProducesResponseType<EventResolutionDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<EventResolutionDto>> Resolve(int id, ResolveEventRequest request, CancellationToken ct) =>
        Ok(await eventService.ResolveEventAsync(id, request, ct));

    /// <summary>Closes the event without a winner and refunds every stake.</summary>
    [HttpPost("{id:int}/cancel")]
    [Authorize(Policy = AuthenticationExtensions.AdminPolicy)]
    [ProducesResponseType<EventCancellationDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<EventCancellationDto>> Cancel(int id, CancellationToken ct) =>
        Ok(await eventService.CancelEventAsync(id, ct));
}
