using System.ComponentModel.DataAnnotations;

namespace BettingPlatform.Application.Comments;

public sealed record CommentDto(int Id, int UserId, string Username, int EventId, string Text, DateTime CreatedAt);

public sealed record AddCommentRequest
{
    [Required, StringLength(1000, MinimumLength = 1)]
    public string Text { get; init; } = string.Empty;
}
