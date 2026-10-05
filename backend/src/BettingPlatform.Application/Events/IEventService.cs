using BettingPlatform.Application.Abstractions.Persistence;

namespace BettingPlatform.Application.Events;

public interface IEventService
{
    Task<IReadOnlyList<EventSummaryDto>> GetEventsAsync(EventStatusFilter status, CancellationToken ct = default);
    Task<EventDetailsDto> GetEventAsync(int id, int? currentUserId, CancellationToken ct = default);
    Task<EventDetailsDto> CreateEventAsync(CreateEventRequest request, CancellationToken ct = default);
    Task<EventDetailsDto> UpdateEventAsync(int id, UpdateEventRequest request, CancellationToken ct = default);
    Task<EventDetailsDto> AddOutcomeAsync(int id, AddOutcomeRequest request, CancellationToken ct = default);
    Task<EventResolutionDto> ResolveEventAsync(int id, ResolveEventRequest request, CancellationToken ct = default);
    Task<EventCancellationDto> CancelEventAsync(int id, CancellationToken ct = default);
}
