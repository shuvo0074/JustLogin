# Gym Management System API Documentation

## Overview

The Gym Management System provides a comprehensive REST API for managing gym operations, user authentication, class scheduling, and business administration. The API implements role-based access control with JWT authentication and business isolation.

**Base URL:** `http://localhost:8080/api/v1`  
**Authentication:** JWT Bearer tokens  
**Version:** v1  
**Database:** PostgreSQL

## Authentication

All API endpoints (except health checks) require authentication via JWT tokens in the Authorization header.

### Authentication Header Format
```
Authorization: Bearer <jwt_token>
```

### User Roles
- **member**: Basic gym member access
- **trainer**: Trainer with class management
- **owner**: Business administrator with full access (equivalent to business_admin/group_admin in the application logic)

---

## API Endpoints

### Health Check

#### GET /ping
Health check endpoint for monitoring service availability.

**Authentication:** None required  
**Response:** `200 OK`
```json
{
  "message": "pong"
}
```

---

## Authentication Endpoints

### POST /api/v1/auth/register
Register a new user account.

**Authentication:** None required  
**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123",
  "name": "John Doe",
  "role": "member",
  "business_id": 1
}
```

**Response:** `201 Created`
```json
{
  "message": "User registered successfully. Please check your email for verification.",
  "user_id": 123
}
```

**Error Responses:**
- `400 Bad Request`: Invalid input data
- `409 Conflict`: Email already exists
- `500 Internal Server Error`: Server error

### POST /api/v1/auth/login
Authenticate user and receive JWT token.

**Authentication:** None required  
**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 123,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "member",
    "business_id": 1
  },
  "expires_at": "2025-09-09T04:05:26Z"
}
```

**Error Responses:**
- `400 Bad Request`: Invalid credentials
- `401 Unauthorized`: Email not verified
- `500 Internal Server Error`: Server error

### POST /api/v1/auth/verify-email
Verify user email with verification token.

**Authentication:** None required  
**Request Body:**
```json
{
  "token": "verification_token_here"
}
```

**Response:** `200 OK`
```json
{
  "message": "Email verified successfully"
}
```

### POST /api/v1/auth/resend-verification
Resend email verification token.

**Authentication:** None required  
**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response:** `200 OK`
```json
{
  "message": "Verification email sent"
}
```

---

## Business Management Endpoints

### GET /api/v1/businesses
Get all businesses (accessible by authenticated users).

**Authentication:** Required (JWT)  
**Roles:** All roles  
**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "name": "NSF Gym",
    "address": "123 Main St",
    "phone": "+1234567890",
    "email": "contact@nsfgym.com",
    "created_at": "2025-01-01T00:00:00Z"
  }
]
```

### GET /api/v1/businesses/{id}
Get specific business details.

**Authentication:** Required (JWT)  
**Roles:** All roles  
**Parameters:** `id` (business ID)  
**Response:** `200 OK`
```json
{
  "id": 1,
  "name": "NSF Gym",
  "address": "123 Main St",
  "phone": "+1234567890",
  "email": "contact@nsfgym.com",
  "created_at": "2025-01-01T00:00:00Z"
}
```

### POST /api/v1/businesses
Create a new business.

**Authentication:** Required (JWT)  
**Roles:** group_admin only (owner role in database)  
**Request Body:**
```json
{
  "name": "New Gym",
  "address": "456 Oak St",
  "phone": "+1234567890",
  "email": "contact@newgym.com"
}
```

**Response:** `201 Created`
```json
{
  "id": 2,
  "name": "New Gym",
  "address": "456 Oak St",
  "phone": "+1234567890",
  "email": "contact@newgym.com",
  "created_at": "2025-09-08T12:00:00Z"
}
```

### PUT /api/v1/businesses/{id}
Update business information.

**Authentication:** Required (JWT)  
**Roles:** group_admin only (owner role in database)  
**Parameters:** `id` (business ID)  
**Request Body:**
```json
{
  "name": "Updated Gym Name",
  "address": "789 Pine St",
  "phone": "+1234567890",
  "email": "contact@updatedgym.com"
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "name": "Updated Gym Name",
  "address": "789 Pine St",
  "phone": "+1234567890",
  "email": "contact@updatedgym.com",
  "updated_at": "2025-09-08T12:30:00Z"
}
```

### DELETE /api/v1/businesses/{id}
Delete a business.

**Authentication:** Required (JWT)  
**Roles:** group_admin only (owner role in database)  
**Parameters:** `id` (business ID)  
**Response:** `204 No Content`

---

## Class Management Endpoints

### GET /api/v1/{business_id}/classes
Get all classes for a specific business.

**Authentication:** Required (JWT)  
**Roles:** All roles (with business access)  
**Parameters:** `business_id` (business ID)  
**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "name": "Morning Yoga",
    "description": "Relaxing yoga session",
    "instructor": "Jane Smith",
    "capacity": 20,
    "current_bookings": 15,
    "start_time": "2025-09-09T08:00:00Z",
    "end_time": "2025-09-09T09:00:00Z",
    "business_id": 1
  }
]
```

### GET /api/v1/{business_id}/classes/available
Get available classes for booking.

**Authentication:** Required (JWT)  
**Roles:** All roles (with business access)  
**Parameters:** `business_id` (business ID)  
**Response:** `200 OK`
```json
[
  {
    "id": 2,
    "name": "HIIT Training",
    "description": "High-intensity interval training",
    "instructor": "Mike Johnson",
    "capacity": 15,
    "current_bookings": 10,
    "start_time": "2025-09-09T18:00:00Z",
    "end_time": "2025-09-09T19:00:00Z",
    "business_id": 1
  }
]
```

