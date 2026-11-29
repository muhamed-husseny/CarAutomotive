using System.Text.RegularExpressions;
using CarAutomotive.Core.DTOs;
using CarAutomotive.Core.Entities;
using CarAutomotive.Core.Interfaces;
using CarAutomotive.Core.Specifications;

namespace CarAutomotive.Infrastructure.Services
{
    public class ProductFitmentService : IProductFitmentService
    {
        private readonly IUnitOfWork _unitOfWork;

        public ProductFitmentService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<FitmentResultDto> CheckFitmentAsync(FitmentCheckRequestDto request)
        {
            if (request == null || request.Vehicle == null)
            {
                return new FitmentResultDto
                {
                    IsCompatible = false,
                    ConfidenceScore = 0,
                    MatchedBy = "NONE",
                    Details = new FitmentDetailsDto
                    {
                        VinMatched = false,
                        MakeTagMatched = false,
                        MetricToleranceCheck = "NOT_EVALUATED",
                        Reason = "Invalid request payload or missing vehicle details."
                    }
                };
            }

            var productRepo = _unitOfWork.Repository<Product>();
            var product = await productRepo.GetByIdWithSpecAsync(new ProductsWithCategorySpec(request.ProductId))
                          ?? await productRepo.GetById(request.ProductId);

            if (product == null)
            {
                return new FitmentResultDto
                {
                    IsCompatible = false,
                    ConfidenceScore = 0,
                    MatchedBy = "NONE",
                    Details = new FitmentDetailsDto
                    {
                        VinMatched = false,
                        MakeTagMatched = false,
                        MetricToleranceCheck = "NOT_EVALUATED",
                        Reason = $"Product with ID '{request.ProductId}' not found."
                    }
                };
            }

            var vehicle = request.Vehicle;
            bool vinMatched = false;

            // Stage 1: Regular Expression VIN Pattern Check
            if (!string.IsNullOrEmpty(product.VinCompatibilityPattern) && product.VinCompatibilityPattern != ".*")
            {
                if (string.IsNullOrEmpty(vehicle.Vin) || !Regex.IsMatch(vehicle.Vin, product.VinCompatibilityPattern, RegexOptions.IgnoreCase))
                {
                    return new FitmentResultDto
                    {
                        IsCompatible = false,
                        ConfidenceScore = 0,
                        MatchedBy = "VIN_REGEX_PATTERN",
                        Details = new FitmentDetailsDto
                        {
                            VinMatched = false,
                            MakeTagMatched = false,
                            MetricToleranceCheck = "NOT_EVALUATED",
                            Reason = $"VIN {vehicle.Vin ?? "N/A"} does not match manufacturer binding pattern: {product.VinCompatibilityPattern}"
                        }
                    };
                }
                vinMatched = true;
            }
            else if (!string.IsNullOrWhiteSpace(vehicle.Vin))
            {
                vinMatched = Regex.IsMatch(vehicle.Vin.Trim(), "^[A-HJ-NPR-Z0-9]{11,17}$", RegexOptions.IgnoreCase);
            }

            // Stage 2: Vehicle Compatibility Matrix (Make / Model / Year)
            bool makeTagMatched = true;
            if (product.Compatibilities != null && product.Compatibilities.Count > 0)
            {
                var reqMake = (vehicle.Make ?? string.Empty).Trim();
                var reqModel = (vehicle.Model ?? string.Empty).Trim();
                var reqYear = vehicle.Year;

                makeTagMatched = product.Compatibilities.Any(c =>
                    string.Equals(c.Make.Trim(), reqMake, StringComparison.OrdinalIgnoreCase) &&
                    string.Equals(c.Model.Trim(), reqModel, StringComparison.OrdinalIgnoreCase) &&
                    c.Year == reqYear);

                if (!makeTagMatched)
                {
                    var supported = string.Join(", ",
                        product.Compatibilities.Take(4).Select(c => $"{c.Make} {c.Model} {c.Year}"));

                    return new FitmentResultDto
                    {
                        IsCompatible = false,
                        ConfidenceScore = 0,
                        MatchedBy = "COMPATIBILITY_MATRIX",
                        Details = new FitmentDetailsDto
                        {
                            VinMatched = vinMatched,
                            MakeTagMatched = false,
                            MetricToleranceCheck = "NOT_EVALUATED",
                            Reason = $"Not compatible with {reqMake} {reqModel} {reqYear}. Verified for: {supported}."
                        }
                    };
                }
            }

            // Stage 3: Millimeter Spec Tolerance Verification (+/- 1.0mm variance on Outer Diameter)
            string metricToleranceCheck = "PASSED";
            if (product.OuterDiameterMM.HasValue && product.OuterDiameterMM.Value > 0 && vehicle.OuterDiameterMM.HasValue)
            {
                var diff = Math.Abs(product.OuterDiameterMM.Value - vehicle.OuterDiameterMM.Value);
                if (diff > 1.0m)
                {
                    return new FitmentResultDto
                    {
                        IsCompatible = false,
                        ConfidenceScore = 40,
                        MatchedBy = "METRIC_TOLERANCE",
                        Details = new FitmentDetailsDto
                        {
                            VinMatched = vinMatched,
                            MakeTagMatched = makeTagMatched,
                            MetricToleranceCheck = "FAILED",
                            Reason = $"Outer diameter mismatch: Part is {product.OuterDiameterMM.Value}mm, vehicle requires {vehicle.OuterDiameterMM.Value}mm (variance: {diff}mm exceeds +/- 1.0mm)."
                        }
                    };
                }
            }

            // Stage 4: Verified Compatible
            return new FitmentResultDto
            {
                IsCompatible = true,
                ConfidenceScore = vinMatched ? 100 : 95,
                MatchedBy = vinMatched ? "VIN_AND_COMPATIBILITY_MATRIX" : "COMPATIBILITY_MATRIX",
                Details = new FitmentDetailsDto
                {
                    VinMatched = vinMatched,
                    MakeTagMatched = makeTagMatched,
                    MetricToleranceCheck = metricToleranceCheck,
                    Reason = "Vehicle fitment verified successfully."
                }
            };
        }
    }
}
