export type ComplaintStatus = 'Submitted' | 'In Progress' | 'Resolved' | 'Rejected';

export type ComplaintCategory =
  | 'Electrical'
  | 'Plumbing'
  | 'Furniture'
  | 'Cleanliness'
  | 'Internet'
  | 'Other';

export const CATEGORIES: ComplaintCategory[] = [
  'Electrical',
  'Plumbing',
  'Furniture',
  'Cleanliness',
  'Internet',
  'Other',
];

export const STATUSES: ComplaintStatus[] = ['Submitted', 'In Progress', 'Resolved', 'Rejected'];

export interface Profile {
  id: string;
  full_name: string;
  role: 'student' | 'admin';
  created_at?: string;
}

export interface Complaint {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  location: string;
  status: ComplaintStatus;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
  profiles?: {
    full_name: string;
  } | null;
}

export interface CampusBuilding {
  name: string;
  mapQuery: string;
}

export const CAMPUS_BUILDINGS: CampusBuilding[] = [
  { name: 'Main Academic Block', mapQuery: 'Main Academic Block' },
  { name: 'Library', mapQuery: 'Central Library' },
  { name: 'Science Laboratories', mapQuery: 'Science Laboratory Building' },
  { name: 'Engineering Block', mapQuery: 'Engineering Building' },
  { name: 'Student Hostel A', mapQuery: 'Student Hostel' },
  { name: 'Student Hostel B', mapQuery: 'Student Hostel' },
  { name: 'Cafeteria', mapQuery: 'University Cafeteria' },
  { name: 'Sports Complex', mapQuery: 'University Sports Complex' },
  { name: 'Auditorium', mapQuery: 'University Auditorium' },
  { name: 'Administrative Office', mapQuery: 'University Administration Building' },
];

export function mapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    query + ' campus'
  )}`;
}

export function isComplaintStatus(value: string): value is ComplaintStatus {
  return STATUSES.includes(value as ComplaintStatus);
}

export function isComplaintCategory(value: string): value is ComplaintCategory {
  return CATEGORIES.includes(value as ComplaintCategory);
}
