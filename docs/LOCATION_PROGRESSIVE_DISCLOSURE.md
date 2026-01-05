# Location Progressive Disclosure Implementation

## Overview
This document describes the implementation of V0 Prompt 3: Progressive Disclosure + Auto-fill for the FAMS location hierarchy.

## Features Implemented

### 1. Location Mode Selector
Users can choose between two modes:
- **Template Mode (Recommended)**: Quick selection from saved location templates
- **Manual Mode**: Step-by-step progressive disclosure

### 2. Template Mode
- Dropdown with searchable location templates
- Auto-populates all location fields from template
- Displays resolved location path
- Allows override of deeper nodes if needed

### 3. Manual Mode with Progressive Disclosure
**Step 1: Context Node Selection**
- Select Division/Department
- Triggers API call to `/api/location-nodes/:id/context`
- Auto-fills upstream fields (country/state/institution)
- Preselects default premises if available

**Step 2: Premises Selection**
- Dropdown filtered to context branch
- Required field
- Shows full path in dropdown options

**Step 3-5: Optional Detail** (Building/Floor/Room)
- Hidden by default
- "Add more detail" link reveals advanced options
- Dependent dropdowns enabled only when parent selected
- Each level fetches children from API

### 4. Resolved Location Summary
- Displays full path: "Institution → Division → Premises → Building → Floor → Room"
- "Clear location" button to reset selection
- Compact visual display

### 5. Data Mapping
**New Fields:**
- `context_node_id` (required) - Division/Department
- `premises_node_id` (required) - Physical location
- `location_node_id` (nullable) - Deepest physical node

**Backward Compatibility:**
- `location_id` computed from deepest node
- Both old and new fields returned in API

## API Endpoints Used

### GET /api/location-templates
Returns all location templates for the user's tenant.

### GET /api/location-nodes
Query parameters:
- `level`: Filter by node type (context, premises, building, floor, room)
- `contextId`: Filter to specific context branch
- `parentId`: Filter to children of parent node

### GET /api/location-nodes/:id/context
Returns context defaults and ancestor information for auto-fill.

### GET /api/location-nodes/:id/path
Returns full hierarchical path for a location node.

## Validation Rules
1. Context node and premises are required
2. Building/Floor/Room are optional
3. Dependent dropdowns disabled until parent selected
4. Template mode allows override of deeper nodes only

## User Experience
- Template mode: 1 click selection
- Manual mode: 2-5 clicks depending on detail needed
- Progressive disclosure reduces cognitive load
- Typeahead search in all dropdowns
- Visual feedback with resolved location display

## Benefits
- Reduces location selection from 5+ required fields to 1-2
- Context-aware auto-fill eliminates redundant data entry
- Templates enable instant capture of frequent locations
- Progressive disclosure keeps UI clean
- Maintains full flexibility for detailed location specification
</parameter>
