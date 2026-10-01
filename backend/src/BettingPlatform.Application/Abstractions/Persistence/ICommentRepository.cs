using BettingPlatform.Domain.Entities;

namespace BettingPlatform.Application.Abstractions.Persistence;

public interface ICommentRepository
{
    void Add(Comment comment);
}
