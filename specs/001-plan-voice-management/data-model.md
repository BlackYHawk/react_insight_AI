# Data Model: Voice and Text Plan Creation

**Date**: 2025-12-27
**Feature**: 001-plan-voice-management

## Entity Overview

This document defines the data model for the time management plan system, including entities, relationships, validation rules, and state transitions.

## Core Entities

### 1. Plan

**Purpose**: Represents a user's time management item

**Attributes**:
- `id` (UUID, Primary Key): Unique identifier for the plan
- `content` (String, NOT NULL): The plan description/content
- `startTime` (DateTime, NOT NULL): Start date and time of the plan
- `endTime` (DateTime, NOT NULL): End date and time of the plan
- `createdAt` (DateTime, NOT NULL): Timestamp when plan was created
- `updatedAt` (DateTime, NOT NULL): Timestamp when plan was last modified
- `locationId` (UUID, Foreign Key): Reference to associated location (optional)
- `status` (Enum): ACTIVE, COMPLETED, CANCELLED (default: ACTIVE)

**Validation Rules**:
- `content` must be 1-500 characters
- `startTime` must be in the future or within past 24 hours
- `endTime` must be after `startTime`
- `startTime` and `endTime` must be in UTC format

**State Transitions**:
- NEW → ACTIVE: Plan created and saved
- ACTIVE → COMPLETED: User marks plan as completed
- ACTIVE → CANCELLED: User cancels the plan
- CANCELLED → ACTIVE: User reactivates a cancelled plan
- COMPLETED → ACTIVE: User reactivates a completed plan

**Relationships**:
- Has many Tags (many-to-many via PlanTags junction table)
- Has one Location (optional, one-to-one)
- Belongs to user (single-user app, implicit)

---

### 2. Tag

**Purpose**: Categorization labels for organizing and filtering plans

**Attributes**:
- `id` (UUID, Primary Key): Unique identifier for the tag
- `name` (String, NOT NULL): Tag name (e.g., "Work", "Personal", "Urgent")
- `color` (String, NOT NULL): Hex color code for tag display (e.g., "#FF5733")
- `createdAt` (DateTime, NOT NULL): Timestamp when tag was created

