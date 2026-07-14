# Sahayog Frontend Conventions

React 19 + Vite + JavaScript (NO TypeScript). Import alias `@` → `src/`. Icons: lucide-react ONLY (never emoji). Router: `react-router` v7 (`Link`, `NavLink`, `useNavigate`, `useParams`).

## Theme (never hardcode hex)
Tailwind utilities from tokens: `bg-bg` (page), `bg-surface` (cards), `bg-surface-2/3` (subtle fills), `border-border`, `border-border-strong`, `text-text`, `text-muted`, `text-faint`, `bg-primary text-primary-fg`, `bg-primary-soft text-primary`, `bg-accent/accent-soft`, `text-success/danger/warning/info` + `bg-*-soft` pairs, `outline-ring`.
Radii: `rounded-btn` (10–12px), `rounded-input`, `rounded-card` (20px), `rounded-dialog`, `rounded-table`. Shadows: `shadow-xs`, `shadow-sm`, `shadow-card`, `shadow-lg`.
Fonts: headings get `font-heading` automatically via h1–h6; numbers/stats use class `stat-figure`. Skeleton fill: class `skeleton-shimmer`.
`cn()` from `@/lib/cn` for class merging.

## Formatters
`@/lib/format`: `formatINR`, `formatINRCompact`, `formatNumber`, `formatCompact`, `formatPercent`, `formatHours`, `initials`, `truncate`, `titleCase`.
`@/lib/date`: `dayjs`, `formatDate`, `formatDateTime`, `formatTime`, `fromNow`, `formatDateRange`, `isPast`, `isUpcoming`.
`@/lib/csv`: `downloadCsv(rows, columns, filename)`. `@/lib/download`: `downloadText/downloadHtml`.

## UI kit (`@/components/ui/*`)
- `Button` — `variant`: primary|accent|secondary|soft|ghost|danger|danger-soft|link; `size`: xs|sm|md|lg|icon-sm|icon; `loading`, `asChild` (for `<Link>`). `IconButton` requires `label`.
- `Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter` — Card props: `elevated`, `interactive` (hover lift).
- `Badge` (`tone`: neutral|primary|accent|success|danger|warning|info|outline, `dot`), `StatusBadge status="pending"` (auto tone from enums).
- `Input` (`icon={Search}`, `invalid`, `trailing`), `Textarea` (`maxLength`, `showCount`), `Label`, `Select` (`options=[{value,label,icon?}]`, `value`, `onValueChange`, `placeholder`, `size`), `Combobox` (same + search), `Checkbox` (`label`, `checked`, `onCheckedChange`), `RadioGroup` (`options=[{value,label,description?}]`, `cards`), `Switch` (`label`, `description`, `checked`, `onCheckedChange`), `TagInput` (`value=[]`, `onChange`, `suggestions=[]`), `DatePicker` (`value 'YYYY-MM-DD'`, `onChange`, `disablePast`), `Calendar` (`value`, `onSelect(iso)`, `markers={{['YYYY-MM-DD']:{count}}}`), `Rating` (`value`, `onChange?`, `showValue`), `SegmentedControl` (`options=[{value,label,icon?}]`).
- `FormField` — RHF wrapper. Register mode: `<FormField label="Email" error={errors.email} required>{(id, invalid) => <Input id={id} invalid={invalid} {...register('email')} />}</FormField>`. Controller mode (Radix inputs): `<FormField control={control} name="city" label="City">{(field, id, invalid) => <Select id={id} invalid={invalid} value={field.value} onValueChange={field.onChange} options={...} />}</FormField>`.
- `Dialog, DialogTrigger, DialogContent (size sm|md|lg|xl), DialogHeader (title, description), DialogBody, DialogFooter, DialogClose`; `Drawer*` same family with `side` right|left|bottom.
- `DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem (icon, destructive, onSelect), DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuCheckboxItem`.
- `Popover/PopoverTrigger/PopoverContent`, `Tooltip content="..."` (wraps child), `Tabs` + `TabsList items=[{value,label,icon?,count?}] variant="line|pill"` + `TabsContent`, `Accordion items=[{id,title,content}]`, `Avatar (name, seed, size xs-xl, square)`, `AvatarGroup (items=[{id,name}], max)`, `Skeleton`, `SkeletonText`, `Spinner/SpinnerBlock`, `ProgressBar (value,max,tone,label)`, `ProgressRing (value,max,size,children)`, `Pagination`, `Breadcrumbs items=[{label,to?}]`, `Timeline items=[{id,title,description?,meta?,tone?,icon?}]`, `Stepper steps=[{id,label}] current`, `Separator (label?)`, `Kbd`, `ScrollArea`.

