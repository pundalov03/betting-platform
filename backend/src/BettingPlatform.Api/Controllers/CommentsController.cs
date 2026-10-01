using BettingPlatform.Api.Extensions;
using BettingPlatform.Application.Comments;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BettingPlatform.Api.Controllers;

[ApiController]
[Route("api/events/{eventId:int}/comments")]
[Authorize]
[Produces("application/json")]
public sealed class CommentsController(ICommentService commentService) : ControllerBase
{
    [HttpPost]
    [ProducesResponseType<CommentDto>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<CommentDto>> Add(int eventId, AddCommentRequest request, CancellationToken ct)
    {
        var comment = await commentService.AddCommentAsync(User.GetUserId(), eventId, request, ct);
        return StatusCode(StatusCodes.Status201Created, comment);
    }
}
