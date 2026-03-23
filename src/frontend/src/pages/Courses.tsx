import { Badge } from "@/components/ui/badge";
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
import { BookOpen, Clock, MapPin, User } from "lucide-react";
import { motion } from "motion/react";
import { CourseStatus } from "../backend.d";
import { useStudentCourses } from "../hooks/useQueries";

export function Courses() {
  const { data: courses, isLoading } = useStudentCourses();

  const activeCourses =
    courses?.filter((c) => c.status === CourseStatus.active) ?? [];
  const completedCourses =
    courses?.filter((c) => c.status === CourseStatus.completed) ?? [];

  const stats = [
    { label: "Total Enrolled", value: courses?.length ?? 0 },
    { label: "Active", value: activeCourses.length },
    { label: "Completed", value: completedCourses.length },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold text-foreground">Courses</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Your enrolled and completed courses
        </p>
      </div>

      {/* Stats */}
      {!isLoading && courses && (
        <div className="grid grid-cols-3 gap-4">
          {stats.map((stat, i) => (
            <Card
              key={stat.label}
              className="shadow-card text-center py-4"
              data-ocid={`courses.item.${i + 1}`}
            >
              <p className="text-2xl font-bold text-primary">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {stat.label}
              </p>
            </Card>
          ))}
        </div>
      )}

      <Card className="shadow-card" data-ocid="courses.table">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary" />
            All Courses
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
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
                      Credits
                    </TableHead>
                    <TableHead className="text-xs font-semibold">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" /> Instructor
                      </span>
                    </TableHead>
                    <TableHead className="text-xs font-semibold">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Schedule
                      </span>
                    </TableHead>
                    <TableHead className="text-xs font-semibold">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Location
                      </span>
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
                      data-ocid={`courses.row.${idx + 1}` as any}
                    >
                      <TableCell>
                        <div>
                          <p className="font-semibold text-sm">{course.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {course.code}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm font-medium">
                        {course.credits.toString()}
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
                              ? "bg-success/15 text-success border-0"
                              : "bg-muted text-muted-foreground border-0"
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
            <div className="p-10 text-center" data-ocid="courses.empty_state">
              <BookOpen className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No courses found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
