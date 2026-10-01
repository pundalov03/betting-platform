using BettingPlatform.Domain.Entities;

namespace BettingPlatform.Application.Abstractions.Security;

public interface IJwtTokenGenerator
{
    (string Token, DateTime ExpiresAt) Generate(User user);
}
