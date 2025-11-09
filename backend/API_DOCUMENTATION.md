# API Documentation

## Base URL
```
http://localhost:3000/api
```

## Events API

### GET /api/events
Get all events

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "title": "Event Title",
    "description": "Event description",
    "location": "Event location",
    "date": "2025-12-01T10:00:00Z",
    "image_url": "https://example.com/image.jpg",
    "created_at": "2025-11-02T12:00:00Z",
    "updated_at": "2025-11-02T12:00:00Z"
  }
]
```

### GET /api/events/:id
Get event by ID with related tags and participants

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "title": "Event Title",
  "description": "Event description",
  "location": "Event location",
  "date": "2025-12-01T10:00:00Z",
  "image_url": "https://example.com/image.jpg",
  "created_at": "2025-11-02T12:00:00Z",
  "updated_at": "2025-11-02T12:00:00Z",
  "tags": [...],
  "participants": [...]
}
```

### POST /api/events
Create a new event

**Request Body:**
```json
{
  "title": "Event Title",
  "description": "Event description",
  "location": "Event location",
  "date": "2025-12-01T10:00:00Z",
  "image_url": "https://example.com/image.jpg"
}
```

**Required:** `title`, `date`

**Response:** `201 Created`

### PUT /api/events/:id
Update an event

**Request Body:** (all fields optional)
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "location": "Updated location",
  "date": "2025-12-01T10:00:00Z",
  "image_url": "https://example.com/image.jpg"
}
```

**Response:** `200 OK`

### DELETE /api/events/:id
Delete an event

**Response:** `204 No Content`

### GET /api/events/search
Search events with filters

**Query Parameters:**
- `q` - Search query (title/description)
- `location` - Filter by location
- `dateFrom` - Start date (ISO format)
- `dateTo` - End date (ISO format)
- `tagIds` - Array of tag IDs

**Example:** `/api/events/search?q=conference&location=Berlin&dateFrom=2025-01-01`

**Response:** `200 OK`

### POST /api/events/:id/tags/:tagId
Add a tag to an event

**Response:** `200 OK`

### DELETE /api/events/:id/tags/:tagId
Remove a tag from an event

**Response:** `200 OK`

### POST /api/events/:id/participants/:participantId
Add a participant to an event

**Response:** `200 OK`

### DELETE /api/events/:id/participants/:participantId
Remove a participant from an event

**Response:** `200 OK`

---

## Tags API

### GET /api/tags
Get all tags

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "name": "Conference",
    "color": "#3B82F6",
    "created_at": "2025-11-02T12:00:00Z",
    "updated_at": "2025-11-02T12:00:00Z"
  }
]
```

### GET /api/tags/:id
Get tag by ID

**Response:** `200 OK`

### GET /api/tags/:id/events
Get all events for a specific tag

**Response:** `200 OK`

### POST /api/tags
Create a new tag

**Request Body:**
```json
{
  "name": "Tag Name",
  "color": "#3B82F6"
}
```

**Required:** `name`  
**Optional:** `color` (default: `#3B82F6`)

**Response:** `201 Created`

### PUT /api/tags/:id
Update a tag

**Request Body:** (all fields optional)
```json
{
  "name": "Updated Name",
  "color": "#FF0000"
}
```

**Response:** `200 OK`

### DELETE /api/tags/:id
Delete a tag

**Response:** `204 No Content`

---

## Participants API

### GET /api/participants
Get all participants

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@example.com",
    "phone": "+1234567890",
    "created_at": "2025-11-02T12:00:00Z",
    "updated_at": "2025-11-02T12:00:00Z"
  }
]
```

### GET /api/participants/:id
Get participant by ID with events (marked as past/upcoming)

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "first_name": "John",
  "last_name": "Doe",
  "email": "john.doe@example.com",
  "phone": "+1234567890",
  "created_at": "2025-11-02T12:00:00Z",
  "updated_at": "2025-11-02T12:00:00Z",
  "events": [
    {
      "id": "uuid",
      "title": "Event Title",
      "date": "2025-12-01T10:00:00Z",
      "is_past": false,
      ...
    }
  ]
}
```

### GET /api/participants/:id/events
Get all events for a participant

**Response:** `200 OK`

### POST /api/participants
Create a new participant

**Request Body:**
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john.doe@example.com",
  "phone": "+1234567890"
}
```

**Required:** `first_name`, `last_name`  
**Optional:** `email`, `phone`

**Response:** `201 Created`

### PUT /api/participants/:id
Update a participant

**Request Body:** (all fields optional)
```json
{
  "first_name": "Jane",
  "last_name": "Doe",
  "email": "jane.doe@example.com",
  "phone": "+1234567890"
}
```

**Response:** `200 OK`

### DELETE /api/participants/:id
Delete a participant

**Response:** `204 No Content`

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Validation error message"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 409 Conflict
```json
{
  "error": "Resource already exists"
}
```

### 500 Internal Server Error
```json
{
  "error": "Failed to process request"
}
```

