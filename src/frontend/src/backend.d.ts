import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Course {
    status: CourseStatus;
    credits: bigint;
    instructor: string;
    code: string;
    name: CourseName;
    schedule: string;
    location: string;
}
export interface StudentProfile {
    studentId: StudentId;
    name: string;
    year: bigint;
    email: string;
    enrollmentDate: bigint;
    phone: string;
    program: string;
    advisor: string;
}
export interface FeeBreakdown {
    tuition: Amount;
    facilities: Amount;
    activity: Amount;
}
export interface PaymentRecord {
    date: bigint;
    amount: Amount;
}
export type CourseName = string;
export type StudentId = bigint;
export type Amount = bigint;
export interface StudentFees {
    paymentHistory: Array<PaymentRecord>;
    dueDate: bigint;
    totalOutstanding: Amount;
    feeBreakdown: FeeBreakdown;
}
export enum CourseStatus {
    active = "active",
    completed = "completed"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllCoursesByStudentId(studentId: StudentId): Promise<Array<Course>>;
    getAllStudentFeesSortedByTuition(): Promise<Array<StudentFees>>;
    getAllStudentProfiles(): Promise<Array<StudentProfile>>;
    getCallerUserRole(): Promise<UserRole>;
    getFees(studentId: StudentId): Promise<StudentFees>;
    getPaymentHistory(studentId: StudentId): Promise<Array<PaymentRecord>>;
    getProfileAddPaymentsAndFees(studentId: StudentId): Promise<[StudentProfile, Array<PaymentRecord>, StudentFees]>;
    getStudentCourses(studentId: StudentId): Promise<Array<Course>>;
    getStudentProfile(studentId: StudentId): Promise<StudentProfile>;
    isCallerAdmin(): Promise<boolean>;
    seedSampleData(): Promise<void>;
    updateProfile(studentId: StudentId, profile: StudentProfile): Promise<void>;
}
