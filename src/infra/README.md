# infra

Hiện thực các cổng bằng thư viện thật. Chỉ `app/createServices.ts` được import thư mục này.

| Thư mục | Cổng |
| --- | --- |
| `ai/` | `AiTransport`, `NutritionAi` (kèm câu dặn và schema) |
| `storage/` | `KeyValueStore`, `AppRepository` |
| `secrets/` | `SecretStore`, `Credentials` |
| `camera/` | `PhotoSource` |
| `barcode/` | `ProductLookup` |
| `health/` | `Health` (xem ADR-0006) |
| `files/` | `FileExchange` |
| `feedback/` | `Haptics`, `WorkoutDevice` |
