export type ApiEnvelope<T> = { success: boolean; data: T; meta?: { page: number; perPage: number; total: number } };
// Production /auth/me returns capability flags as flat booleans on the user
// object (no nested `capabilities`). The extra profile fields below come from
// GET /users/me, which this same type also models.
export type CurrentUser = {
  id: string; email: string; phoneNumber?: string | null; displayName?: string | null;
  photoKey?: string | null; status: string; isVerified: boolean; interests?: string[];
  language?: string | null; theme?: string | null; role?: string;
  canConvene: boolean;
  isVendor: boolean;
  isVolunteer: boolean;
  ninVerified: boolean;
  requiresVerification: boolean;
};
export type Tokens = { accessToken: string; refreshToken: string };

// ---------------------------------------------------------------------------
// Auth DTOs — field names verified against the live OpenAPI spec
// (GET https://api.dev.gadaapp.com/v1/docs-json) on 2026-06-14.
// The OTP field is `otp` (a 6-digit string), NOT `code`.
// ---------------------------------------------------------------------------

export type UserRole = "CONVENER" | "PARTICIPANT" | "VENDOR" | "VOLUNTEER";

/** POST /auth/signup — step 1, create unverified account. */
export type SignUpDto = { email: string };

/** POST /auth/send-otp & /auth/send-signin-otp — both take SendOtpDto. */
export type SendOtpDto = { email: string };

/** Context an OTP is being verified for (required by POST /auth/verify-otp). */
export type OtpPurpose = "SIGNUP" | "SIGNIN" | "RESET_PASSWORD";
/** POST /auth/verify-otp — the code field is `code` (min 6) and `purpose` is required. */
export type VerifyOtpDto = { email: string; code: string; purpose: OtpPurpose };

/**
 * POST /auth/complete-signup — step 3, returns tokens. Production requires
 * `displayName` (1-80 chars); extra fields (confirmPassword/role) are ignored.
 */
export type CompleteSignupDto = {
  email: string;
  displayName: string;
  password: string;
};

/** POST /auth/signin — password sign-in (identifier field is `email`). */
export type SignInDto = { email: string; password: string };

/** POST /auth/forgot-password. */
export type ForgotPasswordDto = { email: string };

/** POST /auth/reset-password. */
export type ResetPasswordDto = { email: string; code: string; newPassword: string };

/** POST /auth/refresh & /auth/logout — both take RefreshTokenDto. */
export type RefreshTokenDto = { refreshToken: string };

/** Token-returning endpoints (complete-signup, signin, signin-otp, refresh). */
export type TokenPair = Tokens;

/** Result shape returned by every server action in src/lib/auth/actions.ts. */
export type ActionResult = { ok: true; next?: string } | { ok: false; error: string };

// ---------------------------------------------------------------------------
// Gadarings (events) — ported from the canonical mobile types
// (../gada-mobile/types/api.ts + types/gadaring.ts). Request params verified
// against the live OpenAPI spec on 2026-06-14; response entity shapes are the
// mobile-maintained best-effort shapes ("unverified-from-spec"). Money fields
// are kobo (100 kobo = ₦1); render via formatNaira().
// ---------------------------------------------------------------------------

// Production returns open category strings. The `(string & {})` member keeps
// autocomplete for the known values while still accepting any unknown string.
export type GadaringCategory =
  | "MUSIC" | "TECH" | "COMMUNITY" | "PARTY" | "SPORT"
  | "ARTS" | "FOOD" | "BUSINESS" | "EDUCATION" | "FAITH"
  | "OTHER"
  | (string & {});
export type GadaringVisibility = "PUBLIC" | "PRIVATE";
export type GadaringStatus = "DRAFT" | "PUBLISHED" | "ONGOING" | "CANCELLED" | "COMPLETED";
export type GadaringAdminStatus = "PENDING" | "APPROVED" | "DECLINED";
export type TicketKind = "FREE" | "PAID";
export type TicketType = "SINGLE" | "GROUP" | "VVIP" | "VIP" | "STANDARD" | "GENERAL" | "TABLE" | "FREE";
export type PingPointType = "MAIN" | "VENDOR" | "VOLUNTEER_DUTY";

