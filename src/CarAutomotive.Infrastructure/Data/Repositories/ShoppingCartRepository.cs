using System.Collections.Concurrent;
using CarAutomotive.Core.Entities;
using Microsoft.Extensions.Logging;
using StackExchange.Redis;

namespace CarAutomotive.Infrastructure.Data.Repositories
{
    public class ShoppingCartRepository : IShoppingCartRepository
    {
        private static readonly ConcurrentDictionary<string, string> MemoryFallback = new();

        private readonly IConnectionMultiplexer _redis;
        private readonly IDatabase _database;
        private readonly ILogger<ShoppingCartRepository> _logger;

        private static string GetCartKey(string cartId)
        {
            return $"cart:{cartId}";
        }

        public ShoppingCartRepository(
            IConnectionMultiplexer redis,
            ILogger<ShoppingCartRepository> logger)
        {
            _redis = redis;
            _database = redis.GetDatabase();
            _logger = logger;
        }

        public async Task<bool> DeleteShoppingCartAsync(string cartId)
        {
            var key = GetCartKey(cartId);
            var removedMemory = MemoryFallback.TryRemove(key, out _);

            if (!_redis.IsConnected)
                return removedMemory;

            try
            {
                var removedRedis = await _database.KeyDeleteAsync(key);
                return removedRedis || removedMemory;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Redis cart delete failed for {CartKey}; used memory fallback.", key);
                return removedMemory;
            }
        }

        public async Task<ShoppingCart?> GetShoppingCartAsync(string cartId)
        {
            var key = GetCartKey(cartId);

            if (_redis.IsConnected)
            {
                try
                {
                    var cart = await _database.StringGetAsync(key);
                    if (!cart.IsNullOrEmpty)
                    {
                        return JsonSerializer.Deserialize<ShoppingCart>(cart!);
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Redis cart read failed for {CartKey}; falling back to memory.", key);
                }
            }

            if (MemoryFallback.TryGetValue(key, out var cachedJson))
            {
                return JsonSerializer.Deserialize<ShoppingCart>(cachedJson);
            }

            return null;
        }

        public async Task<ShoppingCart?> UpdateShoppingCartAsync(ShoppingCart cart)
        {
            var key = GetCartKey(cart.Id);
            var serialized = JsonSerializer.Serialize(cart);
            MemoryFallback[key] = serialized;

            if (_redis.IsConnected)
            {
                try
                {
                    var createdOrUpdated = await _database.StringSetAsync(key, serialized, TimeSpan.FromDays(30));
                    if (createdOrUpdated)
                    {
                        return await GetShoppingCartAsync(cart.Id);
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Redis cart write failed for {CartKey}; stored in memory fallback.", key);
                }
            }

            return JsonSerializer.Deserialize<ShoppingCart>(serialized);
        }
    }
}
