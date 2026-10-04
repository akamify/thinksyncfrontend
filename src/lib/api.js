import api from './centralapi';
import { clearAuthStorage } from './auth';

function buildSpaceParams(filters = {}) {
  const params = {};

  // =========================
  // BASIC FILTERS
  // =========================
  if (filters?.city) {  
    params.city = filters.city;
  }

  if (filters?.spaceType) {
    params.spaceType = filters.spaceType;
  }

  // =========================
  // LISTING MODES
  // =========================
  if (filters?.longTerm) {
    params.longTerm = true;
  }

  if (filters?.shortTerm) {
    params.shortTerm = true;
  }

  // =========================
  // UI FILTERS
  // =========================
  if (filters?.featuredOnly) {
    params.featured = true;
  }

  if (filters?.sort) {
    params.sort = filters.sort;
  }

  if (filters?.lat != null && filters?.lng != null) {
    params.lat = filters.lat;
    params.lng = filters.lng;
  }

  if (filters?.radius) {
    params.radius = filters.radius;
  }

  if (filters?.search) {
    params.search = filters.search;
  }

  if (filters?.page) {
    params.page = filters.page;
  }

  if (filters?.limit) {
    params.limit = filters.limit;
  }

  return params;
}

async function requestSpaces(filters = {}) {
  try {
    const { data } = await api.get('/spaces', {
      params: buildSpaceParams(filters),
    });

    return data || {};
  } catch (error) {
    console.error('[fetchSpaces]', error);

    throw error?.response?.data || error;
  }
}

/* listing */
export const fetchSpaces = async ({ queryKey }) => {
  const [, filters] = queryKey;
  const payload = await requestSpaces(filters);
  return Array.isArray(payload?.data) ? payload.data : [];
};

export const fetchSpacesPage = async ({ queryKey }) => {
  const [, filters] = queryKey;
  const payload = await requestSpaces(filters);
  const spaces = Array.isArray(payload?.data) ? payload.data : [];
  const requestedPage = Math.max(1, Number(filters?.page || 1));
  const requestedLimit = Math.max(1, Number(filters?.limit || 8));
  const meta = payload?.meta || {};

  return {
    spaces,
    meta: {
      total: Math.max(0, Number(meta.total ?? spaces.length)),
      page: Math.max(1, Number(meta.page ?? requestedPage)),
      limit: Math.max(1, Number(meta.limit ?? requestedLimit)),
      pages: Math.max(
        1,
        Number(meta.pages ?? Math.ceil(Number(meta.total ?? spaces.length) / requestedLimit)),
      ),
    },
  };
};

/* detail */
export const fetchSpaceDetails = async (slug) => {
  const { data } = await api.get(`/space/${slug}`);

  return data.data;
};

export const fetchSpaceSuggestions = async (input, limit = 8) => {
  const { data } = await api.get('/property/suggest', {
    params: { input, limit },
  });

  return Array.isArray(data?.predictions) ? data.predictions : [];
};

export const fetchAssignedConsultant = async (params = {}) => {
  const { data } = await api.get('/lead-routing/consultant', {
    params: {
      city: params.city || undefined,
      product: params.product || params.productType || undefined,
      productType: params.productType || params.product || undefined,
      spaceType: params.spaceType || undefined,
      listingId: params.listingId || params.spaceId || undefined,
      listingSlug: params.listingSlug || undefined,
      listingMode: params.listingMode || undefined,
      pageType: params.pageType || undefined,
      sourceUrl: params.sourceUrl || undefined,
    },
  });

  return data?.data || null;
};

export const getMySavedSpaces = async (params = {}) => {
  const { data } = await api.get('/saved-spaces/me', { params });
  return data;
};

export const addSavedSpace = async (listingId) => {
  const { data } = await api.post('/saved-spaces', { listingId });
  return data;
};

export const removeSavedSpace = async (id) => {
  const { data } = await api.delete(`/saved-spaces/${id}`);
  return data;
};

export const getCompareData = async (ids = []) => {
  const normalizedIds = Array.isArray(ids) ? ids : String(ids || '').split(',');
  const { data } = await api.get('/compare', {
    params: { ids: normalizedIds.filter(Boolean).join(',') },
  });
  return data;
};

export const createCompareSession = async (listingIds = []) => {
  const { data } = await api.post('/compare', { listingIds });
  return data;
};

export const createVisitRequest = async (payload) => {
  const { data } = await api.post('/visit-requests', payload);
  return data;
};

export const getMyVisitRequests = async () => {
  const { data } = await api.get('/visit-requests/me');
  return data;
};

/* ✅ BOOKING (FINAL ADD) */
export const createBooking = async (payload) => {
  const { data } = await api.post('/payout/booking', payload);
  return data;
};

