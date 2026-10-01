using BettingPlatform.Application.Abstractions.Persistence;
using BettingPlatform.Application.Abstractions.Security;
using BettingPlatform.Application.Common.Exceptions;
using BettingPlatform.Domain.Entities;
using BettingPlatform.Domain.Enums;

namespace BettingPlatform.Application.Auth;

public sealed class AuthService(
    IUserRepository users,
    IUnitOfWork unitOfWork,
    IPasswordHasher passwordHasher,
    IJwtTokenGenerator tokenGenerator) : IAuthService
{
    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct = default)
    {
        var username = request.Username.Trim();
        var email = request.Email.Trim().ToLowerInvariant();

        if (await users.UsernameExistsAsync(username, ct))
        {
            throw new ConflictException("This username is already taken.");
        }

        if (await users.EmailExistsAsync(email, ct))
        {
            throw new ConflictException("An account with this email already exists.");
        }

        var user = new User
        {
            Username = username,
            Email = email,
            PasswordHash = passwordHasher.Hash(request.Password),
            Role = UserRole.User,
            Balance = User.StartingBalance
        };

        users.Add(user);
        await unitOfWork.SaveChangesAsync(ct);

        return CreateAuthResponse(user);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        var user = await users.GetByUsernameOrEmailAsync(request.Login.Trim(), ct);

        if (user is null || !passwordHasher.Verify(request.Password, user.PasswordHash))
        {
            throw new UnauthorizedException("Invalid login or password.");
        }

        return CreateAuthResponse(user);
    }

    public async Task<UserDto> GetProfileAsync(int userId, CancellationToken ct = default)
    {
        var user = await users.GetByIdAsync(userId, ct)
                   ?? throw NotFoundException.For(nameof(User), userId);

        return user.ToDto();
    }

    private AuthResponse CreateAuthResponse(User user)
    {
        var (token, expiresAt) = tokenGenerator.Generate(user);
        return new AuthResponse(token, expiresAt, user.ToDto());
    }
}

internal static class UserMappings
{
    public static UserDto ToDto(this User user) =>
        new(user.Id, user.Username, user.Email, user.Role.ToString(), user.Balance);
}
