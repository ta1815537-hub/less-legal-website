export type PageRoute = 
  | 'home' 
  | 'articles' 
  | 'article-detail' 
  | 'tools' 
  | 'founder' 
  | 'about' 
  | 'contact' 
  | 'privacy' 
  | 'terms' 
  | 'refund' 
  | 'disclaimer' 
  | 'app-privacy' 
  | 'app-delete' 
  | 'app-delete-account'
  | 'aura-privacy'
  | 'aura-terms'
  | 'aura-delete-account'
  | 'download' 
  | 'premium' 
  | 'careers' 
  | 'join'
  | 'member-dashboard'
  | 'advice-chat'
  | 'author' 
  | 'features' 
  | 'admin';

export type AdviceTopic =
  | 'cyber_fraud'
  | 'digital_arrest'
  | 'loan_app'
  | 'consumer_rti'
  | 'app_pass';

export interface AdviceChatMessage {
  id: string;
  sender: 'user' | 'admin';
  senderName: string;
  text: string;
  createdAt: string;
}

export interface AdviceThread {
  ownerUid: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhotoUrl?: string;
  ownerPhone?: string;
  ownerState?: string;
  ownerCity?: string;
  preferredLang?: 'en' | 'hi' | 'bn';
  topic: AdviceTopic;
  status: 'open' | 'replied' | 'resolved';
  messages: AdviceChatMessage[];
  dailyDate: string;
  dailyCount: number;
  unreadByAdmin: boolean;
  userSatisfied?: boolean;
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string;
  resolvedBy?: string;
}

export interface AdviceImpactStats {
  totalMessages: number;
  usersAdvised: number;
  happyUsers: number;
  feedbackCount?: number;
  updatedAt?: string;
}

export interface VolunteerApplication {
  id: string;
  ticketId: string;
  fullName: string;
  mobile: string;
  email: string;
  city: string;
  state: string;
  roleCategory: 'law_student' | 'advocate' | 'social_worker' | 'para_legal' | 'citizen';
  experience?: string;
  motivation: string;
  availability: string;
  submittedAt: string;
  status: 'pending' | 'reviewed' | 'contacted' | 'approved';
  adminNotes?: string;
}

export interface MemberProfile {
  uid: string;
  memberCode: string;
  email: string;
  photoUrl?: string;
  fullName: string;
  state: string;
  age: number;
  education: string;
  interest: string;
  joiningReason: string;
  rewardPoints: number;
  completedTasksCount: number;
  seminarEligible: boolean;
  badges?: string[];
  status: 'active' | 'suspended';
  joinedAt: string;
  lastLoginAt: string;
  updatedAt: string;
}

export interface MemberTask {
  id: string;
  title: string;
  description: string;
  category: string;
  targetType: 'all' | 'specific';
  targetUid?: string;
  targetMemberName?: string;
  rewardPoints: number;
  rewardLabel: string;
  seminarPerk: string;
  dueDate?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface MemberTaskSubmission {
  id: string;
  taskId: string;
  taskTitle: string;
  memberUid: string;
  memberName: string;
  memberEmail: string;
  memberCode: string;
  rewardPoints: number;
  rewardLabel: string;
  submissionNote: string;
  proofUrl?: string;
  status: 'submitted' | 'approved' | 'rejected';
  adminNote?: string;
  submittedAt: string;
  reviewedAt?: string;
}

export type ArticleStatus = 'draft' | 'published' | 'archived';

export type ArticleCategory =
  | 'Digital Safety'
  | 'Cyber Defense'
  | 'Cyber Law'
  | 'Legal Awareness'
  | 'Banking Law'
  | 'Consumer Protection'
  | 'Statutory Rights'
  | 'App Guides'
  | 'Privacy & Tools'
  | string;

export interface ArticleAuthor {
  id: string;
  name: string;
  role: string;
  image?: string;
  bio: string;
  slug: string;
  email?: string;
}

export interface ArticleSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: ArticleCategory;
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  readingTime?: string;
  featuredImage?: string;
  tags?: string[];
  isFeatured?: boolean;
  status?: ArticleStatus;
  isPublished?: boolean;
  authorId?: string;
  authorName?: string;
  authorRole?: string;
  authorImage?: string;
  authorBio?: string;
  authorSlug?: string;
  viewCount?: number;
  uniqueViewCount?: number;
  usefulYesCount?: number;
  usefulNoCount?: number;
}

export interface Article extends ArticleSummary {
  content: string;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
  updatedBy?: string;
}

export type ToolCategory =
  | 'pdf'
  | 'image'
  | 'text'
  | 'calculators'
  | 'qr-digital'
  | 'productivity'
  | 'legal'
  | 'calc'
  | 'security'
  | 'privacy'
  | 'utility'
  | 'all';

export interface ToolFaqItem {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  id: string;
  name: string;
  nameHi?: string;
  nameBn?: string;
  slug: string;
  category: ToolCategory;
  categoryLabel?: string;
  categoryLabelHi?: string;
  categoryLabelBn?: string;
  description: string;
  descriptionHi?: string;
  descriptionBn?: string;
  tags: string[];
  isNew?: boolean;
  isPopular?: boolean;
  iconName?: string;
  privacyNote?: string;
  privacyNoteBn?: string;
  privacyMode?: string;
  seoTitle?: string;
  seoDescription?: string;
  faq?: ToolFaqItem[];
  relatedSlugs?: string[];
  cta?: string;
}

export interface DigitalProduct {
  id: string;
  title: string;
  category: string;
  description: string;
  format: string;
  fileSize: string;
  price: number;
  priceFormatted: string;
  isPopular?: boolean;
  features: string[];
  sampleItems: string[];
  downloadUrl?: string;
}

export interface AffiliateResource {
  id: string;
  title: string;
  category: string;
  description: string;
  benefit: string;
  url: string;
  badge?: string;
  disclosure: string;
}

export interface ProfessionalListing {
  id: string;
  name: string;
  category: string;
  title: string;
  serviceArea: string;
  experienceYears: number;
  description: string;
  isVerified: boolean;
  isFeatured?: boolean;
  rating: number;
  reviewCount: number;
  skills: string[];
  contactEmail?: string;
  contactPhone?: string;
  website?: string;
  status: 'active' | 'pending' | 'inactive';
}

export interface ActivatedMembership {
  planId: string;
  planCode: string;
  planName?: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  amount: number;
  currency: string;
  userEmail?: string;
  userId?: string;
  userPhone?: string;
  paymentMethod?: string;
  activatedAt: string;
  expiryDate: string;
  status: 'ACTIVE' | 'EXPIRED' | 'PENDING';
  firestoreDocId?: string;
}

export interface RazorpayOrderResponse {
  ok: boolean;
  order_id: string;
  key_id: string;
  amount: number;
  currency: string;
  plan_id?: string;
  plan_name?: string;
  error?: string;
}

export interface RazorpayVerificationResponse {
  ok: boolean;
  verified: boolean;
  membership?: ActivatedMembership;
  error?: string;
}