// The exact backend category enum (POST /events validates against these).
export const GADARING_CATEGORIES: GadaringCategory[] = [
  "MUSIC", "TECH", "COMMUNITY", "PARTY", "SPORT",
  "ARTS", "FOOD", "BUSINESS", "EDUCATION", "FAITH", "OTHER",
];

export type Assignee = { id: string; name: string; role: string; userId?: string };

export type PingPoint = {
  id: string;
  label?: string;
  latitude: number;
  longitude: number;
  type?: PingPointType | string;
};

/** A convener-defined ticket tier. `priceKobo: 0` means a free tier. */
export type TicketTier = {
  id: string;
  type: TicketType;
  name: string;
  quantity?: number;
  priceKobo: number;
  description?: string;
  perks?: string[];
  gadaringId: string;
};

/** A volunteer role advertised on a gadaring (from /volunteer-config). */
export type VolunteerRole = {
  id: string;
  roleName: string;
  numberNeeded: number;
  skillsRequired?: string[];
  ageRange?: string;
  genderPreference?: string;
  experienceLevel?: string;
  benefits?: string;
};

export type Gadaring = {
  id: string;
  gadaId?: string;
  name: string;
  description?: string;
  category: GadaringCategory;
  visibility: GadaringVisibility;
  status: GadaringStatus;
  adminStatus: GadaringAdminStatus;
  startDate: string;
  endDate: string;
  venue: string;
  city: string | null;
  latitude?: number;
  longitude?: number;
  distance?: number; // km from the requester; present only when lat/lng are passed to /events
  maxAttendees?: number | null;
  dressCode?: string;
  additionalInfo?: string | null; // was `fyis` on the old shape
  bannerKey?: string;
  ticketsSold: number;
  checkedInCount: number;
  lowestPriceKobo: number;
  isFree: boolean; // source of truth for free/paid (replaces the old `ticketKind`)
  shareLink?: string;
  volunteerConfig?: VolunteerConfig | null; // embedded; presence of roles ⇒ recruiting
  reminderTime?: string;
  convener?: { id: string; displayName?: string; email?: string; photoKey?: string };
  tickets?: TicketTier[];
  assignees?: Assignee[];
  pingPoints?: PingPoint[];
  // Present on the single-event detail response (GET /events/:id). `myPurchase`
  // is the viewer's own purchase for this event (null if they have none) — used
  // to gate the review form on a CHECKED_IN status.
  myPurchase?: { id: string; status?: PurchaseStatus; checkedInAt?: string | null } | null;
  avgRating?: number | null;
  reviewCount?: number;
  // Best-effort "going" counters — not guaranteed by the spec; render only if present.
  goingCount?: number;
  attendeeCount?: number;
  createdAt: string;
  updatedAt?: string;
};

/** Query filters for GET /gadarings|trending|sponsored (verified param names). */
export type GadaringFilters = {
  category?: GadaringCategory;
  lat?: number;
  lng?: number;
  radius?: number;
  dateFrom?: string;
  dateTo?: string;
  ticketKind?: TicketKind;
  volunteerEnabled?: boolean;
  status?: GadaringStatus;
  page?: number;
  perPage?: number;
};

/** Normalised page shape used by listGadarings(). */
export type Paginated<T> = { items: T[]; total: number; page: number; perPage: number };

// ---------------------------------------------------------------------------
// Create / manage DTOs — field names verified against the live OpenAPI spec on
// 2026-06-14. Dates are ISO strings; money is kobo (collect naira in the UI and
// convert before sending).
// ---------------------------------------------------------------------------

