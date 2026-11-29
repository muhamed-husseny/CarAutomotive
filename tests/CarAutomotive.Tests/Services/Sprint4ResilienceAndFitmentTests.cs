using CarAutomotive.Core.DTOs;
using CarAutomotive.Core.Entities;
using CarAutomotive.Core.Interfaces;
using CarAutomotive.Core.Specifications;
using CarAutomotive.Infrastructure.Data.Repositories;
using CarAutomotive.Infrastructure.Services;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using StackExchange.Redis;

namespace CarAutomotive.Tests.Services
{
    public class Sprint4ResilienceAndFitmentTests
    {
        [Fact]
        public async Task CheckFitmentAsync_WhenVehicleMatchesCompatibilityMatrix_ShouldReturnCompatibleWithHighConfidence()
        {
            var productId = Guid.NewGuid();
            var product = new Product
            {
                Id = productId,
                Name = "Brembo Ceramic Front Brake Pads",
                Compatibilities = new List<Compatibility>
                {
                    new() { ProductId = productId, Make = "Toyota", Model = "Corolla", Year = 2021 },
                    new() { ProductId = productId, Make = "Hyundai", Model = "Elantra", Year = 2020 }
                }
            };

            var mockRepo = new Mock<IGenericRepository<Product>>();
            mockRepo.Setup(r => r.GetByIdWithSpecAsync(It.IsAny<ISpecification<Product>>()))
                .ReturnsAsync(product);

            var mockUow = new Mock<IUnitOfWork>();
            mockUow.Setup(u => u.Repository<Product>()).Returns(mockRepo.Object);

            var service = new ProductFitmentService(mockUow.Object);
            var result = await service.CheckFitmentAsync(new FitmentCheckRequestDto
            {
                ProductId = productId,
                Vehicle = new VehicleDetailsDto { Make = "Toyota", Model = "Corolla", Year = 2021 }
            });

            Assert.True(result.IsCompatible);
            Assert.InRange(result.ConfidenceScore, 95, 100);
            Assert.Equal("COMPATIBILITY_MATRIX", result.MatchedBy);
            Assert.True(result.Details.MakeTagMatched);
        }

        [Fact]
        public async Task CheckFitmentAsync_WhenVehicleNotInCompatibilityMatrix_ShouldReturnIncompatible0()
        {
            var productId = Guid.NewGuid();
            var product = new Product
            {
                Id = productId,
                Name = "Brembo Ceramic Front Brake Pads",
                Compatibilities = new List<Compatibility>
                {
                    new() { ProductId = productId, Make = "Toyota", Model = "Corolla", Year = 2021 }
                }
            };

            var mockRepo = new Mock<IGenericRepository<Product>>();
            mockRepo.Setup(r => r.GetByIdWithSpecAsync(It.IsAny<ISpecification<Product>>()))
                .ReturnsAsync(product);

            var mockUow = new Mock<IUnitOfWork>();
            mockUow.Setup(u => u.Repository<Product>()).Returns(mockRepo.Object);

            var service = new ProductFitmentService(mockUow.Object);
            var result = await service.CheckFitmentAsync(new FitmentCheckRequestDto
            {
                ProductId = productId,
                Vehicle = new VehicleDetailsDto { Make = "BMW", Model = "X5", Year = 2024 }
            });

            Assert.False(result.IsCompatible);
            Assert.Equal(0, result.ConfidenceScore);
            Assert.Equal("COMPATIBILITY_MATRIX", result.MatchedBy);
            Assert.Contains("Toyota Corolla 2021", result.Details.Reason);
        }

        [Fact]
        public async Task CheckFitmentAsync_WhenVinPatternFails_ShouldReturnIncompatibleVinRegex()
        {
            var productId = Guid.NewGuid();
            var product = new Product
            {
                Id = productId,
                Name = "OEM Air Filter",
                VinCompatibilityPattern = "^JTD.*"
            };

            var mockRepo = new Mock<IGenericRepository<Product>>();
            mockRepo.Setup(r => r.GetByIdWithSpecAsync(It.IsAny<ISpecification<Product>>()))
                .ReturnsAsync(product);

            var mockUow = new Mock<IUnitOfWork>();
            mockUow.Setup(u => u.Repository<Product>()).Returns(mockRepo.Object);

            var service = new ProductFitmentService(mockUow.Object);
            var result = await service.CheckFitmentAsync(new FitmentCheckRequestDto
            {
                ProductId = productId,
                Vehicle = new VehicleDetailsDto { Make = "BMW", Model = "X5", Year = 2024, Vin = "WBA12345678901234" }
            });

            Assert.False(result.IsCompatible);
            Assert.Equal(0, result.ConfidenceScore);
            Assert.Equal("VIN_REGEX_PATTERN", result.MatchedBy);
            Assert.False(result.Details.VinMatched);
        }

        [Fact]
        public async Task ResponseCacheService_WhenRedisDisconnected_ShouldServeAndInvalidateL1MemoryFallback()
        {
            var mockRedis = new Mock<IConnectionMultiplexer>();
            mockRedis.SetupGet(r => r.IsConnected).Returns(false);
            mockRedis.Setup(r => r.GetDatabase(It.IsAny<int>(), It.IsAny<object>()))
                .Returns(new Mock<IDatabase>().Object);

            var cache = new ResponseCacheService(mockRedis.Object, NullLogger<ResponseCacheService>.Instance);
            var key = $"/api/v1/products|test-{Guid.NewGuid():N}";

            await cache.CacheResponseAsync(key, new { count = 6 }, TimeSpan.FromMinutes(5));
            var hit = await cache.GetCachedResponseAsync(key);

            Assert.NotNull(hit);
            Assert.Contains("\"count\":6", hit);

            await cache.RemoveCacheResponseAsync(key);
            var afterInvalidate = await cache.GetCachedResponseAsync(key);

            Assert.Null(afterInvalidate);
        }

        [Fact]
        public async Task ShoppingCartRepository_WhenRedisDisconnected_ShouldPersistAndDeleteViaL1Fallback()
        {
            var mockRedis = new Mock<IConnectionMultiplexer>();
            mockRedis.SetupGet(r => r.IsConnected).Returns(false);
            mockRedis.Setup(r => r.GetDatabase(It.IsAny<int>(), It.IsAny<object>()))
                .Returns(new Mock<IDatabase>().Object);

            var repo = new ShoppingCartRepository(mockRedis.Object, NullLogger<ShoppingCartRepository>.Instance);
            var cartId = $"test_cart_{Guid.NewGuid():N}";
            var cart = new ShoppingCart(cartId)
            {
                Items = new List<CartItem>
                {
                    new()
                    {
                        ProductId = Guid.NewGuid(),
                        ProductName = "Brembo Rotor",
                        Price = 2450m,
                        Quantity = 2
                    }
                }
            };

            var saved = await repo.UpdateShoppingCartAsync(cart);
            Assert.NotNull(saved);
            Assert.Single(saved.Items);
            Assert.Equal(2, saved.Items[0].Quantity);

            var loaded = await repo.GetShoppingCartAsync(cartId);
            Assert.NotNull(loaded);
            Assert.Equal("Brembo Rotor", loaded.Items[0].ProductName);

            var deleted = await repo.DeleteShoppingCartAsync(cartId);
            Assert.True(deleted);
            Assert.Null(await repo.GetShoppingCartAsync(cartId));
        }
    }
}
