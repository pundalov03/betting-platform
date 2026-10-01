using BettingPlatform.Application.Abstractions.Persistence;
using BettingPlatform.Domain.Entities;

namespace BettingPlatform.Infrastructure.Persistence.Repositories;

public sealed class CommentRepository(AppDbContext db) : ICommentRepository
{
    public void Add(Comment comment) => db.Comments.Add(comment);
}