export type CreateGadaringDto = {
  name: string;
  category: GadaringCategory;
  // Wire field is `type` (prisma EventType: PUBLIC/PRIVATE/INVITE_ONLY) — renamed
  // from the old `visibility` key, which was a mismatch against the live backend
  // (POST /events has no `visibility` meaning Public/Private; that name is reserved
  // for the group-scoped EventVisibility field below). Found while wiring Groups.
  type: GadaringVisibility;
  startDate: string; // ISO 8601
  endDate: string;   // ISO 8601
  venue: string;
  ticketKind: TicketKind;
  description?: string;
  latitude?: number;
  longitude?: number;
  maxAttendees?: number;
  dressCode?: string;
  fyis?: string;
  bannerKey?: string;
  volunteerEnabled?: boolean;
  reminderTime?: string;
  /** Post this event under a group — caller must be OWNER/ADMIN of it (verified
   *  against gada-api src/events/dto/create-event.dto.ts). */
  groupId?: string;
  /** PUBLIC | MEMBERS_ONLY — only meaningful with groupId; without a group the
   *  backend always forces PUBLIC. */
  visibility?: GroupEventVisibility;
  /**
   * Tie this event to a circle — caller must be a member (any role; verified
   * against gada-api src/circles CirclesService#requireMember — no OWNER/ADMIN
   * restriction like groupId has). Mutually exclusive with groupId
   * (CIRCLE_AND_GROUP_EXCLUSIVE). Skips convener verification entirely and is
   * always forced to MEMBERS_ONLY server-side regardless of `visibility` above
   * — never send `visibility` alongside this field, it's a no-op.
   */
  circleId?: string;
};

// bannerKey accepts null on update to clear an existing banner.
export type UpdateGadaringDto = Partial<Omit<CreateGadaringDto, "bannerKey">> & {
  bannerKey?: string | null;
};

export type CreateTicketDto = {
  type: TicketType;
  name: string;
  priceKobo: number;
  quantity?: number;
  description?: string;
  perks?: string[];
};

export type UpdateTicketDto = Partial<CreateTicketDto>;

export type CreatePingPointDto = {
  latitude: number;
  longitude: number;
  label?: string;
  type?: PingPointType;
};

export type CreateAssigneeDto = {
  name: string;
  role: string;
  userId?: string;
};

// ---------------------------------------------------------------------------
// Tickets & payments — request fields verified against the live OpenAPI spec
// on 2026-06-14; response entities ported from mobile + live examples. Money is
// kobo (render via formatNaira); never send naira.
// ---------------------------------------------------------------------------

export type PaymentProvider = "PAYSTACK" | "FLUTTERWAVE";
export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED";
export type PurchaseStatus = "VALID" | "USED" | "PAST" | "CANCELLED" | "CHECKED_IN";

/** Body for both POST .../purchase (free) and .../purchase/paid. */
export type PurchaseTicketBodyDto = { quantity: number; holderName?: string; provider?: PaymentProvider };

/** A ticket the participant holds (carries the QR for check-in). */
export type Purchase = {
  id: string;
  ticketTier?: TicketTier;
  // Lean event subset the API embeds on a purchase (field is `event`, NOT a full Gadaring).
  event?: {
    id: string;
    name: string;
    venue: string;
    startDate: string;
    endDate: string;
    category: string;
    bannerKey: string | null;
  };
  holderName?: string;
  quantity: number;
  totalKobo: number;
  // QR — render whichever field the API returns; we never generate our own.
  qrCodeUrl?: string;
  qrCode?: string;
  qrToken?: string;
  status?: PurchaseStatus;
  // API returns a nullable timestamp, not a boolean — null means not checked in.
  checkedInAt: string | null;
  createdAt: string;
};

/** A payment transaction (from /payments/history and /payments/verify). */
export type Payment = {
  id: string;
  reference: string;
  provider: PaymentProvider;
  amountKobo: number;
  status: PaymentStatus;
  gadaringId?: string;
  metadata?: Record<string, unknown>;
  paidAt?: string;
  createdAt: string;
};

/** Returned by POST .../purchase/paid — redirect the browser to paymentUrl. */
export type PaidPurchaseInit = {
  paymentUrl: string;
  reference: string;
  provider?: PaymentProvider;
  amountKobo?: number;
  paymentId?: string;
};

