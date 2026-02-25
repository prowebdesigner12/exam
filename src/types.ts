export interface Class {
  id: number;
  name: string;
}

export interface Exam {
  id: number;
  class_id: number;
  class_name?: string;
  title: string;
  description: string;
  duration_minutes: number;
  is_active: number;
  attempted?: number;
}

export interface Question {
  id: number;
  exam_id: number;
  question_text: string;
  question_image: string | null;
  option_a: string;
  option_a_image: string | null;
  option_b: string;
  option_b_image: string | null;
  option_c: string;
  option_c_image: string | null;
  option_d: string;
  option_d_image: string | null;
  correct_option: string;
}

export interface Student {
  id: number;
  name: string;
  mobile: string;
  class_id: number;
  class_name?: string;
}

export interface Result {
  id: number;
  student_id: number;
  student_name: string;
  student_mobile: string;
  exam_id: number;
  exam_title: string;
  class_name: string;
  score: number;
  total_questions: number;
  percentage: number;
  completed_at: string;
}
