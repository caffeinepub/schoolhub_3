import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Course,
  PaymentRecord,
  StudentFees,
  StudentProfile,
} from "../backend.d";
import { useActor } from "./useActor";

const STUDENT_ID = 1n;

export function useStudentData() {
  const { actor, isFetching } = useActor();
  return useQuery<[StudentProfile, Array<PaymentRecord>, StudentFees]>({
    queryKey: ["studentData", STUDENT_ID.toString()],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getProfileAddPaymentsAndFees(STUDENT_ID);
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

export function useStudentProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<StudentProfile>({
    queryKey: ["profile", STUDENT_ID.toString()],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getStudentProfile(STUDENT_ID);
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

export function useStudentFees() {
  const { actor, isFetching } = useActor();
  return useQuery<StudentFees>({
    queryKey: ["fees", STUDENT_ID.toString()],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getFees(STUDENT_ID);
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

export function useStudentCourses() {
  const { actor, isFetching } = useActor();
  return useQuery<Array<Course>>({
    queryKey: ["courses", STUDENT_ID.toString()],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getStudentCourses(STUDENT_ID);
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

export function useUpdateProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: StudentProfile) => {
      if (!actor) throw new Error("No actor");
      return actor.updateProfile(STUDENT_ID, profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["studentData"] });
    },
  });
}

export function useSeedData() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.seedSampleData();
    },
  });
}

export { STUDENT_ID };