// ---------------------------------------------------------------------------
// Volunteers, circles & chat — field names verified against the live OpenAPI
// spec on 2026-06-14; response entities ported from mobile's canonical types.
// NOTE: there is NO REST send-message endpoint (sending is socket-only) — only
// GET history + poll create/respond exist. See memory: chat-no-rest-send.
// ---------------------------------------------------------------------------

/** Lightweight embedded user reference used across these entities. */
export type UserRef = { id: string; displayName?: string | null; photoKey?: string | null };

// ── Volunteers ──────────────────────────────────────────────────────────────
export type VolunteerApplicationStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";

export type VolunteerConfig = {
  id?: string;
  gadaringId?: string;
  roles: VolunteerRole[];
};

export type VolunteerApplication = {
  id: string;
  status: VolunteerApplicationStatus;
  skills: string[];
  ageRange?: string;
  gender?: string;
  experienceLevel?: string;
  gadaring?: Pick<Gadaring, "id" | "name" | "bannerKey" | "startDate" | "venue">;
  volunteerRole?: Pick<VolunteerRole, "id" | "roleName">;
  applicant?: UserRef;
  createdAt: string;
};

export type CreateVolunteerRoleDto = {
  roleName: string;
  numberNeeded: number;
  skillsRequired?: string[];
  ageRange?: string;
  genderPreference?: string;
  experienceLevel?: string;
  benefits?: string;
};
export type UpdateVolunteerRoleDto = Partial<CreateVolunteerRoleDto>;

export type ApplyVolunteerDto = {
  volunteerRoleId: string;
  skills: string[];
  ageRange?: string;
  gender?: string;
  experienceLevel?: string;
};

/** PATCH .../applications/{appId} — action is the only field. */
export type ReviewApplicationDto = { action: "approve" | "reject" };

// ── Circles ───────────────────────────────────────────────────────────────────
export type CircleMemberRole = "OWNER" | "ADMIN" | "MEMBER";

export type CircleMember = {
  userId: string;
  user?: UserRef;
  role: CircleMemberRole;
  joinedAt: string;
};

/**
 * Compact last-message preview embedded in circle & DM thread list responses.
 * Mirrors the backend's `mapMessage()` output — it is an OBJECT, not a string.
 * The timestamp lives here as `createdAt` (there is no top-level `lastMessageAt`).
 */
export type MessagePreview = {
  id: string;
  senderId: string;
  sender?: UserRef;
  content: string | null;
  type: "TEXT" | "IMAGE" | "POLL" | "SYSTEM";
  mediaKey: string | null;
  createdAt: string;
};

export type Circle = {
  id: string;
  name: string;
  photoKey?: string;
  memberCount?: number;
  lastMessage?: MessagePreview | null;
  unreadCount?: number;
  members?: CircleMember[];
  membersCanSend?: boolean;
  membersCanViewDetails?: boolean;
  membersCanInvite?: boolean;
  convenerApproveMembers?: boolean;
  createdAt: string;
};

export type CreateCircleDto = {
  name: string;
  photoKey?: string;
  memberIds?: string[];
  membersCanSend?: boolean;
  membersCanViewDetails?: boolean;
  membersCanInvite?: boolean;
  convenerApproveMembers?: boolean;
};
export type UpdateCircleDto = Partial<CreateCircleDto>;
export type AddMemberDto = { userId: string };

// ── Groups ──────────────────────────────────────────────────────────────────
// Field names, routes, and error codes verified against the real gada-api
// source (src/groups/{groups.controller,groups.service}.ts + dto/*.ts) and the
// prisma Group/GroupMember/GroupFollower/GroupCategory/GroupRole/EventVisibility
// models on 2026-08-09 — NOT from a prompt description. Notable corrections
// vs. a naive REST guess: leaving is DELETE /groups/:id/leave (not a DELETE on
// /join), and unfollowing is DELETE /groups/:id/unfollow (not a DELETE on
// /follow).
export type GroupCategory =
  | "OUTDOORS" | "FITNESS" | "GAMES" | "BOOKS" | "SPORTS"
  | "ARTS" | "FOOD" | "FAITH" | "BUSINESS" | "OTHER";

