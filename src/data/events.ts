export type Event = {
  title: string;
  date: Date;
  location: string;
  link?: string;
};

export const events: Event[] = [
  {
    title: "Resident Rave",
    date: new Date("2025-05-10"),
    location: "Secret Location",
  },
];
