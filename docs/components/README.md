# AudioFactory Design System - Component Documentation

**Last Updated:** 2025-12-18

## Overview

This design system provides a consistent set of UI components for the AudioFactory application. All components are built with accessibility, responsiveness, and developer experience in mind.

## Design Tokens

### Colors

The design system uses CSS variables for theming. Colors are defined in `app/globals.css`:

- **Primary**: Main brand color
- **Secondary**: Secondary actions and accents
- **Destructive**: Error states and destructive actions
- **Success**: Success states and positive feedback
- **Warning**: Warning states and cautionary messages
- **Info**: Informational messages
- **Muted**: Subtle text and backgrounds
- **Border/Input**: Form element borders

### Spacing

Consistent spacing scale using Tailwind's default spacing (4px base unit):
- `1` = 4px
- `2` = 8px
- `3` = 12px
- `4` = 16px
- `6` = 24px
- `8` = 32px
- etc.

### Typography

- **Font Sizes**: `text-xs` (12px), `text-sm` (14px), `text-base` (16px), `text-lg` (18px), `text-xl` (20px), `text-2xl` (24px)
- **Font Weights**: `font-normal` (400), `font-medium` (500), `font-semibold` (600), `font-bold` (700)
- **Line Heights**: Automatically handled by Tailwind

### Border Radius

- **Default**: `0.5rem` (8px) - `rounded-md`
- **Small**: `calc(var(--radius) - 4px)` - `rounded-sm`
- **Large**: `var(--radius)` - `rounded-lg`

### Responsive Breakpoints

- **Mobile**: 375px, 414px (base styles)
- **Tablet**: 768px (`md:`), 1024px (`lg:`)
- **Desktop**: 1280px (`xl:`), 1440px (`2xl:`), 1920px (`3xl:`)

## Components

### Button

**Location:** `components/ui/button.tsx`

**Variants:**
- `default` / `primary`: Primary action button
- `secondary`: Secondary action button
- `destructive`: Destructive action (delete, remove)
- `outline`: Outlined button
- `ghost`: Minimal button with hover effect
- `link`: Link-style button

**Sizes:**
- `sm`: Small button
- `md`: Medium button (default)
- `lg`: Large button
- `icon`: Square icon button

**Props:**
```typescript
interface ButtonProps {
  variant?: 'default' | 'primary' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link'
  size?: 'sm' | 'md' | 'lg' | 'icon'
  isLoading?: boolean
  asChild?: boolean
  // ... standard button HTML attributes
}
```

**Usage:**
```tsx
import { Button } from '@/components/ui/button'

<Button variant="primary" size="lg" isLoading={isSubmitting}>
  Submit
</Button>
```

**Accessibility:**
- Keyboard navigation supported (Tab, Enter, Space)
- Focus indicators visible
- Loading state uses `aria-busy`
- Proper ARIA attributes

### Input

**Location:** `components/ui/input.tsx`

**Props:**
```typescript
interface InputProps {
  error?: boolean
  errorMessage?: string
  // ... standard input HTML attributes
}
```

**Usage:**
```tsx
import { Input } from '@/components/ui/input'

<Input
  type="text"
  placeholder="Enter text"
  error={hasError}
  errorMessage="This field is required"
/>
```

**Accessibility:**
- Error states use `aria-invalid` and `aria-describedby`
- Error messages are announced to screen readers
- Keyboard navigation supported

### Textarea

**Location:** `components/ui/textarea.tsx`

Similar to Input but for multi-line text. Same error handling and accessibility features.

### Label

**Location:** `components/ui/label.tsx`

**Usage:**
```tsx
import { Label } from '@/components/ui/label'

<Label htmlFor="email">Email Address</Label>
<Input id="email" type="email" />
```

### Card

**Location:** `components/ui/card.tsx`

**Sub-components:**
- `CardHeader`: Card header section
- `CardTitle`: Card title
- `CardDescription`: Card description text
- `CardContent`: Main card content
- `CardFooter`: Card footer section

**Usage:**
```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'

<Card>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Card description</CardDescription>
  </CardHeader>
  <CardContent>
    Content goes here
  </CardContent>
  <CardFooter>
    Footer actions
  </CardFooter>
</Card>
```

### Dialog

**Location:** `components/ui/dialog.tsx`

**Sub-components:**
- `DialogTrigger`: Button/trigger that opens the dialog
- `DialogContent`: Dialog content container
- `DialogHeader`: Dialog header section
- `DialogTitle`: Dialog title
- `DialogDescription`: Dialog description
- `DialogFooter`: Dialog footer section
- `DialogClose`: Close button

**Usage:**
```tsx
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'

<Dialog>
  <DialogTrigger>Open Dialog</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Dialog Title</DialogTitle>
      <DialogDescription>Dialog description</DialogDescription>
    </DialogHeader>
    Content here
  </DialogContent>
</Dialog>
```

**Accessibility:**
- Focus trap implemented
- Escape key closes dialog
- ARIA attributes for screen readers
- Keyboard navigation (Tab, Shift+Tab)

### Alert

**Location:** `components/ui/alert.tsx`

**Variants:**
- `default`: Default alert
- `success`: Success message
- `error`: Error message
- `warning`: Warning message
- `info`: Informational message