export const GROUP_CATEGORIES: GroupCategory[] = [
  "OUTDOORS", "FITNESS", "GAMES", "BOOKS", "SPORTS",
  "ARTS", "FOOD", "FAITH", "BUSINESS", "OTHER",
];

export type GroupMemberRole = "OWNER" | "ADMIN" | "MEMBER";

/** prisma EventVisibility — an event's group-scoped access, PUBLIC or
 *  MEMBERS_ONLY. Unrelated to GadaringVisibility (PUBLIC|PRIVATE), which maps
 *  to the separate `type` field on CreateGadaringDto. */
export type GroupEventVisibility = "PUBLIC" | "MEMBERS_ONLY";

/** GET /groups directory + /groups/my row shape (GroupsService#directoryRow). */
export type GroupSummary = {
  id: string;
  name: string;
  category: GroupCategory;
  photoKey?: string | null;
  memberCount: number;
  followerCount: number;
  createdAt: string;
  /** Present on /groups/my rows only. */
  myRole?: GroupMemberRole;
};

/** GET /groups/:id — enriched with myRole/isFollowing when authenticated
 *  (OptionalJwtGuard); both are null/false for an anonymous viewer. */
export type Group = {
  id: string;
  name: string;
  description?: string | null;
  category: GroupCategory;
  photoKey?: string | null;
  memberCount: number;
  followerCount: number;
  createdAt: string;
  createdBy: { id: string; displayName?: string | null; photoKey?: string | null };
  myRole: GroupMemberRole | null;
  isFollowing: boolean;
};

/** GET /groups/:id/members row. */
export type GroupMember = {
  userId: string;
  role: GroupMemberRole;
  joinedAt: string;
  user?: UserRef;
};

export type GroupFilters = {
  category?: GroupCategory;
  search?: string;
  page?: number;
  perPage?: number;
};

export type CreateGroupDto = {
  name: string;
  description?: string;
  category: GroupCategory;
  photoKey?: string;
};
export type UpdateGroupDto = Partial<CreateGroupDto>;

/** PATCH /groups/:id/members/:userId body — OWNER only; OWNER itself is never
 *  a settable value (ownership transfer is out of scope on this endpoint). */
export type UpdateMemberRoleDto = { role: "ADMIN" | "MEMBER" };

/**
 * GET /events/:id restricted-teaser shape (EventsService#membersOnlyTeaser),
 * returned with a normal 200 (not a 403) when a MEMBERS_ONLY event's viewer is
 * neither the convener nor a member of its group. Deliberately withholds
 * description/address/tiers/etc. — render a "join to view" prompt, not the
 * full detail UI.
 */
/**
 * Shape confirmed unchanged by gada-api commit "Add circle-scoped events…"
 * (src/events/events.service.ts#restrictedTeaser, formerly membersOnlyTeaser):
 * `group` stays always-present (null for a circle event), with `circle` added
 * alongside it (null for a group event) — the exact same renderer handles both.
 */
export type RestrictedGadaringTeaser = {
  id: string;
  name: string;
  bannerKey?: string | null;
  category: GadaringCategory;
  startDate: string;
  endDate: string;
  visibility: "MEMBERS_ONLY";
  restricted: true;
  group: { id: string; name: string; photoKey?: string | null } | null;
  circle: { id: string; name: string; photoKey?: string | null } | null;
  message: string;
};

// ── Chat & polls ──────────────────────────────────────────────────────────────
export type MessageType = "TEXT" | "IMAGE" | "POLL";

export type ChatMessage = {
  id: string;
  content: string;
  senderId?: string;
  sender?: UserRef;
  type?: MessageType;
  createdAt: string;
  // Resolved server-side at fetch time from sender.photoKey (a private R2 key)
  // so the client can render an avatar without a server-only presign call.
  senderAvatarUrl?: string | null;
};

