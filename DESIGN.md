---
name: UniFlow
description: A familiar, clear mobile learning space for VyatSU students and teachers.
colors:
  primary: "#2d4d9d"
  primary-deep: "#233d80"
  ink: "#1d2b42"
  muted: "#647187"
  neutral-bg: "#f4f6f8"
  paper: "#ffffff"
  campus-gold: "#d7b83e"
  success: "#277554"
  danger: "#a63c3c"
typography:
  display:
    fontFamily: "DM Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "31px"
    fontWeight: 750
    lineHeight: 1.15
    letterSpacing: "-0.027em"
  title:
    fontFamily: "DM Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.012em"
  body:
    fontFamily: "DM Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "DM Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "10px"
    fontWeight: 650
    lineHeight: 1.35
rounded:
  sm: "8px"
  md: "10px"
  lg: "12px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "42px"
  surface:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "18px"
---

# Design System: UniFlow

## Overview

**Creative North Star: "Учебный день без лишних шагов"**

UniFlow uses the familiar language of a mobile learning app, with hierarchy that makes the next class and due work easy to find. Course work stays close to the course that gives it context. Student and teacher surfaces share components while their navigation and first actions reflect their responsibilities.

The interface is designed for quick checks in a mobile WebView and longer course work on a wider screen. Blue identifies active navigation and actions. Gold is reserved for VyatSU context and selected deadline emphasis. Status labels always carry words as well as color.

**Key Characteristics:**
- Familiar course, schedule, assignment, and review patterns.
- Clear role-based navigation with shared visual structure.
- Compact mobile rows with thumb-reachable primary navigation.
- Russian copy, direct action labels, and explicit work statuses.

## Colors

The palette pairs neutral reading surfaces with university blue for interaction and a restrained gold accent for campus and deadline emphasis.

### Primary
- **UniFlow Blue** (#2d4d9d): Primary actions, active tabs, and links.
- **Deep VyatSU Blue** (#233d80): Brand mark, selected navigation, and strong text on blue-tinted controls.

### Neutral
- **Ink** (#1d2b42): Headings and primary text.
- **Muted Ink** (#647187): Supporting copy, metadata, and secondary labels.
- **Screen Ground** (#f4f6f8): Main page background.
- **Paper** (#ffffff): Surfaces, navigation, and form fields.

### Secondary
- **Campus Gold** (#d7b83e): Small brand details and deadline emphasis; never the only status cue.
- **Success Green** (#277554): Confirmed attendance and checked work.
- **Error Red** (#a63c3c): Validation and network errors.

**The Action Blue Rule.** Saturated blue marks an available action or active location. Keep passive reading surfaces neutral.

## Typography

**Display / Body / Label Fonts:** DM Sans with native sans-serif fallbacks. Its open forms stay legible in compact mobile labels and dense course lists.

### Hierarchy
- **Display** (750, 25–31px, 1.15 line-height, -0.027em): Screen titles.
- **Title** (700, 14–20px, 1.3 line-height): Section and course headings.
- **Body** (400–600, 12–13px, 1.5 line-height): Instructions, lesson metadata, and announcements.
- **Label** (600–750, 9–11px, 1.35 line-height): Time, status, and compact metadata.

Use tabular numerals for time and dates. Keep status text visible beside its color treatment.

## Layout

The desktop shell uses a fixed 248px navigation rail and a centered content region up to 1220px. At 1100px, the rail contracts to 220px. At 820px, navigation moves to a persistent five-item bottom bar, and page content uses the device width with safe-area padding. The first mobile viewport places the next class above the nearest deadline. Use 8–14px spacing within related rows and 18–26px between sections.

Course pages use a standard tab strip and status filters above their content. Lists remain single-column on phones. Wider screens may place independent overview sections side by side.

## Elevation & Depth

Use tonal layers and full borders for separation. Learning surfaces are flat, with a white fill and a 1px neutral border. The authentication card and temporary toast may use soft ambient shadows; do not add shadows to every row or panel.

## Shapes

Use 8px controls, 10px compact surfaces, and 12px major panels. Status chips are compact pills. Keep list separators horizontal and subtle. Focus uses a visible 3px blue outline with offset.

## Components

**Primary Buttons** are compact, high-contrast actions with a 42px minimum height and 8px radius. A disabled primary action loses emphasis and cannot be submitted.

**Secondary Buttons** use a pale blue fill and deep blue text for lower-priority navigation or state changes. They retain the same minimum height and focus outline.

**Surfaces** group one related task in white with a neutral border and 12px radius. Avoid nesting surfaces to represent simple hierarchy.

**Status Chips** use a dot, tinted background, and explicit Russian label. Upcoming work is gold-tinted, submitted work blue-tinted, work under review amber-tinted, and checked work green-tinted.

**Navigation** uses labeled icons in both rail and bottom-bar forms. Mobile labels remain visible; the active item uses blue and a short top marker.

**Inputs and Selects** have clear labels, white backgrounds, a neutral border, and a minimum 42px target height. Validation errors sit next to the relevant field and explain the accepted format.

## Do's and Don'ts

### Do:
- **Do** use blue for the active destination and immediately available actions.
- **Do** state task status in Russian text even when a chip also uses color.
- **Do** keep mobile controls large enough for direct touch and show keyboard focus.
- **Do** use one consistent Lucide icon stroke and weight.

### Don't:
- **Don't** use gold, green, or red as the only way to distinguish a status.
- **Don't** use decorative gradients, glass, or icon tiles to fill empty space.
- **Don't** hide a role's unavailable action without explaining its permission boundary.
- **Don't** place unsupported features in the primary navigation.