## Shared composites (`@/components/shared/*`)
- `PageHeader` — `title, description, breadcrumbs, actions` (start EVERY page with it).
- `StatCard` — `label, value, delta (number %), deltaLabel, icon, spark=[nums], loading`.
- `DataTable` — TanStack wrapper: `columns` (TanStack defs; use `meta:{headerLabel}` for non-string headers), `data`, `loading`, `searchable`, `searchPlaceholder`, `toolbar` (extra filter nodes), `enableSelection`, `bulkActions=[{label,icon,onClick(rows),destructive}]`, `exportFilename`, `pageSize`, `onRowClick(row)`, `emptyState={{icon,title,description,actionLabel,onAction}}`. Sorting/pagination/search/column-visibility/CSV built in.
- `EmptyState (icon,title,description,actionLabel,onAction,compact)`, `ErrorState (onRetry)` — every query screen must handle `isLoading` (Skeletons) / `isError` (ErrorState with `refetch`) / empty.
- `ConfirmDialog (open,onOpenChange,title,description,confirmLabel,tone,onConfirm)` for destructive-no-undo.
- `showUndoToast({message,onUndo})` from `undoToast.jsx` (delete hooks already integrate it).
- `SearchInput (value,onChange)`, `FileUpload (value,onChange,hint)`, `CopyButton (text)`, `Brand`, `ThemeToggle`.

## Charts (`@/components/charts/*`) — always inside a Card with fixed height
- `AreaChart (data, xKey, series=[{key,name,colorIndex?}], height=256, formatter, yFormatter)`
- `BarChart (data, xKey, series, layout='horizontal'|'vertical', showLegend, ...)`
- `DonutChart (data=[{name,value}], height, centerLabel, centerValue, formatter)`
- `SparkLine (data=[nums], height, tone)`

## Auth & data hooks
`useAuth()` → `{ user:{id,email,name,role,profileId}, role, profileId, isAuthenticated, demoMode }`. Scope queries with `profileId` (volunteer/ngo/company id) and `user.id` (userId). `usePermission()` → `can('events.manage')`. NEVER check role strings in pages.
Query hooks in `@/hooks/queries/*` (all return React Query results; list hooks take params objects passed to the service `applyQuery`: `{search, filters..., page, pageSize, sort:{field,dir}}` — without `pageSize` they return plain arrays):
- useEvents: `useEventsList(params)`, `useEvent(id)`, `useCreateEvent()`, `useUpdateEvent()` ({id,...patch}), `useSetEventStatus()` ({id,status}), `useRemoveEvent()` → returns `remove(id)` fn (undoable).
- useApplications: `useApplicationsList({eventId|volunteerId|ngoId,status})`, `useApply()` ({eventId,volunteerId,motivation}), `useDecideApplication()` ({id,status,decidedBy}), `useBulkDecide()` ({ids,status}), `useWithdrawApplication()` (id).
- useVolunteers: `useVolunteersList`, `useVolunteer(id)`, `useVolunteerStats(id)` → {totalHours,eventsCompleted,certificates,points,level,badges,rank,upcomingCount}, `useLeaderboard(limit)`, `useUpdateVolunteer()`, `useToggleBookmark()` ({volunteerId,kind:'event'|'ngo',targetId}), `useBookmarks(volunteerId)` → {events,ngos}.
- useNgos: `useNgosList({search,city,cause,verified})`, `useNgo(id)`, `useNgoStats(id)` → {eventsHosted,openEvents,totalApplications,pendingApplications,volunteersEngaged,volunteerHours,donationsReceived,rating,reviewCount}, `useUpdateNgo()`, `useSubmitVerification()` ({id,docs}), `useReviewVerification()` ({id,status,note,adminUserId}), `useRemoveNgo()`.
- useCompanies: `useCompaniesList`, `useCompany(id)`, `useCompanyStats(id)` → {csrBudget,csrSpent,budgetUtilisation,employeesRegistered,employeesActive,participationRate,employeeHours,ngoPartners,activeCampaigns,donationCount}, `useEmployees(companyId)`, `useUpdateCompany()`, `useRemoveCompany()`.
- useAttendance: `useAttendanceList({eventId|volunteerId|ngoId})`, `useMarkAttendance()` ({eventId,volunteerId,status:'present'|'partial'|'absent',hours,markedBy}), `useBulkMarkAttendance()` ({eventId,entries,markedBy}).
- useCertificates: `useCertificatesList({volunteerId|ngoId,status})`, `useIssueCertificate()` ({eventId,volunteerId}), `useRevokeCertificate()`, `useRestoreCertificate()`, `useVerifyCertificate()` (mutation, code → {found, certificate}).
- useNotifications / useMessages (see shared pages — already built), useDonations: `useDonationsList({companyId|ngoId})`, `useCreateDonation()`, `useRemoveDonation()`. useCampaigns: `useCampaignsList({companyId})`, `useCampaign(id)` (includes .donations, .ngos, .progress), `useCreateCampaign()`, `useUpdateCampaign()`, `useRemoveCampaign()`. useReviews: `useReviewsList({ngoId|volunteerId})`, `useCreateReview()`, `useSetReviewFlagged()`, `useRemoveReview()`. useReports: `useReportsList({ownerId})`, `useGenerateReport()` ({ownerId,ownerRole,profileId,type,title,period}), `useRemoveReport()`. useFlags: `useFlagsList({status})`, `useUpdateFlagStatus()` ({id,status,adminUserId}). useUsers: `useUsersList({search,role,status})`, `useSetUserStatus()` ({id,status,adminUserId}), `useRemoveUser()`. useActivityLogs: `useActivityLogs(params)`. useAnalytics: `usePlatformAnalytics()`, `useVolunteerAnalytics(id)`, `useNgoAnalytics(id)`, `useCompanyAnalytics(id)`.

