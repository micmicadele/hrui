# Quasar UI Refactor Guide for Codex

## Goal
Refactor the existing Quasar UI codebase into a cleaner, more maintainable structure with reusable components, composables, and centralized API access. The current codebase has repeated UI patterns, duplicate API calls across multiple Pinia stores, inconsistent print handling, and components that are too large.

Use this guide as the working instruction set for the refactor.

## Progress Tracker
Updated: 2026-03-23

Checked items below are work that has already been completed in the codebase.
Unchecked items are still active and not yet complete repo-wide.

### Completed so far
- [x] Shared API client foundation added under `src/services/api/`
- [x] Shared print helpers added and reused: `src/services/print/printService.js` and `src/composables/usePrintBlob.js`
- [x] Shared utility lookup services added and reused: `src/services/utility/referenceDataService.js` and `src/services/utility/employeeLookupService.js`
- [x] Shared repeated-logic composables added: `useDateRangeDialog.js` and `useAsyncAction.js`
- [x] Shared reusable toolbar/filter components extracted and reused in multiple pages
- [x] Initial oversized page decomposition completed for selected pages including Time Logs, InfoSheet, and Managers Attendance
- [x] Assessment-family print API wrappers consolidated with `src/services/tasks/assessmentPrintService.js`
- [x] APE notice printing standardized across add, edit, form, and listing pages
- [x] OT Authorization, WAR, WAIR, and Payslip report print flows standardized
- [x] Scheduled Leave, Training Bond, and Disciplinary Action print flows standardized
- [x] MRF, Applicant Monitoring, Organizational Chart, Skeletal Schedule, and Staff Scheduling print flows standardized
- [x] Position, LVOBOT monitoring, utility attendance, and CFD print flows standardized
- [x] Scheduled Leave page sections and DA extraction dialog sections split into child components
- [x] Attendance Evaluator profile and DTR table sections split into child components
- [x] Attendance Evaluator dialog cluster split into child components
- [x] Exit Interview form split into employee summary and questionnaire sections
- [x] Time Schedule weekday fields extracted into a reusable form component
- [x] Staff Scheduling form split into filter and editable schedule table components
- [x] Disciplinary Action form split into violation section and history table components
- [x] Runtime Vue script usage standardized to JavaScript instead of TypeScript

### Still in progress
- [ ] Extract all high-priority reusable components listed in this guide
- [x] Standardize every remaining legacy print flow in the project
- [ ] Split all remaining oversized pages into page shell + child sections/composables
- [ ] Deduplicate all repeated store requests across the full repo
- [ ] Finish repo-wide naming and folder normalization

---

## Primary Refactor Objectives

### 1. Extract reusable UI patterns into shared components
Identify repeated Quasar-based patterns and turn them into reusable components instead of duplicating templates and logic.

Focus on repeated patterns such as:
- form sections with repeated `q-input`, `q-select`, `q-date`, `q-time`, `q-checkbox`, and validation behavior
- search and filter toolbars
- page headers with actions
- common table wrappers using `q-table`
- modal/dialog layouts using `q-dialog`
- responsive form layouts and field groups
- printable action bars
- approval/action button groups
- date range selectors
- employee selectors
- branch selectors
- signatory selectors
- status chips / badges
- loading / empty / error states

Expected outcome:
- shared components under a structure like `src/components/common`, `src/components/forms`, `src/components/print`, `src/components/tables`
- props and events should be predictable and minimal
- avoid tightly coupling reusable components to one module only

### 2. Break large pages into smaller chunks
Refactor oversized Vue files into smaller pieces.

For each large page:
- separate page shell from business logic
- extract repeated sections into child components
- move API logic out of components
- move repeated transformations into composables or utility functions
- keep the page component focused on orchestration only

Target structure:
- page component: routing, layout, top-level orchestration
- feature components: focused UI chunks
- composables: stateful reusable logic
- services: API requests
- utils: pure helper functions

### 3. Centralize API calls and remove duplicates in Pinia stores
The current stores are calling the same endpoints from multiple places, which makes the code hard to maintain.

Refactor toward a shared API service layer.

Expected rules:
- do not call the same endpoint separately from multiple stores unless there is a strong reason
- move raw HTTP requests into dedicated service files
- stores should call services, not inline endpoint strings everywhere
- endpoint names and payload shapes should be standardized
- response normalization should happen in one place when possible
- duplicate API logic should be merged into common actions or shared services

