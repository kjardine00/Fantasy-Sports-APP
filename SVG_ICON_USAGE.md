# SVG Icon Usage Documentation

This document catalogs all areas in the project where SVG-like icons are being used.

## Table of Contents
1. [SVG Files in `/public/icons/`](#svg-files-in-publicicons)
2. [Custom Icon Component (`IconDefault`)](#custom-icon-component-icondefault)
3. [Lucide React Icons](#lucide-react-icons)
4. [Inline SVG Elements](#inline-svg-elements)
5. [SVG Files Referenced as Images](#svg-files-referenced-as-images)

---

## SVG Files in `/public/icons/`

The following SVG files are stored in the `public/icons/` directory:

1. **`baseball-bat.svg`** - Default fallback icon for team logos
2. **`clipboard-icon.svg`** - Clipboard icon
3. **`cross-round.svg`** - Round cross/close icon
4. **`down-round.svg`** - Round down arrow icon
5. **`setting-gear-icon.svg`** - Settings/gear icon
6. **`up-round.svg`** - Round up arrow icon

### Usage Locations:

#### `baseball-bat.svg`
- **File**: `app/league/[shortCode]/team/[teamId]/page.tsx`
  - Line 98: Fallback for team icon display
- **File**: `app/league/components/MyTeamCard.tsx`
  - Line 25: Fallback for team icon when `team_icon` is not set
- **File**: `app/league/[shortCode]/team/[teamId]/components/TeamInfoCard.tsx`
  - Line 24: Fallback for team logo display
- **File**: `app/league/[shortCode]/team/[teamId]/components/TeamIconSelector.tsx`
  - Line 97: Fallback for selected icon preview
  - Line 101: Error fallback handler
  - Line 156: Fallback for carousel icon display
  - Line 160: Error fallback handler

#### `setting-gear-icon.svg`
- **File**: `app/league/[shortCode]/team/[teamId]/components/EditTeamBtn.tsx`
  - Line 28: Settings icon for "Edit Team" button

---

## Custom Icon Component (`IconDefault`)

**Location**: `app/components/Default/IconDefault.tsx`

A reusable component that renders inline SVG icons using path data. Supports the following icon types:

### Available Icons:
- `edit` - Edit/pencil icon
- `check` - Checkmark icon
- `cancel` - Cancel/X icon
- `save` - Save/checkmark icon
- `delete` - Delete/trash icon
- `settings` - Settings/gear icon
- `close` - Close/X icon
- `arrow-up` - Up arrow icon
- `arrow-down` - Down arrow icon
- `plus` - Plus icon
- `minus` - Minus icon

### Component Props:
- `name`: IconName (required)
- `className`: string (default: 'h-5 w-5')
- `size`: number | string (optional)
- `strokeWidth`: number (default: 2)
- `fill`: string (default: 'none')
- `stroke`: string (default: 'currentColor')

### Usage:
```tsx
import IconDefault from '@/app/components/Default/IconDefault';

<IconDefault name="edit" className="h-6 w-6" />
```

---

## Lucide React Icons

**Library**: `lucide-react` (version ^0.562.0)

Lucide React provides SVG icon components. The following icons are used in the project:

### Icons Used:

1. **`Plus`** - Plus icon
   - **File**: `app/components/JoinALeagueCard.tsx`
     - Line 3: Import
     - Line 9: Used in card figure (w-24 h-24)
   - **File**: `app/league/join/page.tsx`
     - Line 6: Import
     - Line 42: Used in "Create A League" button (w-6 h-6)
   - **File**: `app/league/create/page.tsx`
     - Line 4: Import
     - Line 21: Used in "Join A League" button (w-6 h-6)

2. **`ClipboardList`** - Clipboard list icon
   - **File**: `app/components/CreateALeagueCard.tsx`
     - Line 4: Import
     - Line 10: Used in card figure (w-24 h-24)

### Usage Pattern:
```tsx
import { Plus, ClipboardList } from 'lucide-react';

<Plus className="w-24 h-24 text-white" />
```

---

## Inline SVG Elements

Components that contain inline SVG markup directly in JSX:

### 1. **ExitButtonDefault Component**
**Location**: `app/components/Default/ExitButtonDefault.tsx`
- **Lines 27-41**: Inline SVG for close/X icon
- **Usage**: Close button with X icon (stroke-based)

### 2. **Alert Component**
**Location**: `app/components/Alert/Alert.tsx`
- **Lines 23-34**: Inline SVG for alert icons
- **Icons**: Dynamic based on alert type (INFO, SUCCESS, WARNING, ERROR)
- **Path data stored in**: `getAlertIcon()` function (lines 4-17)

### 3. **WorkInProgressModal Component**
**Location**: `app/components/WorkInProgressModal.tsx`
- **Lines 39-51**: Inline SVG for warning icon
- **Icon**: Warning triangle icon

### 4. **PageHeader Component** 
**Location**: `app/components/Layout/PageHeader.tsx`
- **Lines 45-58**: Inline SVG for back arrow icon
- **Usage**: Breadcrumb navigation arrow

### 5. **ConfirmationModal Component**
**Location**: `app/components/ConfirmationModal/ConfirmationModal.tsx`
- **Lines 76-121**: Inline SVG icons based on variant
- **Icons**: 
  - Warning icon (lines 88-97)
  - Error icon (lines 99-108)
  - Info icon (lines 110-119)
- **Usage**: Modal confirmation dialogs with variant-specific icons

### 6. **TeamIconSelector Component**
**Location**: `app/league/[shortCode]/team/[teamId]/components/TeamIconSelector.tsx`
- **Lines 116-129**: Inline SVG for left arrow (previous icon button)
- **Lines 174-187**: Inline SVG for right arrow (next icon button)
- **Usage**: Carousel navigation arrows

---

## SVG Files Referenced as Images

### Standalone SVG File

1. **`app/baseball-icon.svg`**
   - Standalone SVG file in the app directory
   - Contains a baseball emoji-style SVG (36x36 viewBox)
   - Currently not directly referenced in code, but available for use

---

## Summary by Component

### Components Using SVG Icons:

1. **`app/components/Default/IconDefault.tsx`** - Custom icon component with 11 icon types
2. **`app/components/Default/ExitButtonDefault.tsx`** - Close button with inline SVG
3. **`app/components/Alert/Alert.tsx`** - Alert component with dynamic SVG icons
4. **`app/components/WorkInProgressModal.tsx`** - Warning modal with inline SVG
5. **`app/components/Layout/PageHeader.tsx`** - Breadcrumb arrow with inline SVG
6. **`app/components/ConfirmationModal/ConfirmationModal.tsx`** - Variant-specific icons (warning/error/info) with inline SVG
7. **`app/components/JoinALeagueCard.tsx`** - Uses Lucide `Plus` icon
8. **`app/components/CreateALeagueCard.tsx`** - Uses Lucide `ClipboardList` icon
9. **`app/league/[shortCode]/team/[teamId]/components/TeamIconSelector.tsx`** - Navigation arrows (inline SVG)
9. **`app/league/[shortCode]/team/[teamId]/components/EditTeamBtn.tsx`** - Settings gear icon (SVG file)
10. **`app/league/[shortCode]/team/[teamId]/page.tsx`** - Team icon display (SVG file fallback)
11. **`app/league/components/MyTeamCard.tsx`** - Team icon display (SVG file fallback)
12. **`app/league/[shortCode]/team/[teamId]/components/TeamInfoCard.tsx`** - Team logo display (SVG file fallback)
13. **`app/league/join/page.tsx`** - Uses Lucide `Plus` icon
14. **`app/league/create/page.tsx`** - Uses Lucide `Plus` icon

---

## Icon Usage Patterns

### Pattern 1: SVG File References
```tsx
<img src="/icons/baseball-bat.svg" alt="team-logo" />
```

### Pattern 2: Custom Icon Component
```tsx
<IconDefault name="edit" className="h-5 w-5" />
```

### Pattern 3: Lucide React Icons
```tsx
import { Plus } from 'lucide-react';
<Plus className="w-24 h-24" />
```

### Pattern 4: Inline SVG
```tsx
<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="..." />
</svg>
```

---

## Recommendations

1. **Consolidation Opportunity**: Consider consolidating icon usage to a single system (e.g., all Lucide React or all IconDefault) for consistency
2. **Icon Library**: The project uses both Lucide React and custom IconDefault - consider standardizing
3. **SVG File Management**: SVG files in `/public/icons/` are used as fallbacks - ensure they're optimized
4. **Accessibility**: Ensure all SVG icons have proper `aria-label` or `alt` attributes where needed

---

*Last Updated: Generated automatically from codebase analysis*
