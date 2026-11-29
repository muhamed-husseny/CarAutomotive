using CarAutomotive.Core.Entities.Mechanic;
using NetTopologySuite.Geometries;

namespace CarAutomotive.API.Controllers
{
    public class AccountController : BaseApiController
    {
        private readonly UserManager<AppUser> _userManager;
        private readonly SignInManager<AppUser> _signInManager;
        private readonly ITokenService _tokenService;
        private readonly RoleManager<IdentityRole<Guid>> _roleManager;
        //private readonly IEmailService _emailService;
        private readonly IGenericRepository<Merchants> _merchantRepo;
        private readonly IGenericRepository<MechanicProfile> _mechanicRepo;
        private readonly IUnitOfWork _unitOfWork;
        public AccountController(
            UserManager<AppUser> userManager,
            SignInManager<AppUser> signInManager,
            ITokenService tokenService,
            RoleManager<IdentityRole<Guid>> roleManager
            //IEmailService emailService
            , IGenericRepository<Merchants> merchantRepo,
            IGenericRepository<MechanicProfile> mechanicRepo,
            IUnitOfWork unitOfWork)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _tokenService = tokenService;
            _roleManager = roleManager;
            //_emailService = emailService;
            _merchantRepo = merchantRepo;
            _mechanicRepo = mechanicRepo;
            _unitOfWork = unitOfWork;
        }

        [EnableRateLimiting("StrictPolicy")]
        [HttpPost("login")]
        public async Task<ActionResult<AppUserDto>> Login(LoginDto model)
        {
            var user = await _userManager.FindByEmailAsync(model.Email);

            if (user is null)
                return Unauthorized("Invalid email or password");

            var result = await _signInManager.CheckPasswordSignInAsync(
                user,
                model.Password,
                false);

            if (!result.Succeeded)
                return Unauthorized("Invalid email or password");


            var newAccessToken = await _tokenService.CreateToken(user);
            var newRefreshToken = _tokenService.GenerateRefreshToken();

            user.RefreshToken = newRefreshToken;
            user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);

            await _userManager.UpdateAsync(user);

