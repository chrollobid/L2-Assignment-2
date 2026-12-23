export const USER_Role = {
  attendee: "attendee",
  organizer: "organizer",
} as const;

export type Role = (typeof USER_Role)[keyof typeof USER_Role];
