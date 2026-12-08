// The main navigation, as on the original site. A `category` entry opens a dropdown of that category's
// sub-categories (loaded from the API, so new categories appear without editing this file).
export const MAIN_MENU = [
  { label: 'About Us', to: '/about-us', children: [
    { label: 'About Us', to: '/about-us' },
    { label: 'About Rudraksha', to: '/about-rudraksha' },
    { label: 'Rudraksha – the Way of Life', to: '/rudraksha-the-way-of-life' },
    { label: 'Rudraksha Energisation', to: '/rudraksha-energisation' },
    { label: 'Rudraksha Naturo Remedies', to: '/rudraksha-naturo-remedies' },
    { label: 'Gallery', to: '/gallery' },
  ] },
  { label: 'Rudraksha', category: 'rudraksha' },
  { label: 'Gems', category: 'gems' },
  { label: 'Crystal – WoW', category: 'crystals' },
  { label: 'Spiritual Connect', category: 'spiritual-connect' },
  { label: 'Vastu', category: 'vastu' },
  { label: 'Contact Us', to: '/contact-us', children: [
    { label: 'Contact Us', to: '/contact-us' },
    { label: 'Testimonials', to: '/testimonials' },
  ] },
  { label: 'Do’s & Don’ts', to: '/dos-donts' },
  { label: 'Blogs', to: '/blogs' },
];

export const FOOTER_LINKS = {
  'Quick Links': [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    { label: 'My Account', to: '/my-account' },
    { label: 'Wishlist', to: '/wishlist' },
    { label: 'Blogs', to: '/blogs' },
    { label: 'Gallery', to: '/gallery' },
  ],
  'Shop by Category': [
    { label: 'Rudraksha', to: '/product-category/rudraksha' },
    { label: 'Gems', to: '/product-category/gems' },
    { label: 'Crystals', to: '/product-category/crystals' },
    { label: 'Spiritual Connect', to: '/product-category/spiritual-connect' },
    { label: 'Vastu', to: '/product-category/vastu' },
  ],
  Legal: [
    { label: 'Privacy Policy', to: '/privacy-policy' },
    { label: 'Return & Refund', to: '/return-refund' },
    { label: 'Shipping Policy', to: '/shipping-policy' },
    { label: 'Terms & Conditions', to: '/terms-conditions' },
  ],
  'Knowledge Base': [
    { label: 'About Rudraksha', to: '/about-rudraksha' },
    { label: 'Ratna Sansaar', to: '/ratna-sansaar' },
    { label: 'The Crystal', to: '/the-crystal' },
    { label: 'About Vastu', to: '/about-vastu' },
    { label: 'About Shaligram', to: '/about-shaligram' },
    { label: 'Do’s & Don’ts', to: '/dos-donts' },
  ],
};
