/** Test data for the About Us page (/pages/about-us). The footer repeats `text` on every page. */
export const ABOUT_US = {
  title: 'About Us – Sauce Demo',
  breadcrumb: 'Home — About Us',
  text:
    'This is a demo site created for Sauce, an awesome new way to make your Shopify site social. ' +
    'Sauce allows you to let customers to share what they purchase to their friends, ' +
    'and see what their friends have purchased or "wanted" on your store.',
  /** The site omits the trailing slash; both forms are the same URL. */
  sauceUrl: /^http:\/\/sauceapp\.io\/?$/,
} as const;
