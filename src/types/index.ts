export type UserRole = 'admin' | 'teacher' | 'student';
export type UserStatus = 'pending' | 'approved' | 'rejected';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  fcmToken?: string;
  profilePic?: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  createdAt: string;
}

export interface Result {
  id: string;
  studentId: string;
  teacherId: string;
  subject: string;
  examType: string;
  marks: number;
  total: number;
  grade: string;
  date: string;
  createdAt: string;
}

export interface Routine {
  id: string;
  class: string;
  subject: string;
  day: string;
  startTime: string;
  endTime: string;
  teacherId: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  teacherId: string;
  class: string;
  status: 'active' | 'closed';
  createdAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  content: string;
  fileUrl?: string;
  status: 'submitted' | 'graded';
  grade?: string;
  feedback?: string;
  submittedAt: string;
}

export interface Attendance {
  id: string;
  date: string;
  class: string;
  teacherId: string;
  presentStudents: string[];
  createdAt: string;
}

export interface Message {
  id: string;
  fromId: string;
  toId: string;
  content: string;
  status: 'sent' | 'read';
  createdAt: string;
}

export interface Fee {
  id: string;
  studentId: string;
  amount: number;
  month: string;
  year: number;
  status: 'pending' | 'paid';
  paidAt?: string;
}
