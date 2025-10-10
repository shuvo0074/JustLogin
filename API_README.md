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

---

## User Profile

### GET /api/v1/profile
Get the authenticated user's profile including booked training classes.

Authentication: Required (JWT)

Response: `200 OK`
```json
{
  "id": 12,
  "email": "test@example.com",
  "name": "Test User",
  "role": "member",
  "booked_classes": [
    { "id": 5, "class_id": 2, "name": "Boxing", "schedule": "2025-09-15T18:00:00Z" }
  ]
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
Get all classes for a specific business with assigned trainers.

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
    "enrolled": 15,
    "price": 25.00,
    "schedule": "2025-09-09T08:00:00Z",
    "duration": 60,
    "business_id": 1,
    "trainers": [
      {
        "id": 2,
        "email": "trainer1@nsfgym.com",
        "name": "Trainer Mike",
        "role": "trainer",
        "business_id": 1
      },
      {
        "id": 3,
        "email": "trainer2@nsfgym.com", 
        "name": "Trainer Sarah",
        "role": "trainer",
        "business_id": 1
      }
    ]
  }
]
```

### GET /api/v1/{business_id}/classes/available
Get available classes for booking with assigned trainers.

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
    "enrolled": 10,
    "price": 30.00,
    "schedule": "2025-09-09T18:00:00Z",
    "duration": 45,
    "business_id": 1,
    "trainers": [
      {
        "id": 4,
        "email": "trainer3@bkmfight.com",
        "name": "Trainer John",
        "role": "trainer",
        "business_id": 2
      }
    ]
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
**Request Body:**
```json
{
  "notes": "Looking forward to this class!"
}
```
**Response:** `201 Created`
```json
{
  "message": "Class booked successfully",
  "class_id": 2
}
```

**Error Responses:**
- `400 Bad Request`: Class is full or already booked
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Class not found
- `409 Conflict`: User already booked this class

### DELETE /api/v1/{business_id}/classes/{class_id}/book
Cancel a class booking (members only). **Note: Bookings cannot be cancelled within 2 hours of the class start time.**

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

**Error Responses:**
- `400 Bad Request`: Cannot cancel booking within 2 hours of session
- `404 Not Found`: Booking not found or already cancelled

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
    "instructor": "Mike Johnson",
    "schedule": "2025-09-09T18:00:00Z",
    "duration": 45,
    "price": 30.00,
    "booking_date": "2025-09-08T14:00:00Z",
    "status": "confirmed",
    "notes": "Looking forward to this class!"
  }
]
```

### POST /api/v1/{business_id}/classes/{class_id}/trainers
Assign multiple trainers to a class (admin only).

**Authentication:** Required (JWT)  
**Roles:** business_admin or group_admin only  
**Parameters:**
- `business_id` (business ID)
- `class_id` (class ID)
**Request Body:**
```json
{
  "trainer_ids": [2, 3, 5]
}
```
**Response:** `200 OK`
```json
{
  "success": true,
  "assigned": [2, 3, 5]
}
```

**Error Responses:**
- `400 Bad Request`: Invalid trainer IDs or request payload
- `403 Forbidden`: Insufficient permissions
- `500 Internal Server Error`: Failed to assign trainers

---

## Trainer Scheduling Endpoints

### POST /api/v1/{business_id}/classes
Create a new class (business_admin, group_admin, or trainer).

**Authentication:** Required (JWT)  
**Roles:** business_admin, group_admin, or trainer  
**Parameters:** `business_id` (business ID)  
**Request Body:**
```json
{
  "name": "Evening Yoga",
  "schedule": "2025-10-10T18:00:00Z",
  "duration": 60,
  "capacity": 20,
  "price": 25.00,
  "description": "Relaxing yoga session",
  "trainer_ids": [2, 3]
}
```
**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Class created successfully",
  "class": {
    "id": 10,
    "name": "Evening Yoga",
    "schedule": "2025-10-10T18:00:00Z",
    "duration": 60,
    "capacity": 20,
    "price": 25.00,
    "description": "Relaxing yoga session",
    "business_id": 1,
    "instructor": "Trainer Mike, Trainer Sarah",
    "trainers": [
      { "id": 2, "name": "Trainer Mike", "email": "trainer1@nsfgym.com", "role": "trainer", "business_id": 1 },
      { "id": 3, "name": "Trainer Sarah", "email": "trainer2@nsfgym.com", "role": "trainer", "business_id": 1 }
    ]
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid input or trainer IDs
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Business or trainer not found

---

### PUT /api/v1/{business_id}/classes/{class_id}
Update an existing class (business_admin, group_admin, or assigned trainer).

**Authentication:** Required (JWT)  
**Roles:** business_admin, group_admin, or assigned trainer  
**Parameters:** `business_id`, `class_id`  
**Request Body:** Same as class creation  
**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Class updated successfully",
  "class": { ...updated class object... }
}
```

---

### DELETE /api/v1/{business_id}/classes/{class_id}
Delete a class (business_admin or group_admin only).

