using CarAutomotive.Core.DTOs.AdminDtos;

namespace CarAutomotive.API.Controllers
{
    [Authorize(Roles = "Admin")]
    public class AdminController : BaseApiController
    {
        private readonly IAdminService _adminService;

        public AdminController(IAdminService adminService)
        {
            _adminService = adminService;
        }

        [HttpGet("users-directory")]
        public async Task<ActionResult<IEnumerable<UserDirectoryDto>>> GetUsersDirectory([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        {
            var safePage = Math.Max(1, pageNumber);
            var safeSize = Math.Clamp(pageSize, 1, 100);
            var directory = await _adminService.GetAllUsersDirectoryAsync(safePage, safeSize);
            return Ok(directory);
        }
    }
}