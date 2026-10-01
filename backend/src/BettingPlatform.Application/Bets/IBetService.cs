namespace BettingPlatform.Application.Bets;

public interface IBetService
{
    Task<PlaceBetResponse> PlaceBetAsync(int userId, PlaceBetRequest request, CancellationToken ct = default);
    Task<IReadOnlyList<MyBetDto>> GetUserBetsAsync(int userId, CancellationToken ct = default);
}