export const getCheckoutBooking = async (bookingId) => {
  const { data } = await api.get(`/payout/me/bookings/${bookingId}/checkout`);
  return data;
};

export const listBookingDrafts = async (params = {}) => {
  const { data } = await api.get("/booking-drafts", { params });
  return data;
};

export const getActiveBookingDraft = async () => {
  const { data } = await api.get("/booking-drafts/active");
  return data;
};

export const createBookingDraft = async (payload) => {
  const { data } = await api.post("/booking-drafts", payload);
  return data;
};

export const getBookingDraft = async (draftId) => {
  const { data } = await api.get(`/booking-drafts/${draftId}`);
  return data;
};

export const updateBookingDraft = async (draftId, payload) => {
  const { data } = await api.patch(`/booking-drafts/${draftId}`, payload);
  return data;
};

export const cancelBookingDraft = async (draftId, payload = {}) => {
  const { data } = await api.post(`/booking-drafts/${draftId}/cancel`, payload);
  return data;
};

export const checkoutBookingDraft = async (draftId, payload = {}) => {
  const { data } = await api.post(`/booking-drafts/${draftId}/checkout`, payload);
  return data;
};

export const retryBookingPayment = async (bookingId) => {
  const { data } = await api.post(`/payout/me/bookings/${bookingId}/retry-payment`);
  return data;
};

export const createInternalWorkspaceBooking = async (payload) => {
  const { data } = await api.post('/payout/booking/internal', payload);
  return data;
};

export const purchasePlan = async (payload) => {
  const { data } = await api.post('/plans/purchase', payload);
  return data;
};

export const getMyPlans = async () => {
  const { data } = await api.get('/plans/me');
  return data;
};

export const createPlanReservation = async (payload) => {
  const { data } = await api.post('/plans/reservations', payload);
  return data;
};

// REGISTER ADMIN OTP
export const registerAdminOtp = async (username, identifier) => {
  const res = await api.post('/signup', { username, identifier });
  return res.data;
};

// SEND OTP
export const sendOtp = async (payload) => {
  const body = typeof payload === 'string' ? { identifier: payload } : payload;
  const res = await api.post('/send-otp', body);
  return res.data; // return data directly
};

export const passwordSignup = async (payload) => {
  const res = await api.post('/auth/password-signup', payload);
  return res.data;
};

export const passwordLogin = async (payload) => {
  const res = await api.post('/auth/password-login', payload);
  return res.data;
};
 
export const sendAdminOtp = async (identifier, intent = 'admin') => {
  const res = await api.post('/send-otp', {
    identifier,
    intent,
  });
  return res.data;
};

// VERIFY OTP
export const verifyAdminOtp = async (identifier, otp, intent = 'admin') => {
  const res = await api.post('/verify-otp', {
    identifier,
    otp,
    intent,
  });
  return res.data;
};

export const verifyUserOtp = async (identifier, otp) => {
  const res = await api.post('/verify-otp', {
    identifier,
    otp,
  });
  return res.data;
};

export const verifyTwoFactorLogin = async (payload) => {
  const res = await api.post('/auth/2fa/verify-login', payload);
  return res.data;
};

export const requestPasswordReset = async (identifier) => {
  const res = await api.post('/auth/forgot-password/request', { identifier });
  return res.data;
};

export const verifyPasswordResetOtp = async (identifier, otp) => {
  const res = await api.post('/auth/forgot-password/verify', {
    identifier,
    otp,
  });
  return res.data;
};

export const resetPasswordWithToken = async (payload) => {
  const res = await api.post('/auth/forgot-password/reset', payload);
  return res.data;
};

export const sendProfileOtp = async (identifier, contactType) => {
  const res = await api.post('/users/verify/send-otp', { identifier, contactType });
  return res.data;
};

export const confirmProfileOtp = async (identifier, otp, contactType) => {
  const res = await api.post('/users/verify/confirm-otp', {
    identifier,
    otp,
    contactType,
  });
  return res.data;
};

export const updateUserProfile = async (payload) => {
  const res = await api.put('/users/profile', payload);
  return res;
};

export const uploadUserProfileImage = async (file) => {
  if (!file) throw new Error('Choose a profile image first.');

  const presign = await api.post('/users/profile/image/presign', {
    filename: file.name,
    contentType: file.type,
    size: file.size,
  });
  const { uploadUrl, key } = presign.data?.data || {};

  if (!uploadUrl || !key) {
    throw new Error('Profile image upload could not be prepared.');
  }

  const uploadResponse = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type,
    },
    body: file,
  });

  if (!uploadResponse.ok) {
    throw new Error('Profile image upload failed.');
  }

  const saved = await api.put('/users/profile/image', { key });
  return saved.data?.data || null;
};

