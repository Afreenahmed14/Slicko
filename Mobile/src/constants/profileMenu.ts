import type { Icon } from 'phosphor-react-native';
import {
  Bank, BellSimple, CalendarCheck, ClockCounterClockwise, FileText, Devices, Heart, Lock, MapPin, Question, Receipt,
  ShareFat, Star, Translate, UserCircle, UsersThree, CreditCard,
} from 'phosphor-react-native';

export type ProfileMenuItem = { slug: string; label: string; sub?: string; icon: Icon; /** Opens this route instead of /profile/<slug>. */ href?: string };
export type ProfileMenuGroup = { id: string; title: string; /** Needs a signed-in customer. */ authOnly: boolean; items: ProfileMenuItem[] };

/** Sections and their order follow the Profile requirements (below the four boxes). */
export const PROFILE_MENU: ProfileMenuGroup[] = [
  {
    id: 'settings', title: 'Profile Settings', authOnly: true,
    items: [
      { slug: 'edit-profile', label: 'Edit Profile', icon: UserCircle },
      { slug: 'saved-addresses', label: 'Saved Address', icon: MapPin },
      { slug: 'change-language', label: 'Change Language', icon: Translate },
      { slug: 'notification-settings', label: 'Notification Settings', icon: BellSimple },
    ],
  },
  {
    id: 'activity', title: 'My Activity', authOnly: true,
    items: [
      { slug: 'wishlisted-products', label: 'Wishlisted Products', icon: Heart, href: '/wishlist' },
      { slug: 'shared-products', label: 'Shared Products', icon: ShareFat },
      { slug: 'recently-viewed', label: 'Recently Viewed', icon: ClockCounterClockwise },
      { slug: 'ratings-reviews', label: 'Ratings & Reviews', icon: Star },
    ],
  },
  {
    id: 'payments', title: 'My Payments', authOnly: true,
    items: [
      { slug: 'slicko-paylater', label: 'SLICKO PayLater', sub: 'Buy now, pay later', icon: CalendarCheck },
      { slug: 'saved-payment-methods', label: 'Bank & UPI Details', sub: 'Saved payment methods', icon: Bank },
      { slug: 'payments-refunds', label: 'Payments & Refunds', icon: Receipt },
      { slug: 'invite-and-earn', label: 'Invite Friends & Earn', icon: UsersThree },
    ],
  },
  {
    id: 'privacy', title: 'Privacy & Security', authOnly: true,
    items: [
      { slug: 'privacy-center', label: 'Privacy Center', icon: Lock },
      { slug: 'manage-devices', label: 'Manage Devices', icon: Devices },
    ],
  },
  {
    id: 'help', title: 'FAQs & Terms', authOnly: false,
    items: [
      { slug: 'faqs', label: 'FAQs', icon: Question },
      { slug: 'policies-licenses', label: 'Policies & Licenses', icon: FileText },
    ],
  },
];

export const hrefFor = (i: ProfileMenuItem) => i.href ?? `/profile/${i.slug}`;
