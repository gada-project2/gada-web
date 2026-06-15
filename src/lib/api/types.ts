export type ApiEnvelope<T> = { success: boolean; data: T; meta?: { page: number; perPage: number; total: number } };
export type Capabilities = { canConvene: boolean; isVendor: boolean; isVolunteer: boolean; isAdmin: boolean };
export type CurrentUser = {
  id: string; email: string; phoneNumber?: string | null; displayName?: string | null;
  photoKey?: string | null; status: string; isVerified: boolean; interests?: string[];
  language?: string | null; theme?: string | null;
  capabilities?: Capabilities; role?: string;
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

/** POST /auth/verify-otp & /auth/signin-otp — both take VerifyOtpDto. */
export type VerifyOtpDto = { email: string; otp: string };

/**
 * POST /auth/complete-signup — step 3, returns tokens.
 * NOTE: the live spec marks `role` AND `confirmPassword` as *required*
 * (`role` is a non-optional enum). We always send `role: "PARTICIPANT"`
 * server-side (attend-capable default) and never expose a role picker.
 */
export type CompleteSignupDto = {
  email: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
  biometricsEnabled?: boolean;
};

/** POST /auth/signin — password sign-in (identifier field is `email`). */
export type SignInDto = { email: string; password: string };

/** POST /auth/forgot-password. */
export type ForgotPasswordDto = { email: string };

/** POST /auth/reset-password. */
export type ResetPasswordDto = { email: string; otp: string; newPassword: string };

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

export type GadaringCategory = "CONCERT" | "CONFERENCE" | "PARTY" | "MEETING" | "VOLUNTEERING" | "OTHER";
export type GadaringVisibility = "PUBLIC" | "PRIVATE";
export type GadaringStatus = "DRAFT" | "UPCOMING" | "ONGOING" | "PAST" | "CANCELLED";
export type GadaringAdminStatus = "PENDING" | "APPROVED" | "DECLINED";
export type TicketKind = "FREE" | "PAID";
export type TicketType = "SINGLE" | "GROUP" | "VVIP" | "VIP" | "STANDARD" | "GENERAL" | "TABLE" | "FREE";
export type PingPointType = "MAIN" | "VENDOR" | "VOLUNTEER_DUTY";

export const GADARING_CATEGORIES: GadaringCategory[] = [
  "CONCERT", "CONFERENCE", "PARTY", "MEETING", "VOLUNTEERING", "OTHER",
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
  startDateTime: string;
  endDateTime: string;
  address: string;
  latitude?: number;
  longitude?: number;
  maxParticipants?: number;
  dressCode?: string;
  fyis?: string;
  bannerKey?: string;
  shareLink?: string;
  ticketKind: TicketKind;
  volunteerEnabled?: boolean;
  reminderTime?: string;
  convener?: { id: string; displayName?: string; email?: string; photoKey?: string };
  tickets?: TicketTier[];
  assignees?: Assignee[];
  pingPoints?: PingPoint[];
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
  visibility: GadaringVisibility;
  startDateTime: string; // ISO 8601
  endDateTime: string;   // ISO 8601
  address: string;
  ticketKind: TicketKind;
  description?: string;
  latitude?: number;
  longitude?: number;
  maxParticipants?: number;
  dressCode?: string;
  fyis?: string;
  bannerKey?: string;
  volunteerEnabled?: boolean;
  reminderTime?: string;
};

export type UpdateGadaringDto = Partial<CreateGadaringDto>;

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
  gadaring?: Gadaring;
  holderName?: string;
  quantity: number;
  totalKobo: number;
  // QR — render whichever field the API returns; we never generate our own.
  qrCodeUrl?: string;
  qrCode?: string;
  qrToken?: string;
  status?: PurchaseStatus;
  checkedIn: boolean;
  checkedInAt?: string;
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
  gadaring?: Pick<Gadaring, "id" | "name" | "bannerKey" | "startDateTime" | "address">;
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

export type Circle = {
  id: string;
  name: string;
  photoKey?: string;
  memberCount?: number;
  lastMessage?: string;
  lastMessageAt?: string;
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

// ── Chat & polls ──────────────────────────────────────────────────────────────
export type MessageType = "TEXT" | "IMAGE" | "POLL";

export type ChatMessage = {
  id: string;
  content: string;
  senderId?: string;
  sender?: UserRef;
  type?: MessageType;
  createdAt: string;
};

export type DmThread = {
  id: string;
  participant?: UserRef;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount?: number;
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
  photoKey?: string;
  interests?: string[];
  language?: string; // BCP 47
  theme?: ThemePref;
  biometricsEnabled?: boolean;
};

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