export const removeUserProfileImage = async () => {
  const res = await api.delete('/users/profile/image');
  return res.data?.data || null;
};

export const changePassword = async (currentPassword, newPassword) => {
  const res = await api.put('/users/profile/password', { currentPassword, newPassword });
  return res.data;
};

export const getTwoFactorStatus = async () => {
  const res = await api.get('/auth/2fa/status');
  return res.data?.security || null;
};

export const startTwoFactorEnrollment = async () => {
  const res = await api.post('/auth/2fa/enroll/start');
  return res.data;
};

export const enableTwoFactorEnrollment = async (code) => {
  const res = await api.post('/auth/2fa/enroll/verify', { code });
  return res.data;
};

export const disableTwoFactorEnrollment = async (payload) => {
  const res = await api.post('/auth/2fa/disable', payload);
  return res.data;
};

export const regenerateTwoFactorBackupCodes = async (payload) => {
  const res = await api.post('/auth/2fa/backup-codes/regenerate', payload);
  return res.data;
};

export const getSecurityActivity = async (limit = 20) => {
  const res = await api.get('/auth/security-activity', {
    params: { limit },
  });
  return res.data?.events || [];
};

export const getTrustedDevices = async () => {
  const res = await api.get('/auth/trusted-devices');
  return res.data?.devices || [];
};

export const removeTrustedDevice = async (deviceId) => {
  const res = await api.delete(`/auth/trusted-devices/${deviceId}`);
  return res.data;
};

// TOKEN HELPERS (same)
export const setAccessToken = (token) => {
  if (typeof window === 'undefined') return;

  if (token) localStorage.setItem('accessToken', token);
  else localStorage.removeItem('accessToken');
};

// GET PROFILE
export const getAdminProfile = async () => {
  const res = await api.get('/profile');
  return res.data.profile || res.data;
};

export const getUserProfile = async () => {
  try {
    const res = await api.get('/users/user-profile');

    return res.data?.data || null;
  } catch (err) {
    if (err?.response?.status !== 401) {
      console.error('getUserProfile error:', err);
    }
    throw err;
  }
};

export const getGoogleAuthUrl = async () => {
  const res = await api.get('/auth/google');
  return res.data;
};

export const getGoogleConnectionStatus = async () => {
  try {
    const res = await api.get('/auth/google/status');
    return res.data;
  } catch (err) {
    console.error('getGoogleConnectionStatus error:', err);
    return { success: false, connected: false };
  }
};

export const getOutlookAuthUrl = async () => {
  const res = await api.get('/auth/outlook');
  return res.data;
};

export const getOutlookConnectionStatus = async () => {
  try {
    const res = await api.get('/auth/outlook/status');
    return res.data;
  } catch (err) {
    console.error('getOutlookConnectionStatus error:', err);
    return { success: false, connected: false };
  }
};

export const syncOutlookCalendar = async () => {
  const res = await api.post('/auth/calendar/outlook/sync');
  return res.data;
};

export const getConnectedUsersStats = async () => {
  try {
    const res = await api.get('/auth/admin/google/stats');
    return res.data;
  } catch (err) {
    console.error('getConnectedUsersStats error:', err);
    return { success: false, data: { connectedUsersCount: 0 } };
  }
};

export const getConnectedUsersList = async (page = 1, limit = 20) => {
  try {
    const res = await api.get('/auth/admin/google/users', { params: { page, limit } });
    return res.data;
  } catch (err) {
    console.error('getConnectedUsersList error:', err);
    return { success: false, data: { list: [], pagination: {} } };
  }
};

export const verifyRazorpayPayment = async (payload) => {
  const res = await api.post('/payout/razorpay/verify', payload);
  return res.data;
};

// get admin kyc status
export const getKycConfigAndStatus = async () => {
  const res = await api.get('/kyc/admin/status');
  return res.data;
};

// get user kyc status
export const getUserKycStatus = async () => {
  const res = await api.get('/kyc/status');
  return res.data?.data || res.data;
};

function getUserKycDecision(user, config = {}) {
  const aadhaarOk = user?.kyc?.aadhaar?.ocr?.verified === true;
  const panOk = user?.kyc?.pan?.status === 'verified';
  const faceOk = !config.requireFaceMatch || user?.kyc?.faceMatch?.matched === true;

  if (!user?.kyc?.aadhaar) return 'not_submitted';
  if (!aadhaarOk || !panOk || !faceOk) return 'pending';
  return 'approved';
}

export const verifyPan = async (pan, name) => {
  const res = await api.post('/verification/pan', { pan, name });
  return res.data;
};

export const verifyGst = async (gstin) => {
  const res = await api.post('/verification/gst', { gstin });
  return res.data;
};

export const verifyCin = async (cin) => {
  const res = await api.post('/verification/cin', { cin });
  return res.data;
};

