## API contract (frontend expectations)

This frontend calls a REST API under the `/api` prefix and optionally connects to a WebSocket endpoint for realtime events.

### Base URLs

- **HTTP**: `VITE_API_BASE_URL` (optional). If empty, requests go to same-origin `/api/`.
- **WebSocket**: `VITE_WS_URL` (optional). If empty, connects to same-origin `/ws` using `ws://` or `wss://` based on the page protocol.

### Authentication

- **Auth type**: Bearer JWT
- **Header**: `Authorization: Bearer <token>`
- **Storage**: frontend stores the token in `localStorage` key `ssi.jwt`

### REST endpoints

#### `POST /api/auth/login`

Request body:

```json
{ "email": "user@company.com", "password": "<password>" }
```

Response:

```json
{ "token": "<jwt>", "user": { "id": "<id>", "email": "user@company.com" } }
```

Errors: non-2xx should return JSON `{ "error": "<message>" }` when possible.

#### `GET /api/posts`

Query params (all optional):

- `search`: string
- `sentiment`: string (`positive|neutral|negative` expected by UI)
- `platform`: string (`twitter|facebook|instagram|...`)
- `limit`: number
- `offset`: number

Response:

```json
{ "items": [], "total": 123, "limit": 30, "offset": 0 }
```

#### `GET /api/posts/:id`

Response: `Post`

#### `GET /api/alerts`

Response: `Alert[]`

#### `PATCH /api/alerts/:id/acknowledge`

Response: `Alert`

#### `GET /api/sentiment/trend?range=1H|24H|7D`

Response: `SentimentSnapshot[]`

#### `GET /api/stats`

Response:

```json
{ "totalPosts": 123, "sentimentBreakdown": { "positive": 10, "neutral": 5, "negative": 3 } }
```

### Data types

#### `Post`

```json
{
  "id": "string",
  "platform": "string",
  "handle": "string",
  "authorName": "string",
  "text": "string",
  "timestamp": "ISO-8601 string",
  "sentiment": "positive|neutral|negative",
  "sentimentConfidence": 0.0,
  "likes": 0,
  "shares": 0,
  "comments": 0,
  "isInfluencer": false,
  "createdAt": "ISO-8601 string"
}
```

#### `Alert`

```json
{
  "id": "string",
  "type": "spike|outage|influencer|string",
  "title": "string",
  "message": "string",
  "timestamp": "string",
  "platform": "string|null",
  "severity": "high|medium|low",
  "acknowledged": false,
  "createdAt": "ISO-8601 string"
}
```

#### `SentimentSnapshot`

```json
{
  "id": "string",
  "timestamp": "ISO-8601 string",
  "positive": 0,
  "neutral": 0,
  "negative": 0,
  "timeRange": "1H|24H|7D|string"
}
```

### WebSocket realtime

#### Connect

- **Default URL**: `/ws` on the same host.
- The client treats the connection as “connected” when it receives a `hello` message.

#### Message shape

```json
{ "type": "string", "payload": {} }
```

#### Supported `type` values

- `hello`: `{}` (or any payload)
- `new_post`: `Post`
- `new_alert`: `Alert`
- `alert.updated`: `Alert`

#### Backward/forward compatibility

The client also accepts:

- `post.created` (mapped to `new_post`)
- `alert.created` (mapped to `new_alert`)

