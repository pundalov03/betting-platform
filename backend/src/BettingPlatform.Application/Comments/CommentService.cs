using BettingPlatform.Application.Abstractions.Persistence;
using BettingPlatform.Application.Common.Exceptions;
using BettingPlatform.Domain.Entities;

namespace BettingPlatform.Application.Comments;

public sealed class CommentService(
    IEventRepository events,
    ICommentRepository comments,
    IUserRepository users,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommentService
{
    public async Task<CommentDto> AddCommentAsync(int userId, int eventId, AddCommentRequest request, CancellationToken ct = default)
    {
        var text = request.Text.Trim();
        if (text.Length == 0)
        {
            throw new BusinessRuleException("Comment cannot be empty.");
        }

        if (!await events.ExistsAsync(eventId, ct))
        {
            throw NotFoundException.For(nameof(Event), eventId);
        }

        var user = await users.GetByIdAsync(userId, ct)
                   ?? throw NotFoundException.For(nameof(User), userId);

        var comment = new Comment
        {
            UserId = userId,
            EventId = eventId,
            Text = text,
            CreatedAt = timeProvider.GetUtcNow().UtcDateTime
        };

        comments.Add(comment);
        await unitOfWork.SaveChangesAsync(ct);

        return new CommentDto(comment.Id, user.Id, user.Username, eventId, comment.Text, comment.CreatedAt);
    }
}