            return Ok(new AppUserDto
            {
                Email = user.Email!,
                DisplayName = user.DisplayName,
                Token = newAccessToken,
                RefreshToken = newRefreshToken
            });
        }

        private static readonly HashSet<string> AllowedPublicRoles = new(StringComparer.OrdinalIgnoreCase)
        {
            "User",
            "Mechanic",
            "Merchant"
        };

        [EnableRateLimiting("StrictPolicy")]
        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto model)
        {
            var requestedRole = string.IsNullOrWhiteSpace(model.Role) ? "User" : model.Role.Trim();
            if (!AllowedPublicRoles.Contains(requestedRole))
            {
                return BadRequest(new ApiResponse(400, "Invalid role for public registration. Allowed roles: User, Mechanic, Merchant."));
            }

            var canonicalRole = requestedRole.Equals("mechanic", StringComparison.OrdinalIgnoreCase)
                ? "Mechanic"
                : requestedRole.Equals("merchant", StringComparison.OrdinalIgnoreCase)
                    ? "Merchant"
                    : "User";

            var user = new AppUser()
            {
                FirstName = model.FirstName,
                LastName = model.LastName,
                DisplayName = model.DisplayName,
                Email = model.Email,
                PhoneNumber = model.PhoneNumber,
                UserName = model.Email.Split("@")[0],

                EmailConfirmed = true
            };

            var result = await _userManager.CreateAsync(user, model.Password);
            if (!result.Succeeded) return BadRequest(result.Errors);


            var roleResult = await _userManager.AddToRoleAsync(user, canonicalRole);
            if (!roleResult.Succeeded) return BadRequest("Failed to assign role.");

            if (canonicalRole == "Merchant")
            {
                var merchant = new Merchants
                {
                    AppUserId = user.Id,
                    ShopName = string.IsNullOrWhiteSpace(model.BusinessName) ? model.DisplayName : model.BusinessName.Trim(),
                    CommercialRegister = string.IsNullOrWhiteSpace(model.CommercialRegister) ? "PENDING" : model.CommercialRegister.Trim(),
                    Status = "PENDING VETTING"
                };
                _merchantRepo.Add(merchant);
                await _unitOfWork.CompleteAsync();
            }
            else if (canonicalRole == "Mechanic")
            {
                var mechanic = new MechanicProfile
                {
                    UserId = user.Id,
                    Name = string.IsNullOrWhiteSpace(model.BusinessName) ? model.DisplayName : model.BusinessName.Trim(),
                    PhoneNumber = string.IsNullOrWhiteSpace(model.PhoneNumber) ? "01000000000" : model.PhoneNumber.Trim(),
                    Address = "6th of October & Sheikh Zayed",
                    Location = new Point(30.962, 29.995) { SRID = 4326 },
                    IsAvailable = false
                };
                _mechanicRepo.Add(mechanic);
                await _unitOfWork.CompleteAsync();
            }

            return Ok(new
            {
                Message = "Registration successful."
            });
            
        }
        [EnableRateLimiting("StrictPolicy")]
        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword(ForgotPasswordDto model)
        {
            const string genericMessage = "If the email exists, a reset link has been generated.";
            var user = await _userManager.FindByEmailAsync(model.Email);

            if (user == null)
                return Ok(new { message = genericMessage });

            var token = await _userManager.GeneratePasswordResetTokenAsync(user);
            var encodedToken = WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token));

            // Never expose raw password-reset tokens in Production HTTP responses (prevents account takeover)
            var env = HttpContext.RequestServices.GetService<IWebHostEnvironment>();
            if (env != null && env.IsDevelopment())
            {
                return Ok(new
                {
                    message = genericMessage,
                    Email = user.Email,
                    Token = encodedToken
                });
            }

            return Ok(new { message = genericMessage });
        }
        [EnableRateLimiting("StrictPolicy")]
        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword(ResetPasswordDto model)
        {
            var user = await _userManager.FindByEmailAsync(model.Email);

            if (user == null)
                return BadRequest("User not found");

            var decodedToken = Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(model.Token));

            var result = await _userManager.ResetPasswordAsync(
                user,
                decodedToken,
                model.NewPassword);

            if (!result.Succeeded)
                return BadRequest(result.Errors);

            return Ok("Password reset successfully");
        }

        [Authorize]
        [HttpPost("logout")]
        public async Task<IActionResult> Logout()
        {
            var email = User.FindFirstValue(ClaimTypes.Email);

            if (string.IsNullOrEmpty(email))
                return Unauthorized();

            var user = await _userManager.FindByEmailAsync(email);

            if (user == null)
                return NotFound();

            user.RefreshToken = null;
            user.RefreshTokenExpiryTime = DateTime.UtcNow;

            var result = await _userManager.UpdateAsync(user);

            if (!result.Succeeded)
                return BadRequest(result.Errors);

            return Ok(new { Message = "Logged out successfully" });
        }

        [EnableRateLimiting("StrictPolicy")]
        [HttpPost("refresh-token")]
        public async Task<ActionResult<AppUserDto>> RefreshToken(TokenRequestDto tokenRequest)
        {
            if (tokenRequest is null) return BadRequest("Invalid client request");

            string accessToken = tokenRequest.AccessToken;
            string refreshToken = tokenRequest.RefreshToken;

            var principal = _tokenService.GetPrincipalFromExpiredToken(accessToken);
            var email = principal.FindFirstValue(ClaimTypes.Email);

            if (email is null) return BadRequest("Invalid token client");

            var user = await _userManager.FindByEmailAsync(email);

            if (user is null || user.RefreshToken != refreshToken || user.RefreshTokenExpiryTime <= DateTime.UtcNow)
                return BadRequest("Invalid refresh token");

            var newAccessToken = await _tokenService.CreateToken(user);
            var newRefreshToken = _tokenService.GenerateRefreshToken();

            user.RefreshToken = newRefreshToken;
            user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
            await _userManager.UpdateAsync(user);

            return Ok(new AppUserDto()
            {
                Email = user.Email!,
                DisplayName = user.DisplayName,
                Token = newAccessToken,
                RefreshToken = newRefreshToken
            });
        }

        [EnableRateLimiting("StrictPolicy")]
        [Authorize(Roles = "Admin")]
        [HttpPost("register-admin")]
        public async Task<ActionResult<AppUserDto>> RegisterAdmin(RegisterDto model)
        {
            var user = new AppUser()
            {
                DisplayName = model.DisplayName,
                Email = model.Email,
                UserName = model.Email.Split("@")[0],
                FirstName = model.FirstName,
                LastName = model.LastName,
                PhoneNumber = model.PhoneNumber
            };

            var result = await _userManager.CreateAsync(user, model.Password);
            if (result.Succeeded is false) return BadRequest(new ApiResponse(400));

            if (!await _roleManager.RoleExistsAsync("Admin"))
            {
                await _roleManager.CreateAsync(new IdentityRole<Guid>("Admin"));
            }

            await _userManager.AddToRoleAsync(user, "Admin");

            var newAccessToken = await _tokenService.CreateToken(user);
            var newRefreshToken = _tokenService.GenerateRefreshToken();

            user.RefreshToken = newRefreshToken;
            user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
            await _userManager.UpdateAsync(user);

            return Ok(new AppUserDto()
            {
                Email = user.Email,
                DisplayName = user.DisplayName,
                Token = newAccessToken,
                RefreshToken = newRefreshToken
            });
        }

        //[HttpGet("confirm-email")]
        //public async Task<IActionResult> ConfirmEmail(string email, string token)
        //{
        //    var user = await _userManager.FindByEmailAsync(email);
        //
        //    if (user == null)
        //        return BadRequest("User not found");
        //
        //    Console.WriteLine($"TOKEN FROM URL: {token}");
        //
        //    token = WebUtility.UrlDecode(token);
        //
        //    Console.WriteLine($"DECODED TOKEN: {token}");
        //
        //    var decodedToken = Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(token));
        //
        //    var result = await _userManager.ConfirmEmailAsync(user, decodedToken);
        //
        //    if (!result.Succeeded)
        //        return BadRequest(result.Errors);
        //
        //    return Ok("Email verified successfully");
        //}
    }
}