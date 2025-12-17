# ChoreGenius Test Plan

## Overview
Comprehensive test cases for the ChoreGenius household chore management application. This plan covers all features identified in REVIEW.md with focus on functional testing, edge cases, and potential vulnerabilities.

---

## 1. Onboarding Flow Tests

### 1.1 Happy Path
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| ON-001 | Complete onboarding successfully | 1. Open app fresh 2. Click "Get Started" 3. Enter name "Alex" 4. Click Next 5. Enter household "My House" 6. Click Next 7. Select Kitchen pack 8. Click "Let's Go!" | User lands on Today view with assigned chores |
| ON-002 | Select multiple starter packs | Select all 6 starter packs during onboarding | All chores from selected packs are created and assigned |
| ON-003 | Step navigation back/forward | Navigate back and forth between all steps | Data persists between steps, can go back and change values |

### 1.2 Validation & Edge Cases
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| ON-004 | Empty name validation | Leave name empty, click Next | Next button is disabled, cannot proceed |
| ON-005 | Whitespace-only name | Enter "   " as name, click Next | Next button should be disabled (trim check) |
| ON-006 | Empty household name | Leave household name empty | Next button is disabled |
| ON-007 | No starter pack selected | Reach step 3, try to click "Let's Go!" | Button is disabled until at least one pack selected |
| ON-008 | Very long name input | Enter 500+ character name | Should accept or gracefully truncate (verify UI doesn't break) |
| ON-009 | Special characters in name | Enter "O'Connor-Smith & Co <script>" as name | Should sanitize and display safely, no XSS |
| ON-010 | Unicode/emoji in name | Enter "Alex " as name | Should handle properly or reject gracefully |
| ON-011 | Toggle starter pack repeatedly | Click same pack 10 times rapidly | Pack toggles cleanly without duplication bugs |

---

## 2. Today View Tests

### 2.1 Happy Path
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| TD-001 | View assigned chores | Complete onboarding, view Today tab | My assigned chores displayed with title, room, effort dots |
| TD-002 | Complete a chore | Tap checkmark on a chore | Chore animates, moves to Completed section, points added |
| TD-003 | Expand chore details | Tap on chore card body | Card expands showing instructions, checklist, action buttons |
| TD-004 | Empty state display | Complete all chores | "All done for today!" message with bucket illustration |
| TD-005 | Date display | View Today header | Current date displayed correctly |

### 2.2 Edge Cases & Bugs to Hunt
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| TD-006 | Rapid double-tap complete | Quickly double-tap complete button | Chore completes only once, no duplicate points |
| TD-007 | Complete during animation | Tap complete on chore A, immediately tap on chore B | Both complete properly, no race conditions |
| TD-008 | Expand while completing | Tap expand and complete simultaneously | No UI glitches, one action takes precedence |
| TD-009 | No assigned chores | All chores assigned to other members | Empty state shows (not an error) |
| TD-010 | Very long chore title | Chore with 200+ char title | Text truncates or wraps gracefully, no overflow |
| TD-011 | Effort dots boundary | Chore with effort=0 | Should show 0 dots or fallback to 1 |
| TD-012 | Effort dots max | Chore with effort=10 (above max) | Should cap at 5 dots |
| TD-013 | Date at midnight boundary | Check app at 11:59 PM then 12:01 AM | Date updates, daily chores reset properly |

---

## 3. Chores View (CRUD) Tests

### 3.1 Add Chore
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| CH-001 | Add basic chore | Click "+ Add Chore", fill title "Vacuum", select room, save | Chore appears in catalog under correct room |
| CH-002 | Add with all fields | Fill title, room, frequency, effort slider, instructions | All data saved and visible in catalog |
| CH-003 | Add chore auto-assignment | Add new chore | Chore is auto-assigned to appropriate member |

### 3.2 Edit Chore
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| CH-004 | Edit existing chore | Click edit icon, change title, save | Changes persist, notification shown |
| CH-005 | Edit preserves assignment | Edit a chore that's already assigned | assignedTo value preserved after edit |

### 3.3 Delete Chore
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| CH-006 | Delete chore | Click delete icon on chore | Chore removed from list, notification shown |
| CH-007 | Delete assigned chore | Delete a chore currently assigned to someone | Chore removed cleanly, no orphan references |

### 3.4 Filtering
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| CH-008 | Filter by room | Click "Kitchen" filter pill | Only kitchen chores shown |
| CH-009 | Filter then add | Filter to Kitchen, add new Bathroom chore | New chore saved but not visible until filter cleared |
| CH-010 | All filter | Click "All" pill after filtering | All chores visible again |

### 3.5 Edge Cases
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| CH-011 | Empty title submission | Open add modal, leave title empty, try to submit | Submit button disabled, form doesn't submit |
| CH-012 | Whitespace-only title | Enter "   " as title | Should validate as empty, prevent submission |
| CH-013 | XSS in title | Enter "<img src=x onerror=alert(1)>" as title | Should sanitize, no script execution |
| CH-014 | SQL injection attempt | Enter "'; DROP TABLE chores;--" as title | Should store as literal text (localStorage is safe, but verify display) |
| CH-015 | Max effort slider | Drag slider to max (5) | Displays correctly, saves as 5 |
| CH-016 | Edit modal close without save | Open edit, make changes, click Cancel | Changes discarded, original values intact |
| CH-017 | Double submit add form | Rapidly click "Add Chore" button twice | Only one chore created |
| CH-018 | Empty chores list | Delete all chores | Empty state illustration shown, no errors |
| CH-019 | Instructions with newlines | Add instructions with line breaks | Preserves formatting in display |

---

## 4. Swap Modal Tests

### 4.1 Happy Path
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| SW-001 | Open swap modal | Expand chore, click "Swap" | Modal opens showing chore being swapped |
| SW-002 | Select member to swap | Click on another member | Member highlighted, fairness impact shown |
| SW-003 | Complete swap | Select member, optionally add note, click "Request Swap" | Swap pending, notification shown |
| SW-004 | Fairness impact calculation | Swap to member with lower points | Shows "Improves balance" |

### 4.2 Edge Cases
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| SW-005 | No other members | Single-member household, try to swap | No members to select (should handle gracefully) |
| SW-006 | Swap without selection | Open modal, click Request Swap immediately | Button disabled until member selected |
| SW-007 | Close modal via overlay | Click outside modal | Modal closes, no swap made |
| SW-008 | Very long swap reason | Enter 1000+ character note | Should accept or truncate gracefully |

---

## 5. Cannot Do Modal Tests

### 5.1 Resolution Options
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| CD-001 | Swap resolution | Select "Swap with someone", select member, confirm | Chore reassigned to selected member |
| CD-002 | Auto-assign swap | Select "Swap with someone", click Auto-assign, confirm | Chore assigned to first other member |
| CD-003 | Reschedule resolution | Select "Reschedule", confirm | Chore marked as rescheduled |
| CD-004 | Split resolution | Select "Split into smaller tasks", confirm | Original chore removed, 2 "Part 1" and "Part 2" chores created |

### 5.2 Edge Cases
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| CD-005 | Confirm without selection | Open modal, click Confirm | Button disabled until resolution selected |
| CD-006 | Split effort calculation | Split chore with effort=5 | Part 1 gets effort=3, Part 2 gets effort=2 |
| CD-007 | Split chore with effort=1 | Split chore with minimal effort | Part 1=1, Part 2=0 (verify 0 is handled) |
| CD-008 | Cancel cannot do | Open modal, click Cancel | Modal closes, chore unchanged |

---

## 6. Household View Tests

### 6.1 Members Management
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| HH-001 | View members list | Navigate to Household tab | All members displayed with avatars, fairness rings |
| HH-002 | Edit member | Click edit on member, change capacity to "High", save | Capacity updated, affects future assignments |
| HH-003 | Change member role | Edit member, change role to Admin | Role badge updates |

### 6.2 Invite Flow
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| HH-004 | Generate invite link | Click "+ Invite" button | Modal shows generated link with random code |
| HH-005 | Copy invite link | Click Copy button | Link copied to clipboard |
| HH-006 | Multiple invite generation | Click Invite, close, click Invite again | New code generated each time |

### 6.3 Settings
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| HH-007 | Change cadence | Change Assignment Cadence to "Daily" | Setting persists in localStorage |
| HH-008 | Set quiet hours | Set quiet start to "11:00 PM", end to "7:00 AM" | Both values saved |
| HH-009 | Enable auto-swap | Toggle auto-approve swaps ON | Toggle state persists |

### 6.4 Edge Cases
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| HH-010 | Empty member name | Edit member, clear name, save | Should validate, prevent empty name |
| HH-011 | Fairness ring with 0 points | All members have 0 points | Rings show fair distribution (no division by zero) |
| HH-012 | Single member fairness | Only one member in household | Shows 100% fairness (not NaN) |

---

## 7. Insights View Tests

### 7.1 Stats Display
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| IN-001 | View completion rate | Navigate to Insights | Completion rate percentage displayed |
| IN-002 | View weekly chart | Check Weekly Activity section | Bar chart shows 7 days with completion counts |
| IN-003 | Time range toggle | Click "Month" toggle | Stats recalculate for 30-day range |

### 7.2 Fairness Dashboard
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| IN-004 | Fair share indicator | User doing exactly average | Shows "Fair share" label |
| IN-005 | Doing more indicator | User >5% above average | Shows "Doing more" with meter past fair line |
| IN-006 | Doing less indicator | User >5% below average | Shows "Doing less" |

### 7.3 Suggestions
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| IN-007 | Overdue suggestion | Have 4+ overdue chores | Suggestion about overdue chores appears |
| IN-008 | Fairness suggestion | High variance in member points | Suggestion about uneven distribution appears |
| IN-009 | No suggestions | Everything balanced | "Keep up the great work" message |

### 7.4 Edge Cases
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| IN-010 | Empty completion history | No chores completed ever | Stats show 0s, chart empty but renders |
| IN-011 | Division by zero - topChores | No completions | Top chores list empty, no crash |
| IN-012 | Chart with all zeros | No completions this week | Bars render at 0 height, no division by 0 |

---

## 8. Profile View Tests

### 8.1 User Info & Stats
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| PR-001 | Display user profile | Navigate to Profile | Shows avatar, name, role, household name |
| PR-002 | View points and stats | Check stats section | Total points, this week, streak displayed |

### 8.2 Preferences
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| PR-003 | Set liked rooms | Open preferences, select Kitchen as liked | Preference saved, affects future assignments |
| PR-004 | Set disliked rooms | Select Bathroom as disliked | Preference saved |
| PR-005 | Set excluded rooms | Select Trash as excluded | Excluded rooms never assigned |
| PR-006 | Preference mutual exclusion | Mark Kitchen as liked, then mark it as excluded | Kitchen moves from liked to excluded |

### 8.3 Notification Settings
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| PR-007 | Toggle due soon reminders | Toggle off | Setting persists |
| PR-008 | Toggle weekly recap | Toggle on/off | Setting persists |

### 8.4 Accessibility Settings
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| PR-009 | Enable high contrast | Toggle high contrast ON | UI changes to high contrast mode |
| PR-010 | Enable reduce motion | Toggle reduce motion ON | Animations disabled |

### 8.5 Edge Cases
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| PR-011 | All preferences in one list | Mark room as liked, disliked, and excluded | Only one preference remains (last one wins) |
| PR-012 | Export data button | Click "Export My Data" | UI exists (feature may be placeholder) |
| PR-013 | Leave household button | Click "Leave Household" | UI exists (feature may be placeholder) |

---

## 9. Smart Assignment Engine Tests

### 9.1 Fairness Algorithm
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| AS-001 | Assigns to lowest debt | Member A has 10 points, B has 5 points | New chore assigned to B |
| AS-002 | Respects capacity Low | Set member A to Low capacity | A gets fewer assignments |
| AS-003 | Respects capacity High | Set member B to High capacity | B gets more assignments |
| AS-004 | Respects liked preference | A likes Kitchen | Kitchen chores preferentially assigned to A |
| AS-005 | Respects disliked preference | A dislikes Bathroom | Bathroom chores less likely for A |
| AS-006 | Respects exclusion | A excluded from Trash | A NEVER gets trash chores |
| AS-007 | Assignment reason generation | Check newly assigned chore | Shows reason like "Assigned because you had the lowest load" |

---

## 10. Data Persistence Tests

### 10.1 localStorage
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| DP-001 | Data persists on refresh | Complete onboarding, refresh browser | All data restored, user is onboarded |
| DP-002 | Chore completion persists | Complete a chore, refresh | Chore still completed |
| DP-003 | Settings persist | Change settings, refresh | All settings restored |

### 10.2 Edge Cases
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| DP-004 | Corrupted localStorage | Manually corrupt choregenius_data in devtools | App handles gracefully (shows onboarding or error) |
| DP-005 | Clear localStorage | Clear all localStorage | App resets to onboarding state |
| DP-006 | Storage quota exceeded | Fill localStorage to limit | App handles quota error gracefully |

---

## 11. Daily Reset Tests

| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| DR-001 | Daily chores reset at midnight | Have Daily chore completed, wait for midnight check | Chore marked incomplete, unassigned for reassignment |
| DR-002 | Weekly chores don't reset daily | Have Weekly chore completed, pass midnight | Chore stays completed |
| DR-003 | Date check runs periodically | App open across midnight | Date check runs via interval (every 60s) |

---

## 12. Navigation Tests

| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| NV-001 | Tab switching | Click each of 5 tabs | Correct view renders for each |
| NV-002 | Active state | On any tab | Current tab shows active styling |
| NV-003 | Tab persistence | Navigate to Insights, complete a chore in Today | Data consistent across tabs |

---

## 13. UI/UX Tests

### 13.1 Responsive Design
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| UX-001 | Mobile viewport | Test at 375px width | UI fits, no horizontal scroll |
| UX-002 | Max width constraint | Test at 1920px width | Content constrained to 480px max |

### 13.2 Animations
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| UX-003 | Checkmark animation | Complete a chore | Checkmark draws itself |
| UX-004 | Card press effect | Click/hold chore card | Card has squish/shadow effect |
| UX-005 | Reduce motion respected | Enable reduce motion, complete chore | Animations skipped |

### 13.3 Accessibility
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| UX-006 | Aria labels | Inspect interactive elements | All buttons have aria-label |
| UX-007 | High contrast mode | Enable high contrast | Colors meet WCAG AA contrast |
| UX-008 | Keyboard navigation | Tab through app | Can navigate all interactive elements |

---

## 14. Security Tests

| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| SC-001 | XSS via chore title | Add chore with `<script>alert('xss')</script>` | Renders as text, no execution |
| SC-002 | XSS via household name | Set household name to malicious script | Safely escaped in display |
| SC-003 | Prototype pollution | Manipulate localStorage with __proto__ | App doesn't crash, ignores malicious data |
| SC-004 | localStorage tampering | Modify points value to 999999 | App accepts (client-side only) - document as known limitation |

---

## 15. Error Handling Tests

| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| ER-001 | Missing household.members | Corrupt data to have null members | App handles gracefully, no crash |
| ER-002 | Missing currentUser | Remove currentUser from data | App handles with fallback or error message |
| ER-003 | Chore with null assignedTo | View chore without assignment | Displays properly, doesn't crash |

---

## Priority Matrix

### P0 - Critical (Must pass before release)
- ON-001 through ON-003 (Onboarding happy path)
- TD-001, TD-002 (View and complete chores)
- CH-001, CH-004, CH-006 (Basic CRUD)
- DP-001 (Data persistence)

### P1 - High (Important for quality)
- All validation tests (ON-004 through ON-007)
- Swap and Cannot Do flows
- Assignment algorithm tests
- XSS security tests

### P2 - Medium (Edge cases)
- Double-tap and race condition tests
- Boundary value tests (effort=0, effort=10)
- Empty state displays

### P3 - Low (Nice to have)
- Extreme input lengths
- Clipboard API tests
- Animation timing tests

---

## Known Limitations (Per REVIEW.md)

1. **Export/Leave buttons** - UI only, no functionality
2. **Trade flow** - P1 feature, not implemented
3. **Photo verification** - P1 feature, not implemented
4. **Multi-household** - P2 feature, not implemented

---

## Test Environment

- **Browser**: Chrome (latest), Firefox, Safari, Edge
- **Viewport**: Mobile-first (375px - 480px)
- **State**: Fresh install (clear localStorage before test suites)

---

*Test Plan by Quinn (QA) - 2025-12-17*
