export type Grade = 10 | 11 | 12;
export type Semester = "HK1" | "HK2" | "CA_NAM";
export type Mode = "online" | "offline" | "hybrid";
export type RegStatus = "pending" | "approved" | "rejected" | "cancelled";
export type LoginMethod = "google" | "facebook" | "phone";

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  grade: Grade | null;
  school: string | null;
  parent_phone: string | null;
  email: string | null;
  avatar_url: string | null;
  login_method: LoginMethod | null;
  role: "student" | "admin";
  created_at: string;
}

export interface ClassRow {
  id: string;
  title: string;
  grade: Grade;
  school_year: string;
  semester: Semester;
  mode: Mode;
  days_of_week: number[];
  start_time: string;
  end_time: string;
  start_date: string | null;
  end_date: string | null;
  schedule_note: string | null;
  description: string | null;
  max_students: number;
  is_active: boolean;
  sort_order: number;
}

export interface ClassPrivate {
  class_id: string;
  meeting_link: string | null;
  meeting_id: string | null;
  meeting_pass: string | null;
  group_link: string | null;
  location: string | null;
  map_link: string | null;
  private_note: string | null;
}

export interface Registration {
  id: string;
  registration_code: string;
  student_id: string;
  class_id: string;
  status: RegStatus;
  student_note: string | null;
  admin_note: string | null;
  decided_at: string | null;
  sheet_synced: boolean;
  created_at: string;
  updated_at: string;
}

export interface RegistrationFull extends Registration {
  student: Profile;
  class: ClassRow;
}

export interface Session {
  id: string;
  class_id: string;
  session_no: number;
  session_date: string;
  start_time: string;
  end_time: string;
  is_makeup: boolean;
  is_cancelled: boolean;
  record_url: string | null;
  record_label: string | null;
  material_url: string | null;
  material_label: string | null;
  note: string | null;
}
