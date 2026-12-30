/** Search terms and their expected results on https://sauce-demo.myshopify.com/search. */

export const SEARCH_RESULTS = {
  jacket: [
    { name: 'Grey jacket', price: '£55.00', handle: 'grey-jacket' },
    { name: 'Noir jacket', price: '£60.00', handle: 'noir-jacket' },
  ],
} as const;

export const NO_MATCH_TERM = 'zzzz';