**Validation Rules**:
- `name` must be 1-50 characters
- `name` must be unique (case-insensitive)
- `color` must be valid hex color format (#RRGGBB)
- Reserved names: "untagged" (system reserved)

**State Transitions**:
- NEW → ACTIVE: Tag created and available for use
- ACTIVE → ARCHIVED: Tag no longer used for new plans (existing associations preserved)
- ARCHIVED → ACTIVE: Tag made available again

**Relationships**:
- Has many Plans (many-to-many via PlanTags junction table)
- No direct user relationship (implicit via single-user app)

---

### 3. PlanTags (Junction Table)

**Purpose**: Many-to-many relationship between Plans and Tags

**Attributes**:
- `id` (UUID, Primary Key): Unique identifier for the association
- `planId` (UUID, Foreign Key): Reference to Plan
- `tagId` (UUID, Foreign Key): Reference to Tag
- `createdAt` (DateTime, NOT NULL): Timestamp when association was created

**Validation Rules**:
- `planId` and `tagId` combination must be unique
- Both referenced entities must exist

**State Transitions**:
- NEW → ACTIVE: Tag assigned to plan
- ACTIVE → DELETED: Tag removed from plan

**Relationships**:
- Belongs to one Plan
- Belongs to one Tag

---

### 4. Location

**Purpose**: Optional geographic information associated with a plan

**Attributes**:
- `id` (UUID, Primary Key): Unique identifier for the location
- `name` (String, NOT NULL): Location name/label
- `latitude` (Float, NOT NULL): GPS latitude coordinate
- `longitude` (Float, NOT NULL): GPS longitude coordinate
- `address` (String, NULL): Full street address (optional)
- `createdAt` (DateTime, NOT NULL): Timestamp when location was created

**Validation Rules**:
- `name` must be 1-100 characters
- `latitude` must be between -90 and 90
- `longitude` must be between -180 and 180
- `address` can be null or 1-200 characters

**State Transitions**:
- NEW → ACTIVE: Location created and available for use
- ACTIVE → ARCHIVED: Location no longer used (existing plan associations preserved)
- ARCHIVED → ACTIVE: Location made available again

**Relationships**:
- Has many Plans (one-to-many, a location can be associated with multiple plans)
- No direct user relationship (implicit via single-user app)

---

### 5. VoiceInput (Optional - for analytics/debugging)

**Purpose**: Stores voice input metadata (not audio data, for privacy)

**Attributes**:
- `id` (UUID, Primary Key): Unique identifier
- `planId` (UUID, Foreign Key): Associated plan (optional)
- `transcription` (String, NOT NULL): Transcribed text
- `confidence` (Float, NOT NULL): Confidence score (0-1)
- `durationMs` (Integer, NOT NULL): Audio duration in milliseconds
- `createdAt` (DateTime, NOT NULL): Timestamp

**Validation Rules**:
- `transcription` must be 1-1000 characters
- `confidence` must be between 0 and 1
- `durationMs` must be positive

**Note**: This entity is optional and can be used for analytics/debugging. Audio data is NOT stored for privacy.

---

## Database Schema (SQLite)

```sql
-- Plans table
CREATE TABLE plans (
  id TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  startTime TEXT NOT NULL,
  endTime TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  locationId TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  FOREIGN KEY (locationId) REFERENCES locations(id)
);

-- Tags table
CREATE TABLE tags (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL,
  createdAt TEXT NOT NULL
);

-- PlanTags junction table
CREATE TABLE plan_tags (
  id TEXT PRIMARY KEY,
  planId TEXT NOT NULL,
  tagId TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  FOREIGN KEY (planId) REFERENCES plans(id),
  FOREIGN KEY (tagId) REFERENCES tags(id),
  UNIQUE(planId, tagId)
);

-- Locations table
CREATE TABLE locations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  address TEXT,
  createdAt TEXT NOT NULL
);

-- Indexes for performance
CREATE INDEX idx_plans_start_time ON plans(startTime);
CREATE INDEX idx_plans_created_at ON plans(createdAt);
CREATE INDEX idx_plans_status ON plans(status);
CREATE INDEX idx_plan_tags_plan_id ON plan_tags(planId);
CREATE INDEX idx_plan_tags_tag_id ON plan_tags(tagId);
CREATE INDEX idx_locations_name ON locations(name);

-- Enable WAL mode for better concurrency
PRAGMA journal_mode = WAL;
```

## Relationships Diagram

```
Plan (1) ----------> (M) Tag
  | (M)                  |
  |                      |
  v                      |
Location (1) <---------- (M)

Plan (1) --> (M) PlanTags (M) <-- (1) Tag
```

## Validation Logic

### Time Range Validation

**Business Rules**:
1. Plans cannot start in the past (more than 24 hours ago)
2. End time must be after start time
3. Maximum plan duration: 30 days
4. Minimum plan duration: 5 minutes

**Validation Flow**:
```
Input: startTime, endTime
1. Parse and validate timestamps (not null, valid format)
2. Convert to UTC if needed
3. Check: endTime > startTime
4. Check: startTime >= (currentTime - 24 hours)
5. Check: (endTime - startTime) >= 5 minutes
6. Check: (endTime - startTime) <= 30 days
7. Return validation result with specific error messages
```

### Duplicate Plan Detection

**Business Rule**: Warn user if creating a plan with similar content and overlapping time range

**Detection Logic**:
```javascript
// Pseudocode
const similarityThreshold = 0.7; // 70% content similarity
const timeOverlapThreshold = 0.5; // 50% time overlap

function detectDuplicate(newPlan, existingPlans) {
  return existingPlans.filter(plan => {
    const contentSim = calculateSimilarity(newPlan.content, plan.content);
    const timeOverlap = calculateTimeOverlap(newPlan, plan);
    return contentSim > similarityThreshold && timeOverlap > timeOverlapThreshold;
  });
}
```

## Data Access Patterns

### Common Queries

**1. Get all plans for a date range**
```sql
SELECT * FROM plans
WHERE startTime >= ? AND endTime <= ?
ORDER BY startTime ASC;
```

**2. Get plans with tags**
```sql
SELECT p.*, GROUP_CONCAT(t.name) as tags
FROM plans p
LEFT JOIN plan_tags pt ON p.id = pt.planId
LEFT JOIN tags t ON pt.tagId = t.id
WHERE p.id = ?
GROUP BY p.id;
```

**3. Search plans by content**
```sql
SELECT * FROM plans
WHERE content LIKE '%' || ? || '%'
ORDER BY createdAt DESC;
```

**4. Get tag usage statistics**
```sql
SELECT t.name, t.color, COUNT(pt.planId) as usageCount
FROM tags t
LEFT JOIN plan_tags pt ON t.id = pt.tagId
GROUP BY t.id, t.name, t.color
ORDER BY usageCount DESC;
```

## Migration Strategy

**Version 1 (Initial)**:
- Create all tables with initial schema
- No data migration needed

**Future Migrations**:
- Add version tracking table
- Implement migration scripts for schema changes
- Backup database before migrations
- Rollback capability for failed migrations

## Data Privacy & Security

**Privacy Principles**:
- All data stored locally on device
- No cloud synchronization
- No analytics tracking of user data
- Optional device-level encryption for database

**Security Measures**:
- Input sanitization for all text fields
- SQL injection prevention via parameterized queries
- Validation on both client and database level
- Secure random UUID generation for primary keys

## Backup & Restore

**Local Backup**:
- Export to JSON format
- Include all entities and relationships
- User-initiated via settings screen

**Restore**:
- Import from backup JSON
- Validate data integrity
- Merge with existing data (avoid duplicates)
- Clear existing data option available