Recommended structure:
- `src/services/api/` for low-level API wrappers
- `src/services/modules/` or `src/services/<domain>/` for domain-specific requests
- `src/stores/` should consume services instead of duplicating request logic

Example domains:
- employees
- attendance
- timekeeping
- leave
- approvals
- finance
- reports
- print

### 4. Standardize print behavior
Printing is currently inconsistent.
Some print flows use blob responses correctly, while others trigger a second GET or another request before opening the output. This causes duplicate API calls and messy print logic.

Refactor all print actions to follow one standard approach.

Preferred standard:
- printing endpoints should return the printable file directly when possible
- frontend should request the file once
- use `responseType: 'blob'` consistently for PDF or file-based printouts
- open the resulting blob URL in a new tab or download as needed
- avoid re-calling a GET endpoint after a POST just to fetch the same output
- avoid making two API calls for one print action unless the backend contract truly requires it

Create a reusable print helper/composable such as:
- `usePrintBlob`
- `openBlobInNewTab`
- `downloadBlobFile`
- `requestPrintDocument`

The helper should standardize:
- request method
- headers
- blob handling
- error handling
- tab opening behavior
- file naming when downloading

### 5. Improve store boundaries and avoid cross-store request duplication
Some data likely belongs to a single domain store but is being fetched repeatedly in other stores.

Refactor with clear ownership:
- each store should own a domain
- shared reference data should live in one place only
- stores should not silently duplicate each other’s API requests
- use cached state where appropriate
- use composables for shared UI logic, not duplicate store logic

Examples of data that should be fetched once and reused:
- employee lists
- branch lists
- signatories
- approval metadata
- reference dropdown data
- static configuration data

### 6. Create composables for repeated logic
Whenever the same logic appears in multiple components, move it into composables.

Candidates include:
- date range syncing
- form reset/setup
- filter handling
- responsive form layout helpers
- pagination/sorting/search state
- print actions
- dialog open/close logic
- submission state management
- API loading/error wrappers
- table export handling

Suggested examples:
- `useDateRange`
- `useAsyncState`
- `usePrintBlob`
- `useFilters`
- `usePaginatedTable`
- `useFormSubmission`


### 8. Fix forms and make them responsive across all devices
Forms should be refactored for consistency, readability, and responsive behavior on desktop, tablet, and mobile.

Refactor goals for forms:
- standardize form layouts across modules
- reduce repeated field markup into reusable field groups/components
- make forms responsive on small, medium, and large screens
- avoid layouts that break, overflow, or become hard to use on mobile
- ensure labels, validation messages, buttons, and action areas remain usable across screen sizes
- keep keyboard and touch interactions practical on mobile devices

Focus on:
- responsive use of Quasar grid classes such as `col-12`, `col-sm-*`, `col-md-*`, `col-lg-*`
- avoiding hardcoded widths where responsive sizing is better
- stacking related fields properly on smaller screens
- making button groups wrap or stack on mobile when needed
- ensuring dialogs and popups remain usable on smaller viewports
- reducing overcrowded form rows
- making common filters and report forms responsive, not just transactional forms

Recommended reusable form components:
- `BaseFormSection`
- `BaseFormRow`
- `BaseTextField`
- `BaseSelectField`
- `BaseDateField`
- `BaseDateTimeField`
- `BaseTextareaField`
- `BaseActionButtons`
- `ResponsiveFilterPanel`

Form refactor rules:
- long forms should be split into logical sections
- repeated field combinations should become reusable components
- validation handling should be standardized
- spacing should be consistent
- action buttons should remain easy to access on mobile
- forms should degrade gracefully on narrow screens
- use responsive dialog/fullscreen behavior when appropriate for mobile

Expected outcome:
- forms look consistent across modules
- forms are easier to maintain
- form layouts adapt cleanly across devices
- fewer module-specific one-off form implementations


### 7. Normalize naming and file organization
Standardize naming conventions across the codebase.

Use consistent naming for:
- components
- stores
- services
- composables
- utility functions
- request functions
- print helpers

Recommended conventions:
- components: `PascalCase.vue`
- composables: `useSomething.ts` or `useSomething.js`
- stores: `useSomethingStore.ts`
- services: `somethingService.ts`
- helpers/utils: `something.ts`

Avoid:
- vague names like `handleData`, `getInfo`, `processItem`, `tempData`
- mixing UI logic, API logic, and transformation logic in the same file

---

## Refactor Rules

### Component rules
- keep components focused and single-purpose
- reusable form components should support responsive layouts by default
- do not let page files become monoliths
- prefer props/events over deep coupling
- avoid passing large raw objects when a smaller prop contract is enough
- reusable components should be domain-light where possible

