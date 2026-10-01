namespace BettingPlatform.Application.Comments;

public interface ICommentService
{
    Task<CommentDto> AddCommentAsync(int userId, int eventId, AddCommentRequest request, CancellationToken ct = default);
}
