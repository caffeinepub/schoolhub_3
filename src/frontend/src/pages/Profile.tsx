import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Pencil, Save, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { StudentProfile } from "../backend.d";
import { useStudentProfile, useUpdateProfile } from "../hooks/useQueries";

export function Profile() {
  const { data: profile, isLoading } = useStudentProfile();
  const updateProfile = useUpdateProfile();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<StudentProfile>>({});

  useEffect(() => {
    if (profile) setForm(profile);
  }, [profile]);

  const handleSave = async () => {
    if (!profile || !form.name) return;
    try {
      await updateProfile.mutateAsync({ ...profile, ...form });
      toast.success("Profile updated successfully");
      setEditing(false);
    } catch {
      toast.error("Failed to update profile");
    }
  };

  type EditableKey = "name" | "email" | "phone" | "program" | "advisor";
  const editableKeys: EditableKey[] = [
    "name",
    "email",
    "phone",
    "program",
    "advisor",
  ];

  const fieldLabels: Record<EditableKey | "year" | "studentId", string> = {
    name: "Full Name",
    email: "Email Address",
    phone: "Phone Number",
    program: "Program",
    advisor: "Academic Advisor",
    year: "Year",
    studentId: "Student ID",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Profile</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your personal information
          </p>
        </div>
        {!editing ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setEditing(true)}
            data-ocid="profile.edit_button"
            className="gap-2"
          >
            <Pencil className="w-3.5 h-3.5" /> Edit Profile
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setEditing(false);
                if (profile) setForm(profile);
              }}
              data-ocid="profile.cancel_button"
            >
              <X className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={updateProfile.isPending}
              data-ocid="profile.save_button"
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {updateProfile.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              Save
            </Button>
          </div>
        )}
      </div>

      <Card className="shadow-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-bold">
            Personal Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-16 w-16 rounded-full" />
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="w-20 h-20">
                  <AvatarImage
                    src="/assets/generated/student-avatar.dim_200x200.jpg"
                    alt={profile?.name}
                  />
                  <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                    {profile?.name?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-bold text-xl">{profile?.name}</p>
                  <p className="text-muted-foreground text-sm">
                    Student ID: {profile?.studentId.toString()}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {editableKeys.map((key) => (
                  <div key={key} className="space-y-1.5">
                    <Label
                      htmlFor={key}
                      className="text-xs text-muted-foreground font-medium uppercase tracking-wide"
                    >
                      {fieldLabels[key]}
                    </Label>
                    {editing ? (
                      <Input
                        id={key}
                        value={String(form[key] ?? "")}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, [key]: e.target.value }))
                        }
                        className="h-9"
                        data-ocid="profile.input"
                      />
                    ) : (
                      <p className="text-sm font-medium text-foreground">
                        {profile ? String(profile[key]) : "—"}
                      </p>
                    )}
                  </div>
                ))}
                {/* Read-only fields */}
                {(["year", "studentId"] as const).map((key) => (
                  <div key={key} className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                      {fieldLabels[key]}
                    </Label>
                    <p className="text-sm font-medium text-foreground">
                      {profile ? String(profile[key]) : "—"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