**Usage:**
```tsx
import { Alert, AlertTitle, AlertDescription, AlertIcon } from '@/components/ui/alert'

<Alert variant="success">
  <AlertIcon variant="success" />
  <AlertTitle>Success</AlertTitle>
  <AlertDescription>Operation completed successfully.</AlertDescription>
</Alert>
```

**Accessibility:**
- Uses `role="alert"` for screen reader announcements
- Color contrast meets WCAG 2.1 Level AA

### Loading Spinner

**Location:** `components/ui/loading-spinner.tsx`

**Sizes:**
- `sm`: Small spinner
- `md`: Medium spinner (default)
- `lg`: Large spinner

**Usage:**
```tsx
import { LoadingSpinner } from '@/components/ui/loading-spinner'

<LoadingSpinner size="md" label="Loading data..." />
```

**Accessibility:**
- Uses `aria-busy` and `aria-label`
- Screen reader announcements

### Toast

**Location:** `components/ui/toast.tsx`

**Variants:** Same as Alert (default, success, error, warning, info)

**Usage:**
```tsx
import { Toast } from '@/components/ui/toast'

<Toast
  variant="success"
  title="Success"
  description="Operation completed"
  onClose={() => {}}
/>
```

### Badge

**Location:** `components/ui/badge.tsx`

**Variants:** default, secondary, destructive, outline, success, warning, info

**Usage:**
```tsx
import { Badge } from '@/components/ui/badge'

<Badge variant="success">Active</Badge>
```

### Separator

**Location:** `components/ui/separator.tsx`

**Usage:**
```tsx
import { Separator } from '@/components/ui/separator'

<Separator orientation="horizontal" />
<Separator orientation="vertical" />
```

### Skeleton

**Location:** `components/ui/skeleton.tsx`

**Usage:**
```tsx
import { Skeleton } from '@/components/ui/skeleton'

<Skeleton className="h-4 w-full" />
```

### Tooltip

**Location:** `components/ui/tooltip.tsx`

**Usage:**
```tsx
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

<TooltipProvider>
  <Tooltip>
    <TooltipTrigger>Hover me</TooltipTrigger>
    <TooltipContent>
      <p>Tooltip content</p>
    </TooltipContent>
  </Tooltip>
</TooltipProvider>
```

### Skip to Content

**Location:** `components/ui/skip-to-content.tsx`

**Usage:**
```tsx
import { SkipToContent } from '@/components/ui/skip-to-content'

<SkipToContent href="#main-content" />
```

Add to root layout for accessibility compliance.

## Accessibility Guidelines

### Keyboard Navigation

All interactive components support:
- **Tab**: Move to next element
- **Shift+Tab**: Move to previous element
- **Enter/Space**: Activate button/trigger
- **Escape**: Close dialogs/modals

### Focus Indicators

All interactive elements have visible focus indicators:
```css
focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
```

### ARIA Attributes

Components use appropriate ARIA attributes:
- `aria-label`: For elements without visible labels
- `aria-describedby`: For error messages and descriptions
- `aria-invalid`: For form validation errors
- `aria-busy`: For loading states
- `aria-live`: For dynamic content updates
- `role`: For semantic roles (alert, dialog, etc.)

### Color Contrast

All text/background combinations meet WCAG 2.1 Level AA:
- Normal text: 4.5:1 contrast ratio
- Large text: 3:1 contrast ratio

## Responsive Design

All components are responsive by default. Use Tailwind's responsive prefixes:

```tsx
<div className="w-full md:w-1/2 lg:w-1/3">
  {/* Content */}
</div>
```

## Best Practices

1. **Always use semantic HTML**: Use proper HTML elements (button, input, etc.)
2. **Provide labels**: Always label form inputs
3. **Handle errors gracefully**: Use error states and messages
4. **Test keyboard navigation**: Ensure all interactions work with keyboard
5. **Test screen readers**: Verify components work with assistive technologies
6. **Use consistent spacing**: Follow the spacing scale
7. **Maintain color contrast**: Ensure text is readable

## Component Patterns

### Form Pattern

```tsx
<div className="space-y-4">
  <div>
    <Label htmlFor="email">Email</Label>
    <Input
      id="email"
      type="email"
      error={errors.email}
      errorMessage={errors.email?.message}
    />
  </div>
  <Button type="submit" isLoading={isSubmitting}>
    Submit
  </Button>
</div>
```

### Card with Actions Pattern

```tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>
    Content
  </CardContent>
  <CardFooter className="flex justify-end gap-2">
    <Button variant="outline">Cancel</Button>
    <Button>Confirm</Button>
  </CardFooter>
</Card>
```

### Loading State Pattern

```tsx
{isLoading ? (
  <LoadingSpinner size="md" label="Loading..." />
) : (
  <Content />
)}
```

### Error State Pattern

```tsx
{error && (
  <Alert variant="error">
    <AlertIcon variant="error" />
    <AlertTitle>Error</AlertTitle>
    <AlertDescription>{error.message}</AlertDescription>
  </Alert>
)}
```

## Future Enhancements

- Dark mode support (CSS variables already configured)
- Additional component variants
- Animation improvements
- Component composition patterns
