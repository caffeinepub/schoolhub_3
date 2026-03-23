import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { CourseStatus } from "../backend.d";
import { useStudentCourses, useStudentData } from "../hooks/useQueries";

function formatAmount(amt: bigint) {
  return `$${(Number(amt) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
}

function formatDate(ts: bigint) {
  return new Date(Number(ts) * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function Dashboard() {
  const { data, isLoading } = useStudentData();
  const { data: courses, isLoading: coursesLoading } = useStudentCourses();

  const profile = data?.[0];
  const fees = data?.[2];
  const paymentHistory = data?.[1] ?? [];
  const lastPayment = paymentHistory[0];

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };
  const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Page heading */}
      <motion.div variants={item}>
        {isLoading ? (
          <Skeleton className="h-9 w-72" />
        ) : (
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back, {profile?.name ?? "Student"}!
          </h1>
        )}
      </motion.div>

      {/* Academic Info Banner */}
      <motion.div variants={item}>
        <div
          className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 rounded-xl text-sm font-medium"
          style={{ background: "oklch(0.93 0.03 210)" }}
        >
          <span className="text-primary">
            Academic Year: <strong>2023–2024</strong>
          </span>
          <span className="text-border">|</span>
          <span className="text-primary">
            Semester: <strong>Fall</strong>
          </span>
          <span className="text-border">|</span>
          <span className="text-primary">
            GPA: <strong>{profile ? "3.85" : "—"}</strong>
          </span>
          {profile && (
            <>
              <span className="text-border">|</span>
              <span className="text-primary">
                Program: <strong>{profile.program}</strong>
              </span>
            </>
          )}
        </div>
      </motion.div>

      {/* Two-column cards */}
      <motion.div
        variants={item}
        className="grid grid-cols-1 lg:grid-cols-2 gap-5"
      >
        {/* Profile Card */}
        <Card className="shadow-card border-border" data-ocid="profile.card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold">
              Student Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-16 rounded-full" />
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-56" />
              </div>
            ) : profile ? (
              <div className="flex gap-4">
                <Avatar className="w-16 h-16 flex-shrink-0">
                  <AvatarImage
                    src="/assets/generated/student-avatar.dim_200x200.jpg"
                    alt={profile.name}
                  />
                  <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                    {profile.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1.5">
                  <p className="font-bold text-lg text-foreground">
                    {profile.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    ID: {profile.studentId.toString()}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {profile.email}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {profile.program} &middot; Year {profile.year.toString()}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No profile found</p>
            )}
            <Link to="/profile">
              <Button
                className="mt-4 w-full bg-primary text-primary-foreground hover:bg-primary/90"
                size="sm"
                data-ocid="profile.primary_button"
              >
                View Full Profile
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Fee Status Card */}
        <Card className="shadow-card border-border" data-ocid="fees.card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold">Fee Status</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-40" />
              </div>
            ) : fees ? (
              <div className="space-y-3">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Outstanding Balance
                    </p>
                    <p className="text-2xl font-bold text-foreground">
                      {formatAmount(fees.totalOutstanding)}
                    </p>
                  </div>
                  <Badge
                    className="bg-warning-bg text-warning-text border-0 font-semibold"
                    data-ocid="fees.toggle"
                  >
                    Pending
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Due: {formatDate(fees.dueDate)}
                </p>
                {lastPayment && (
                  <p className="text-sm text-muted-foreground">
                    Last payment: {formatAmount(lastPayment.amount)} on{" "}
                    {formatDate(lastPayment.date)}
                  </p>
                )}
                <div className="text-xs text-muted-foreground space-y-1 pt-1 border-t border-border">
                  <div className="flex justify-between">
                    <span>Tuition</span>
                    <span>{formatAmount(fees.feeBreakdown.tuition)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Facilities</span>
                    <span>{formatAmount(fees.feeBreakdown.facilities)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Activity</span>
                    <span>{formatAmount(fees.feeBreakdown.activity)}</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No fee data found</p>
            )}
            <Link to="/fees">
              <Button
                className="mt-4 w-full bg-primary text-primary-foreground hover:bg-primary/90"
                size="sm"
                data-ocid="fees.primary_button"
              >
                Make Payment
              </Button>
            </Link>
          </CardContent>
        </Card>
      </motion.div>

      {/* Course Enrollment Card */}
      <motion.div variants={item}>
        <Card className="shadow-card border-border" data-ocid="courses.card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold">
              Course Enrollment
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {coursesLoading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : courses && courses.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="text-xs font-semibold">
                        Class
                      </TableHead>
                      <TableHead className="text-xs font-semibold">
                        Instructor
                      </TableHead>
                      <TableHead className="text-xs font-semibold">
                        Schedule
                      </TableHead>
                      <TableHead className="text-xs font-semibold">
                        Location
                      </TableHead>
                      <TableHead className="text-xs font-semibold">
                        Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {courses.map((course, idx) => (
                      <TableRow
                        key={course.code}
                        data-ocid={`courses.item.${idx + 1}`}
                      >
                        <TableCell>
                          <div>
                            <p className="font-semibold text-sm">
                              {course.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {course.code}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">
                          {course.instructor}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {course.schedule}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {course.location}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              course.status === CourseStatus.active
                                ? "bg-success/15 text-success border-0 font-medium"
                                : "bg-muted text-muted-foreground border-0 font-medium"
                            }
                          >
                            {course.status === CourseStatus.active
                              ? "Active"
                              : "Completed"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="p-6 text-center" data-ocid="courses.empty_state">
                <p className="text-muted-foreground text-sm">
                  No courses enrolled
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
