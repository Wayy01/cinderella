export type DayHours = { open: boolean; from: number; to: number };

export type BookingRules = {
  slotInterval: number;
  capacity: number;
  minLeadMinutes: number;
  maxDaysAhead: number;
  autoConfirm: boolean;
};

export type ContactInfo = {
  phone: string;
  email: string;
  street: string;
  zip: string;
  city: string;
  province: string;
  instagram: string;
  tiktok: string;
};

export type SalonSettings = {
  /** Index 0 is Monday. */
  hours: DayHours[];
  booking: BookingRules;
  contact: ContactInfo;
};

const day = (from: string, to: string): DayHours => {
  const [fh, fm] = from.split(":").map(Number);
  const [th, tm] = to.split(":").map(Number);
  return { open: true, from: fh * 60 + fm, to: th * 60 + tm };
};
const closed: DayHours = { open: false, from: 9 * 60, to: 18 * 60 };

export const DEFAULT_SETTINGS: SalonSettings = {
  hours: [
    closed,
    day("09:30", "18:30"),
    day("09:30", "18:30"),
    day("09:30", "18:30"),
    day("09:30", "18:30"),
    day("08:30", "17:30"),
    closed,
  ],
  booking: {
    slotInterval: 30,
    capacity: 1,
    minLeadMinutes: 120,
    maxDaysAhead: 60,
    autoConfirm: true,
  },
  contact: {
    phone: "+393296481941",
    email: "silvatafa01@gmail.com",
    street: "Via Alessandro La Marmora 60",
    zip: "25124",
    city: "Brescia",
    province: "BS",
    instagram: "silvatafa",
    tiktok: "cindorellastory",
  },
};

export const WEEKDAYS_IT = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"];

export function mapsUrl(contact: ContactInfo): string {
  const query = `Cinderella's Beauty Salon, ${contact.street}, ${contact.zip} ${contact.city}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
