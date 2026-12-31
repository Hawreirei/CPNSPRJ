/*
 * The year-end sale shown on the front page. public/harga.html repeats the deadline and the prices
 * (a unit test compares them). After the deadline both pages show the normal price again by themselves;
 * `plans.price` and the Lynk.id products are what buyers actually pay and are changed by hand.
 */
export const PROMO = {
  /** First moment after the sale: 3 January 2027, 23.59 WIB. */
  endsAt: '2027-01-04T00:00:00+07:00',
  label: 'Promo akhir tahun sampai 3 Januari 2027 pukul 23.59 WIB',
  monthly: 'Rp30.000',
  lifetime: 'Rp49.500',
};

export const promoActive = (now = Date.now()) => now < Date.parse(PROMO.endsAt);
