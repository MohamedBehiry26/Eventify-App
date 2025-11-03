export interface AppUser {
  name: string;
}

export interface Category {
  name: string;
}

export interface Event {
  id: number;
  title: string;
  description: string;
  event_date: string;
  location: string;
  users: AppUser;
  categories: Category;
  organizer_id: string;
}