**Authentication:** Required (JWT)  
**Roles:** business_admin, group_admin  
**Parameters:** `business_id`, `class_id`  
**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Class deleted successfully"
}
```

---

**Trainer Scheduling Permissions:**  
- Trainers can create and update classes for their own business.
- Admins (business_admin, group_admin) can create, update, and delete any class in their business.
- Only admins can assign trainers to classes.

---

**Assigning Admins as Trainers**

Admins (business_admin or group_admin) can also be assigned as trainers to a class if their user account has the `trainer` role or is included in the `trainer_ids` array during class creation or update.

- To assign an admin as a trainer, include their user ID in the `trainer_ids` array when scheduling or updating a class.
- If your admin user does not have the `trainer` role, you can either:
  - Update their role to include `trainer`, or
  - Allow multi-role logic (e.g., `roles: ["business_admin", "trainer"]`).
- The backend will validate and link any user with the `trainer` role to the class as a trainer, regardless of other roles.

**Example:**
```json
{
  "name": "Advanced HIIT",
  "trainer_ids": [1, 2]
}
```
This assigns both the admin (ID 1) and another trainer (ID 2) to the class.

**Best Practice:**
- For flexibility, allow users to have multiple roles if your business logic requires admins to also act as trainers.
- When fetching trainers for a business, ensure your query includes users with both `trainer` and admin roles if needed.

---

## Business Data Endpoints

### GET /api/v1/{business_id}/members
Get all members for a specific business.

**Authentication:** Required (JWT)  
**Roles:** business_admin or group_admin  
**Parameters:** `business_id` (business ID)  
**Response:** `200 OK`
```json
[
  {
    "id": 10,
    "email": "member1@nsfgym.com",
    "name": "John Member",
    "phone": "+1234567890",
    "role": "member",
    "is_email_verified": true,
    "created_at": "2025-09-01T00:00:00Z",
    "updated_at": "2025-09-01T00:00:00Z"
  }
]
```

### GET /api/v1/{business_id}/trainers
Get all trainers for a specific business.

**Authentication:** Required (JWT)  
**Roles:** business_admin or group_admin  
**Parameters:** `business_id` (business ID)  
**Response:** `200 OK`
```json
[
  {
    "id": 2,
    "email": "trainer1@nsfgym.com",
    "name": "Trainer Mike",
    "phone": "+1234567890",
    "is_email_verified": true,
    "total_classes": 5,
    "created_at": "2025-09-01T00:00:00Z",
    "updated_at": "2025-09-01T00:00:00Z"
  }
]
```

### GET /api/v1/{business_id}/payments
Get payment information for a specific business.

**Authentication:** Required (JWT)  
**Roles:** business_admin or group_admin  
**Parameters:** `business_id` (business ID)  
**Response:** `200 OK`
```json
[
  {
    "booking_id": 123,
    "user_id": 10,
    "class_id": 2,
    "status": "confirmed",
    "member_email": "member1@nsfgym.com",
    "member_name": "John Member",
    "class_name": "HIIT Training",
    "amount": 30.00,
    "booking_date": "2025-09-08T14:00:00Z",
    "last_updated": "2025-09-08T14:00:00Z"
  }
]
```

---

## Group Admin Endpoints

### GET /api/v1/group/dashboard
Get analytics and overview for group admin.

**Authentication:** Required (JWT)  
**Roles:** group_admin only  
**Response:** `200 OK`
```json
{
  "summary": {
    "total_businesses": 2,
    "total_members": 15,
    "total_classes": 20,
    "total_bookings": 45
  },
  "businesses": [
    {
      "id": 1,
      "name": "NSF Gym",
      "type": "gym",
      "is_active": true,
      "total_members": 8,
      "total_classes": 5,
      "total_bookings": 20
    }
  ],
  "recent_activity": [
    {
      "timestamp": "2025-09-08T14:00:00Z",
      "member_email": "member1@nsfgym.com",
      "class_name": "HIIT Training",
      "business_name": "NSF Gym",
      "status": "confirmed"
    }
  ]
}
```

### GET /api/v1/group/members
Get all members across all businesses.

**Authentication:** Required (JWT)  
**Roles:** group_admin only  
**Response:** `200 OK`
```json
[
  {
    "id": 10,
    "email": "member1@nsfgym.com",
    "first_name": "John",
    "last_name": "Member",
    "phone": "+1234567890",
    "role": "member",
    "is_active": true,
    "created_at": "2025-09-01T00:00:00Z",
    "business_name": "NSF Gym",
    "business_id": 1
  }
]
```

### GET /api/v1/group/businesses/{business_id}/analytics
Get detailed analytics for a specific business.

**Authentication:** Required (JWT)  
**Roles:** group_admin only  
**Parameters:** `business_id` (business ID)  
**Response:** `200 OK`
```json
{
  "business_info": {
    "id": 1,
    "name": "NSF Gym",
    "type": "gym"
  },
  "member_stats": {
    "total_members": 8,
    "active_members": 7,
    "total_trainers": 3
  },
  "class_stats": {
    "total_classes": 5,
    "total_bookings": 20,
    "total_revenue": 600.00
  }
}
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
*API Version: v1*