/** POST body for the REST chat send endpoints (events/circles/DMs). */
export type SendMessageDto = { content: string; type?: MessageType; mediaKey?: string };

/** A page of chat history — the list plus the API's `hasMore` pagination flag. */
export type ChatHistoryPage = { messages: ChatMessage[]; hasMore: boolean };

/** GET /chat/direct row — verified shape: keyed by `dmThreadKey`, the other
 *  party under `otherUser` (there is no top-level `id`), plus a last-message
 *  preview. Route to a thread with `otherUser.id`. */
export type DmThread = {
  dmThreadKey: string;
  otherUser: UserRef;
  lastMessage?: MessagePreview | null;
};

export type PollOption = { id?: string; text: string; votes?: number };
export type Poll = {
  id: string;
  question: string;
  options: PollOption[];
  allowMultiple?: boolean;
  createdAt?: string;
};
export type PollResults = { pollId?: string; options: PollOption[]; totalVotes?: number };

export type CreatePollDto = { question: string; options: string[]; allowMultiple?: boolean };
export type PollResponseDto = { selectedOptions: string[] };

// ---------------------------------------------------------------------------
// Account, safety, privacy & notifications — verified against the live OpenAPI
// spec on 2026-06-15. Web ignores biometrics (mobile-only). The live
// Notification uses `read: boolean` + `metadata` (mobile's `status` is stale).
// ---------------------------------------------------------------------------

export type ThemePref = "light" | "dark" | "system";

/** PATCH /users/me. Web never surfaces biometricsEnabled (mobile-only). */
export type UpdateProfileDto = {
  displayName?: string;
  photoKey?: string | null; // null clears the avatar

  interests?: string[];
  language?: string; // BCP 47
  theme?: ThemePref;
  biometricsEnabled?: boolean;
};

/** POST /users/me/convener/verify — NIN (11 digits) + DOB unlocks `canConvene`. */
export type VerifyConvenerDto = { nin: string; dateOfBirth: string };
export type VerifyConvenerResult = { canConvene: boolean; message: string };

export type IceContact = { id: string; name: string; phoneNumber: string; email?: string };
export type CreateIceContactDto = { name: string; phoneNumber: string; email?: string };

export type VolunteerProfile = {
  skills?: string[];
  availability?: string;
  bio?: string;
  marketingConsent?: boolean;
  functionalConsent?: boolean;
};
export type UpdateVolunteerProfileDto = VolunteerProfile;

export type PrivacySettings = { marketingConsent?: boolean; functionalConsent?: boolean };
export type UpdatePrivacyDto = PrivacySettings;

/** type is an open string (e.g. "TICKET_CONFIRMED"); map known ones to icons. */
export type Notification = {
  id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  metadata?: Record<string, unknown>;
  createdAt: string;
};

// ---------------------------------------------------------------------------
// Storage / media uploads — field names verified against the live OpenAPI spec
// (GET https://api.dev.gadaapp.com/v1/docs-json) on 2026-06-15.
//
// Upload is a presign-then-PUT flow: the API hands back a short-lived signed R2
// URL, the browser PUTs the file straight to R2 (our API token never goes to
// R2), and we persist only the returned `key`. Stored files are private — read
// them back through a presigned download URL, not a public/CDN URL.
// ---------------------------------------------------------------------------

/** `type` query param on POST /storage/presign/upload — the bucket folder/purpose. */
export type StoragePurpose = "avatar" | "banner" | "gallery" | "document" | "chat";

/** Query params for POST /storage/presign/upload (all required, sent as query string). */
export type PresignUploadInput = {
  type: StoragePurpose;
  mimeType: string; // e.g. "image/jpeg"
  filename: string; // e.g. "profile.jpg"
};

/** data of POST /storage/presign/upload — signed R2 URL to PUT to, plus the stored key. */
export type PresignUploadResult = { uploadUrl: string; key: string };

/** data of GET /storage/presign/download/{key} — short-lived signed read URL. */
export type PresignDownloadResult = { downloadUrl: string };

