using Stripe;

namespace CarAutomotive.API.Controllers
{
    [Route("api/v1/payments")] 
    [ApiController]
    public class PaymentsController : BaseApiController
    {
        private readonly IPaymentService _paymentService;
        private readonly IOrderService _orderService;
        private readonly ILogger<PaymentsController> _logger;
        private readonly IConfiguration _config;

        public PaymentsController(
            IPaymentService paymentService,
            IOrderService orderService,
            ILogger<PaymentsController> logger,
            IConfiguration config)
        {
            _paymentService = paymentService;
            _orderService = orderService;
            _logger = logger;
            _config = config;
        }

        private async Task<ActionResult?> EnsureOrderOwnershipAsync(Guid orderId)
        {
            if (User.IsInRole("Admin"))
            {
                return null;
            }

            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdStr) || !Guid.TryParse(userIdStr, out var callerUserId))
            {
                return Unauthorized();
            }

            var ownedOrder = await _orderService.GetOrderByIdAsync(orderId, callerUserId);
            if (ownedOrder == null)
            {
                return NotFound(new { message = "Order not found or access denied." });
            }

            return null;
        }

        // POST: /api/v1/payments/{orderId}
        [Authorize]
        [HttpPost("{orderId:guid}")] 
        public async Task<ActionResult<PaymentIntentResponseDto>> CreateOrUpdatePaymentIntent(Guid orderId)
        {
            var ownershipError = await EnsureOrderOwnershipAsync(orderId);
            if (ownershipError != null) return ownershipError;

            try
            {
                var response = await _paymentService.CreateOrUpdatePaymentIntentAsync(orderId);
                return Ok(response);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // POST: /api/v1/payments/{orderId}/confirm-test
        // Completes test-card checkout in Development or simulation mode and writes real WalletLedger splits.
        [Authorize]
        [HttpPost("{orderId:guid}/confirm-test")]
        public async Task<ActionResult> ConfirmTestPayment(Guid orderId)
        {
            var ownershipError = await EnsureOrderOwnershipAsync(orderId);
            if (ownershipError != null) return ownershipError;

            var isDev = string.Equals(
                Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT"),
                "Development",
                StringComparison.OrdinalIgnoreCase);

            var stripeKey = _config["StripeSettings:SecretKey"] ?? _config["Stripe:SecretKey"];
            var isTestOrSimStripe = string.IsNullOrWhiteSpace(stripeKey) || stripeKey.StartsWith("sk_test_", StringComparison.OrdinalIgnoreCase);

            if (!isDev && !isTestOrSimStripe)
            {
                return BadRequest(new { message = "Test payment confirmation is disabled in live mode." });
            }

            try
            {
                var intent = await _paymentService.CreateOrUpdatePaymentIntentAsync(orderId);
                var succeeded = await _paymentService.HandlePaymentSuccessWebhookAsync(intent.PaymentIntentId);
                if (!succeeded)
                {
                    return BadRequest(new { message = "Could not confirm payment for this order." });
                }

                return Ok(new
                {
                    orderId,
                    paymentIntentId = intent.PaymentIntentId,
                    status = "Succeeded",
                    fulfillmentStatus = "PROCESSING"
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // POST: /api/v1/payments/webhook
        [AllowAnonymous]
        [HttpPost("webhook")] 
        public async Task<IActionResult> StripeWebhook()
        {
            using var reader = new StreamReader(HttpContext.Request.Body);
            var json = await reader.ReadToEndAsync();

            try
            {
                var webhookSecret = _config["StripeSettings:WebhookSecret"];
                var signature = Request.Headers["Stripe-Signature"];

                Event stripeEvent;

                if (!string.IsNullOrWhiteSpace(webhookSecret))
                {
                    if (string.IsNullOrWhiteSpace(signature))
                    {
                        return BadRequest(new { message = "Missing Stripe-Signature header." });
                    }
                    stripeEvent = EventUtility.ConstructEvent(json, signature, webhookSecret);
                }
                else
                {
                    // Fallback parse only when no WebhookSecret is configured (local dev/tests)
                    stripeEvent = EventUtility.ParseEvent(json, throwOnApiVersionMismatch: false);
                }

                if (stripeEvent.Type == EventTypes.PaymentIntentSucceeded || stripeEvent.Type == "payment_intent.succeeded")
                {
                    var intent = stripeEvent.Data.Object as PaymentIntent;
                    var paymentIntentId = intent?.Id ?? string.Empty;

                    _logger.LogInformation("Stripe PaymentIntent Succeeded: {id}", paymentIntentId);
                    await _paymentService.HandlePaymentSuccessWebhookAsync(paymentIntentId);
                }

                return Ok();
            }
            catch (StripeException ex)
            {
                _logger.LogError(ex, "Stripe Webhook Signature Verification Error: {Message}", ex.Message);
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}