### Store rules
- stores should manage state, not become dumping grounds for every API call
- avoid duplicate endpoint calls across stores
- move repeated requests into services or shared actions
- use cached reference data when possible
- avoid embedding print logic directly in many stores

### Service rules
- centralize endpoint paths
- use one place for request wrappers
- group services by domain
- normalize responses if backend payloads vary
- expose predictable methods such as `fetchList`, `fetchById`, `create`, `update`, `remove`, `print`

### Print rules
- one user action should ideally make one API request
- use blob responses for print documents unless there is a hard backend reason not to
- avoid calling POST to prepare then GET to fetch if the backend can return the file directly
- if the backend must prepare first, encapsulate that pattern in one helper so it is not duplicated across modules

### Utility rules
- pure transformations should move to utils
- responsive layout helpers and form option mappers should be centralized when reused
- date formatting and parsing should be standardized
- repeated mapping of API data to UI options should be centralized

---

## Suggested Target Structure

```text
src/
  components/
    common/
    forms/
    tables/
    dialogs/
    print/
  composables/
    useAsyncState.ts
    useDateRange.ts
    useFilters.ts
    usePrintBlob.ts
    useFormSubmission.ts
  services/
    api/
      client.ts
    attendance/
      attendanceService.ts
    employees/
      employeeService.ts
    finance/
      financeService.ts
    print/
      printService.ts
    reports/
      reportService.ts
  stores/
    employeeStore.ts
    attendanceStore.ts
    financeStore.ts
    reportStore.ts
  utils/
    date.ts
    format.ts
    options.ts
    print.ts
    request.ts
```

---

## Specific Cleanup Tasks for Codex

### A. Reusable component extraction
Search for repeated blocks using the same Quasar structure and extract them.

High-priority component candidates:
- common date picker with range logic
- common responsive form section and row wrappers
- common employee multi-select
- common branch selector
- common signatory selector
- common report filter panel
- common print action footer/header
- common approval action buttons
- common loading wrapper
- common empty state card

### B. API deduplication audit
Perform an audit of all stores and services and identify:
- repeated endpoint usage across stores
- same payload shapes being rebuilt repeatedly
- same transformation logic repeated after requests
- duplicate print request flows

Refactor goal:
- every endpoint should ideally have one primary service wrapper
- stores should import and reuse that wrapper

### C. Print flow unification
Find all print-related code and classify each pattern:
- blob-based direct print
- double-call print flow
- GET after POST flow
- inline window opening logic

Refactor all print flows into one consistent approach.

### D. Page decomposition
Identify pages over roughly 200 to 300 lines with mixed responsibilities and split them into:
- page shell
- child UI sections
- composables
- services

### E. Request/error/loading consistency
Unify handling of:
- loading flags
- empty responses
- API errors
- success notifications
- retry logic where needed

---

## Expected Refactor Outcomes

After refactor, the codebase should have:
- fewer duplicated templates
- consistent and responsive forms across desktop, tablet, and mobile
- fewer duplicated API calls
- clearer separation of UI, state, and data fetching
- reusable print helpers
- reusable selectors and form controls
- smaller and easier-to-read page files
- more consistent store structure
- easier maintenance and onboarding

---

## Constraints
- preserve existing behavior unless a bug is clearly being fixed
- do not break current API contracts unless necessary
- prefer incremental refactor over risky full rewrites
- keep Quasar best practices intact
- keep Pinia stores simple and domain-oriented
- improve readability first, then optimize where useful

---

## Priority Order
1. remove duplicate API calls across stores
2. standardize print flows to eliminate double requests
3. extract repeated reusable UI components
4. fix and standardize responsive forms across devices
5. split oversized pages into smaller components/composables
6. centralize shared formatting and helper logic
7. clean naming and folder organization

---

## Deliverables Expected from Codex
- list of repeated components extracted
- list of responsive form improvements completed
- list of duplicate API calls removed
- list of services created or consolidated
- list of print flows standardized
- summary of store cleanup done
- summary of pages split into smaller components
- notes on any backend constraints that prevented full unification

---

## Final Instruction to Codex
Refactor the Quasar frontend with emphasis on reusability, consistency, maintainability, and responsive form behavior across devices. Prioritize merging duplicate API request logic, unifying print behavior into a single blob-based pattern where possible, extracting repeated UI patterns into reusable components, and reducing large page files into smaller components plus composables. Keep behavior intact while making the codebase easier to extend and reason about.