/** data of DELETE /storage/{key}. */
export type DeleteFileResult = { deleted: boolean };

// ---------------------------------------------------------------------------
// Vendors / marketplace — field names verified against the live OpenAPI spec
// (GET https://api.dev.gadaapp.com/v1/docs-json) on 2026-06-15.
//
// Becoming a vendor: the user must already hold the VENDOR role. POST
// /vendors/profile creates the (one-time, 409-if-exists) profile and returns
// 403 "User does not have the VENDOR role" otherwise — there is no web step
// that grants the role, so we gate on isVendor() and surface the 403 honestly
// (mirrors convener gating). Prices are kobo; product inputs collect naira.
// ---------------------------------------------------------------------------

export type VendorGalleryImage = { id: string; imageKey: string };

export type VendorProduct = {
  id: string;
  productName: string;
  priceKobo: number;
  thumbnailKey?: string | null;
};

export type Vendor = {
  id: string;
  storeName: string;
  ownerName: string;
  email: string;
  phoneNumber?: string | null;
  boothAddress?: string | null;
  boothLat?: number | null;
  boothLng?: number | null;
  gallery: VendorGalleryImage[];
  products: VendorProduct[];
};

/** Query params for GET /vendors (public marketplace list). */
export type VendorFilters = {
  gadaringId?: string;
  search?: string;
  page?: number;
  perPage?: number;
};

/** POST /vendors/profile — required: storeName, ownerName, email. */
export type CreateVendorDto = {
  storeName: string;
  ownerName: string;
  email: string;
  phoneNumber?: string;
  boothAddress?: string;
};

/** PATCH /vendors/profile — the spec's UpdateVendorDto is booth geo only. */
export type UpdateVendorDto = {
  boothLat?: number;
  boothLng?: number;
};

/** POST /vendors/profile/gallery. imageKey is the stored R2 object key. */
export type AddGalleryImageDto = { imageKey: string };

/** POST /vendors/profile/products — price in kobo; thumbnailKey is an R2 key. */
export type CreateProductDto = {
  productName: string;
  priceKobo: number;
  thumbnailKey?: string;
};

/** PATCH /vendors/profile/products/{productId} — partial of the create shape. */
export type UpdateProductDto = Partial<CreateProductDto>;

// ---------------------------------------------------------------------------
// Safety / Map — field names + AUTH RULES verified against the live OpenAPI
// spec (GET https://api.dev.gadaapp.com/v1/docs-json) on 2026-06-15.
//
// CONSENT RULE (GET /map/ice-location/{userId}): reading another user's location
// succeeds ONLY if (1) the target has sharingEnabled=true AND (2) the requester
// is in the target's ICE contact list — otherwise 403. It is NOT an open viewer.
// Note: IceContact above has no `userId`, so the web can't map ICE contacts to
// user IDs; the viewer is wired only where a real userId exists (Find Me sender)
// and always defers to the server's 403/404.
//
// SCOPE: this group has live-location sharing + Find Me ONLY. There is NO SOS /
// panic endpoint and NO arrival/departure endpoint — do not call those.
// ---------------------------------------------------------------------------

/** GET /map/ice-location/{userId} & PATCH /map/ice-location response. Coords are
 *  null when the user has sharing disabled. */
export type IceLocation = {
  userId?: string;
  sharingEnabled: boolean;
  latitude: number | null;
  longitude: number | null;
  updatedAt?: string;
};

/** PATCH /map/ice-location body. latitude/longitude required when enabling. */
export type UpdateIceLocationDto = {
  sharingEnabled: boolean;
  latitude?: number;
  longitude?: number;
};

export type FindMeStatus = "PENDING" | "ACCEPTED" | "REJECTED";

/** Item from GET /map/find-me/incoming — sender profile + optional event context. */
export type FindMeRequest = {
  id: string;
  status?: FindMeStatus;
  gadaringId?: string | null;
  createdAt?: string;
  sender?: UserRef;
  gadaring?: { id: string; name?: string } | null;
};