export const verifyAadhaarOcr = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post('/verification/aadhaar/ocr', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

export const verifyBank = async (account, ifsc) => {
  const bank_account = account;
  const res = await api.post('/verification/bank/sync', { bank_account, ifsc });
  return res.data;
};

export const getPresignUrl = async (filename, contentType, type) => {
  const res = await api.post('/kyc/presign', { filename, contentType, type });
  return res.data.data;
};

export const uploadToS3 = async (uploadUrl, file) => {
  await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type,
    },
    body: file,
  });
};

export const saveKycImage = async (key, type) => {
  const res = await api.post('/kyc/save', { key, type });
  return res.data;
};

export const verifyCompanyPan = async (pan, name) => {
  const res = await api.post('/verification/company-pan', { pan, name }); // Assuming same endpoint
  return res.data;
};

export const validateOffer = async (payload) => {
  const res = await api.post('/offers/validate', payload);
  return res.data;
};

export const getSpaceBookings = async (spaceId) => {
  const res = await api.get(`/payout/space/${spaceId}/bookings`);
  return res.data;
};

export const getMyBookings = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();

    const res = await api.get(`/payout/me/bookings?${query}`);
    
    return res.data;
  } catch (err) {
    console.error('getMyBookings error:', err);
    throw err;
  }
};

export const cancelMyBooking = async (bookingId, reason = '') => {
  try {
    const res = await api.post(`/payout/me/bookings/${bookingId}/cancel`, {
      reason,
    });

    return res.data;
  } catch (err) {
    console.error('cancelMyBooking error:', err);
    throw err;
  }
};

export const getMyBookingAccess = async (bookingId) => {
  const res = await api.get(`/security-access/my-bookings/${bookingId}`);
  return res.data;
};

export const regenerateMyBookingAccess = async (bookingId) => {
  const res = await api.post(`/security-access/my-bookings/${bookingId}/regenerate`);
  return res.data;
};

export const disconnectGoogleCalendar = async () => {
  const res = await api.delete('/auth/google');
  return res.data;
};

export const disconnectOutlookCalendar = async () => {
  const res = await api.delete('/auth/calendar/outlook/disconnect');
  return res.data;
};

export const getMyPendingReviews = async () => {
  const res = await api.get('/reviews/me/pending');
  return res.data;
};

export const dismissPendingReviewPrompt = async (bookingId, payload = {}) => {
  const res = await api.post(`/reviews/me/pending/${bookingId}/dismiss`, payload);
  return res.data;
};

export const submitWorkspaceReview = async ({ bookingId, rating, comment = '' }) => {
  const res = await api.post('/reviews', {
    bookingId,
    rating,
    comment,
  });
  return res.data;
};

export const getSpaceReviews = async (spaceId, params = {}) => {
  const res = await api.get(`/reviews/space/${spaceId}`, { params });
  return res.data;
};

export const createEnquiry = async (payload) => {
  try {
    const res = await api.post('/enquiries', {
      name: payload.name,
      email: payload.email,
      phoneNumber: payload.phoneNumber,
      companyName: payload.companyName || '',
      budget: payload.budget || '',
      details: payload.details || '',
      spaceId: payload.spaceId || null,
      resourceId: payload.resourceId || null,
      consultantId: payload.consultantId || null,
      listingId: payload.listingId || payload.spaceId || null,
      listingName: payload.listingName || '',
      listingSlug: payload.listingSlug || '',
      listingMode: payload.listingMode || '',
      addonId: payload.addonId || null,
      city: payload.city || '',
      product: payload.product || payload.productType || '',
      productType: payload.productType || payload.product || '',
      spaceType: payload.spaceType || '',
      pageType: payload.pageType || '',
      sourceUrl: payload.sourceUrl || '',
      leadSource: payload.leadSource || 'website',
      preferredContactMethod: payload.preferredContactMethod || 'any',
      teamSize: payload.teamSize || null,
      moveInDate: payload.moveInDate || null,
      utm: payload.utm || {},
      device: payload.device || {},
    });

    return res.data;
  } catch (error) {
    console.error('Create Enquiry Error:', error);

    // Clean error return
    return {
      success: false,
      message: error?.response?.data?.message || error.message || 'Something went wrong',
    };
  }
};

export async function getCities() { 
  try {
    const res = await api.get('/location/getCity');

    return res.data.data; // { popular: [], others: [] }
  } catch (err) {
    console.error('Failed to fetch cities', err);
    throw err;
  }
}

// ACCESS TOKEM
export const getAccessToken = () =>
  typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

// CLEAR ACCESS TOKEN
export const clearAccessToken = () => {
  if (typeof window === 'undefined') return;
  clearAuthStorage();
};