## Entity shapes (enriched by services)
Event: `{id,ngoId,title,category,cause,description,city,venue,mode:'onsite'|'remote',startsAt,endsAt,capacity,applicantsCount,acceptedCount,hoursAwarded,skillsNeeded[],status:draft|open|closed|completed|cancelled,isFlagged, ngoName,ngoVerified,ngoRating}`.
Application: `{id,eventId,volunteerId,status:pending|shortlisted|accepted|rejected|withdrawn|completed,motivation,appliedAt,decidedAt, event:{...enriched}, volunteerName,volunteerCity,volunteerSkills,volunteerHours}`.
Volunteer: `{id,userId,name,phone,city,skills[],causes[],bio,companyId,totalHours,eventsCompleted,points,level,badges[],bookmarks:{eventIds,ngoIds},joinedAt}`.
NGO: `{id,userId,name,slug,city,address,causes[],about,foundedYear,website,registrationNo,contactName,verification:{status,submittedAt,reviewedAt,note,docs[]},rating,reviewCount,volunteersCount,eventsHosted}`.
Company: `{id,userId,name,industry,city,employeeCount,csrBudget,csrSpent,complianceYearEnd,focusAreas[],contactName,about}`.
Certificate: `{id,code:'SAH-2026-XXXXX',volunteerId,eventId,ngoId,hours,status:valid|revoked,issuedAt,verifyCount, eventTitle,eventDate,ngoName,volunteerName}`.
Attendance: `{id,eventId,volunteerId,status:present|partial|absent,hours,checkIn,checkOut, eventTitle,eventDate,volunteerName}`.
Donation: `{id,companyId,ngoId,campaignId,amount,status:completed|processing|failed,receiptNo,date,note, companyName,ngoName,campaignName}`. Campaign: `{id,companyId,name,description,goalAmount,raised,ngoIds[],startsAt,endsAt,status, ngos[],progress}`.
Review: `{id,ngoId,volunteerId,eventId,rating,text,isFlagged,createdAt, ngoName,volunteerName,eventTitle}`. Report: `{id,ownerId,ownerRole,type,title,period,status,generatedAt,summary{...}}`. Flag: `{id,reporterId,entityRef:{type,id},reason,details,status,resolvedBy,createdAt, reporterName,targetType,targetLabel}`. ActivityLog: `{id,actorId,actorName,actorRole,action,label,at}`. User: `{id,email,role,name,profileId,status,createdAt}`.
Enums/labels: `@/constants/enums` (`CAUSES`, `SKILLS`, `EVENT_CATEGORIES`, `INDUSTRIES`, `STATUS_TONE`), paths: `@/constants/routes` `PATHS.volunteer.eventDetail(id)` etc.

## Page pattern
```jsx
export default function SomePage() {
  const { profileId, user } = useAuth();
  const { data, isLoading, isError, refetch } = useSomeList({ ... });
  return (
    <div>
      <PageHeader title="..." description="..." actions={<Button .../>} />
      {isError ? <ErrorState onRetry={refetch} /> : /* content with loading skeletons + empty states */}
    </div>
  );
}
```
Forms: RHF + `zodResolver(schema)` from `@hookform/resolvers/zod`, `zod` v4. Motion: subtle `framer-motion` fade/slide on section mount, `whileHover` lifts on cards; keep durations ≤ 0.3s. Grids: `grid gap-4 sm:grid-cols-2 lg:grid-cols-4` for stats; content max width comes from AppShell. Never create horizontal page scroll. Every interactive element needs an accessible name.
