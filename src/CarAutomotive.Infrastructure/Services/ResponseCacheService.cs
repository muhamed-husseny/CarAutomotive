using System.Collections.Concurrent;
using Microsoft.Extensions.Logging;
using StackExchange.Redis;

namespace CarAutomotive.Infrastructure.Services
{
    public class ResponseCacheService : IResponseCacheService
    {
        private sealed record CacheEntry(string Json, DateTime ExpiresAtUtc);
        private static readonly ConcurrentDictionary<string, CacheEntry> MemoryFallback = new();

        private readonly IConnectionMultiplexer _redis;
        private readonly IDatabase _database;
        private readonly ILogger<ResponseCacheService> _logger;

        public ResponseCacheService(
            IConnectionMultiplexer redis,
            ILogger<ResponseCacheService> logger)
        {
            _redis = redis;
            _database = redis.GetDatabase();
            _logger = logger;
        }

        public async Task CacheResponseAsync(string cacheKey, object response, TimeSpan timeToLive)
        {
            if (response is null) return;

            var serializeOptions = new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            };

            var serializeResponse = JsonSerializer.Serialize(response, serializeOptions);
            MemoryFallback[cacheKey] = new CacheEntry(serializeResponse, DateTime.UtcNow.Add(timeToLive));

            if (!_redis.IsConnected) return;

            try
            {
                await _database.StringSetAsync(cacheKey, serializeResponse, timeToLive);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Redis cache write skipped for key {CacheKey}; stored in L1 memory.", cacheKey);
            }
        }

        public async Task<string?> GetCachedResponseAsync(string cacheKey)
        {
            if (MemoryFallback.TryGetValue(cacheKey, out var local))
            {
                if (local.ExpiresAtUtc > DateTime.UtcNow)
                {
                    return local.Json;
                }
                MemoryFallback.TryRemove(cacheKey, out _);
            }

            if (!_redis.IsConnected) return null;

            try
            {
                var cachedResponse = await _database.StringGetAsync(cacheKey);
                if (cachedResponse.IsNullOrEmpty) return null;

                var value = cachedResponse.ToString();
                MemoryFallback[cacheKey] = new CacheEntry(value, DateTime.UtcNow.AddSeconds(30));
                return value;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Redis cache read skipped for key {CacheKey}.", cacheKey);
                return null;
            }
        }

        public async Task RemoveCacheResponseAsync(string pattern)
        {
            foreach (var key in MemoryFallback.Keys)
            {
                if (key.StartsWith(pattern, StringComparison.OrdinalIgnoreCase) ||
                    key.Contains(pattern, StringComparison.OrdinalIgnoreCase))
                {
                    MemoryFallback.TryRemove(key, out _);
                }
            }

            if (!_redis.IsConnected) return;

            try
            {
                var server = _redis.GetServer(_redis.GetEndPoints().First());
                var keys = server.Keys(database: _database.Database, pattern: $"{pattern}*").ToArray();

                if (!keys.Any())
                    return;

                await _database.KeyDeleteAsync(keys);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Redis cache invalidation skipped for pattern {Pattern}.", pattern);
            }
        }
    }
}
