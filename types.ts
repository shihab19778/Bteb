
export interface SubjectResult {
  code: string;
  grade: string;
  isReferred: boolean;
}

export interface SemesterResult {
  id: string;
  semester: string;
  examYear: string;
  gpa: number;
  subjects: SubjectResult[];
  status: 'Passed' | 'Referred';
  pdfUrl?: string;
}

export interface StudentData {
  roll: string;
  registration: string;
  name: string;
  department: string;
  results: SemesterResult[];
  cgpa: number;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  STUDENT = 'STUDENT'
}
