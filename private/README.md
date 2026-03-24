# Private POIs (local only)

Put your non-public points in `private/pois.local.json`.

This file is ignored by git and is never published to npm.

Format:

```json
[
  {
    "id": "MY1",
    "name": "Mon lieu privé",
    "lat": 48.8566,
    "lng": 2.3522,
    "category": "primary"
  }
]
```

Valid categories: `primary`, `secondary`, `danger`.