### POST /api/v1/{business_id}/classes/{class_id}/book
Book a class (members only).

**Authentication:** Required (JWT)  
**Roles:** member only  
**Parameters:**
- `business_id` (business ID)
- `class_id` (class ID)  
**Response:** `201 Created`
```json
{
  "message": "Class booked successfully",
  "booking_id": 123,
  "class_id": 2,
  "user_id": 456,
  "booked_at": "2025-09-08T14:00:00Z"
}
```

**Error Responses:**
- `400 Bad Request`: Class is full or already booked
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Class not found

### DELETE /api/v1/{business_id}/classes/{class_id}/book
Cancel a class booking (members only).

**Authentication:** Required (JWT)  
**Roles:** member only  
**Parameters:**
- `business_id` (business ID)
- `class_id` (class ID)  
**Response:** `200 OK`
```json
{
  "message": "Booking cancelled successfully"
}
```

### GET /api/v1/{business_id}/my-bookings
Get user's class bookings.

**Authentication:** Required (JWT)  
**Roles:** member only  
**Parameters:** `business_id` (business ID)  
**Response:** `200 OK`
```json
[
  {
    "id": 123,
    "class_id": 2,
    "class_name": "HIIT Training",
    "start_time": "2025-09-09T18:00:00Z",
    "end_time": "2025-09-09T19:00:00Z",
    "booked_at": "2025-09-08T14:00:00Z",
    "status": "confirmed"
  }
]
```

---

## Legacy Endpoints (Mock Data)

### GET /api/v1/members
Get members list (mock data for backward compatibility).

**Authentication:** Required (JWT)  
**Roles:** All roles  
**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "name": "member",
    "email": "member@example.com"
  },
  {
    "id": 2,
    "name": "member2",
    "email": "member2@example.com"
  }
]
```

### GET /api/v1/trainers
Get trainers list (mock data).

**Authentication:** Required (JWT)  
**Roles:** All roles  
**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "name": "trainer1",
    "email": "trainer1@example.com",
    "specialization": "Yoga"
  }
]
```

### GET /api/v1/classes
Get classes list (mock data).

**Authentication:** Required (JWT)  
**Roles:** All roles  
**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "name": "Morning Yoga",
    "instructor": "Jane Smith",
    "time": "08:00-09:00"
  }
]
```

### GET /api/v1/payments
Get payments list (mock data).

**Authentication:** Required (JWT)  
**Roles:** All roles  
**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "member": "John Doe",
    "amount": 50.00,
    "date": "2025-09-01",
    "status": "paid"
  }
]
```

---

## Error Handling

### Common Error Response Format
```json
{
  "error": "Error message description",
  "code": "ERROR_CODE",
  "details": "Additional error details (optional)"
}
```

### HTTP Status Codes
- `200 OK`: Success
- `201 Created`: Resource created
- `204 No Content`: Success with no content
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Authentication required or invalid
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource conflict (e.g., duplicate email)
- `500 Internal Server Error`: Server error

### Authentication Errors
- `Authorization header required`
- `Invalid authorization format. Use 'Bearer <token>'`
- `Invalid token`
- `Token expired`
- `Insufficient permissions for this operation`

### Business Access Errors
- `Access denied to business`
- `Business not found`
- `User not associated with this business`

---

## Rate Limiting

The API implements rate limiting to prevent abuse:
- **Authenticated requests:** 1000 requests per hour
- **Unauthenticated requests:** 100 requests per hour
- **Login attempts:** 5 attempts per 15 minutes

---

## Data Formats

### Date/Time Format
All dates and times use ISO 8601 format:
```
YYYY-MM-DDTHH:MM:SSZ
Example: 2025-09-08T14:30:00Z
```

### Pagination
For endpoints that return lists, pagination is supported:
```
GET /api/v1/businesses?page=1&limit=10
```

**Response:**
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "total_pages": 3
  }
}
```

---

## Testing

### Postman Collection
A comprehensive Postman collection is available at:
`backend/gym-management-system.postman_collection.json`

### Test Users
The system includes test users for different roles:
- **NSF Admin (Business Admin):** `admin@nsfgym.com` / `admin123` (role: owner)
- **BKM Admin (Business Admin):** `admin@bkmfight.com` / `admin123` (role: owner)
- **NSF Member:** `member1@nsfgym.com` / `member123` (role: member)
- **BKM Member:** `member4@bkmfight.com` / `member123` (role: member)
- **Group Admin:** `groupadmin@tksports.com` / `admin123` (role: owner)

### Environment Variables
Set the following for testing:
```bash
JWT_SECRET=your_jwt_secret_here
DB_HOST=localhost
DB_PORT=5432
DB_NAME=gym_management
DB_USER=postgres
DB_PASSWORD=dev_password_123
```

---

## Security Considerations

1. **JWT Tokens**: Tokens expire after 24 hours
2. **Password Security**: Bcrypt hashing with salt
3. **Business Isolation**: Users can only access their associated business data
4. **Role-Based Access**: Strict enforcement of role permissions
5. **Input Validation**: All inputs are validated and sanitized
6. **HTTPS**: Always use HTTPS in production
7. **Rate Limiting**: Protection against brute force attacks

---

## Support

For API support or questions:
- **Documentation:** This document
- **Postman Collection:** `backend/gym-management-system.postman_collection.json`
- **Issues:** GitHub repository issues
- **Contact:** System administrator

---

*Last updated: September 8, 2025*
*API Version: v1*</content>
<parameter name="filePath">/home/avishek/work/project/gym-management-system/API_DOCUMENTATION.md