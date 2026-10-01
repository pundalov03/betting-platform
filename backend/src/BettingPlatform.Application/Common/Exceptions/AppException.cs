namespace BettingPlatform.Application.Common.Exceptions;

/// <summary>
/// Base type for expected, client-facing failures. The API layer maps
/// each subtype to an HTTP status code and a ProblemDetails payload.
/// </summary>
public abstract class AppException(string message) : Exception(message);

public sealed class NotFoundException(string message) : AppException(message)
{
    public static NotFoundException For(string entity, object key) =>
        new($"{entity} with id '{key}' was not found.");
}

public sealed class ConflictException(string message) : AppException(message);

public sealed class BusinessRuleException(string message) : AppException(message);

public sealed class UnauthorizedException(string message) : AppException(message);
