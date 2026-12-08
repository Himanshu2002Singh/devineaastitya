// Money is kept in paise inside the server and sent to the browser in rupees.
export const toRupees = paise => (paise == null ? null : Number(paise) / 100);
export const toPaise = rupees => Math.round(Number(rupees) * 100);