/** POST /map/find-me — receiver must be an ICE contact (else 403). */
export type SendFindMeDto = { receiverId: string; gadaringId?: string };

export type FindMeAction = "accept" | "reject";
/** PATCH /map/find-me/{requestId}. */
export type RespondFindMeDto = { action: FindMeAction };

// ── Event reviews (ratings) ─────────────────────────────────────────────────
// GET /events/:id/reviews [public]. The list item's author lives under
// `reviewer` (null when the review is anonymous — never leak identity then).
export type GadaringReview = {
  id: string;
  overallRating: number;
  orgRating: number | null;
  venueRating: number | null;
  valueRating: number | null;
  safetyRating: number | null;
  body: string | null;
  isAnonymous: boolean;
  convenerReply: string | null;
  repliedAt: string | null;
  helpfulCount: number;
  createdAt: string;
  reviewer: { id: string; displayName?: string | null; photoKey?: string | null } | null;
};

export type ReviewSummary = {
  avgOverall: number | null;
  avgOrganisation: number | null;
  avgVenue: number | null;
  avgValue: number | null;
  avgSafety: number | null;
  total: number;
  distribution: Record<"1" | "2" | "3" | "4" | "5", number>;
};

/** Normalised return of getEventReviews() — list + global summary + page meta. */
export type GadaringReviewsPage = {
  reviews: GadaringReview[];
  summary: ReviewSummary;
  meta: { page: number; perPage: number; total: number };
};

/** POST /events/:id/reviews body. overallRating (1-5) required; rest optional. */
export type CreateReviewDto = {
  overallRating: number;
  orgRating?: number;
  venueRating?: number;
  valueRating?: number;
  safetyRating?: number;
  body?: string;
  isAnonymous?: boolean;
};

// ── Disputes ────────────────────────────────────────────────────────────────
// Shapes verified against gada-api src/disputes/* (controller, service, DTOs)
// and the prisma Dispute/DisputeMessage models — not a prompt description.

/** prisma enum DisputeType. GENERAL needs no anchor; the others expect one. */
export type DisputeType = "PURCHASE" | "PAYOUT" | "VENDOR_BOOTH" | "GENERAL";

/** prisma enum DisputeStatus. RESOLVED/REJECTED are terminal (thread read-only). */
export type DisputeStatus = "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "REJECTED";

/** A single message in a dispute thread. `senderType` distinguishes the filer
 *  ("USER") from support ("ADMIN") — the admin's identity is never exposed
 *  beyond that flag in the consumer app. */
export type DisputeMessage = {
  id: string;
  disputeId: string;
  senderId: string;
  senderType: "USER" | "ADMIN";
  body: string;
  createdAt: string;
};

/** The core Dispute row (POST /disputes response, and the base of the others). */
export type Dispute = {
  id: string;
  filedByUserId: string;
  type: DisputeType;
  status: DisputeStatus;
  purchaseId: string | null;
  eventPayoutId: string | null;
  vendorBoothId: string | null;
  eventId: string | null;
  subject: string;
  description: string;
  resolvedByAdminId: string | null;
  /** Admin's resolution note — present once RESOLVED/REJECTED. */
  resolution: string | null;
  resolutionAction: string | null;
  refundPurchaseId: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
};

/** GET /disputes/my row — a Dispute plus a last-activity preview. */
export type DisputeListItem = Dispute & { lastMessage: DisputeMessage | null };

/** GET /disputes/:id — the dispute with its full thread (messages ASC). */
export type DisputeDetail = Dispute & { messages: DisputeMessage[] };

/** POST /disputes body. subject 5–150, description 10–2000 (server-validated).
 *  Anchor ids are optional here but required by type: PURCHASE→purchaseId,
 *  PAYOUT→eventPayoutId, VENDOR_BOOTH→vendorBoothId (server 400 otherwise). */
export type CreateDisputeDto = {
  type: DisputeType;
  subject: string;
  description: string;
  purchaseId?: string;
  eventPayoutId?: string;
  vendorBoothId?: string;
  eventId?: string;
};
