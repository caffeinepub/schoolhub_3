import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Link,
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  useRouterState,
} from "@tanstack/react-router";
import {
  BarChart2,
  Bell,
  BookOpen,
  CalendarCheck,
  ChevronDown,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  Settings,
  User,
} from "lucide-react";
import { useEffect } from "react";
import { useActor } from "./hooks/useActor";
import { useStudentData } from "./hooks/useQueries";
import { Courses } from "./pages/Courses";
import { Dashboard } from "./pages/Dashboard";
import { Fees } from "./pages/Fees";
import { PlaceholderPage } from "./pages/Placeholder";
import { Profile } from "./pages/Profile";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 2, refetchOnWindowFocus: false },
  },
});

function SeedOnMount() {
  const { actor, isFetching } = useActor();
  useEffect(() => {
    if (!actor || isFetching) return;
    actor.seedSampleData().catch(() => {
      // seed may fail if data already exists
    });
  }, [actor, isFetching]);
  return null;
}

// Root route with layout
const rootRoute = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  const { data } = useStudentData();
  const profile = data?.[0];
  const today = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", to: "/" },
    { icon: User, label: "My Profile", to: "/profile" },
    { icon: BookOpen, label: "Courses", to: "/courses" },
    { icon: CreditCard, label: "Fees & Payments", to: "/fees" },
    { icon: BarChart2, label: "Grades", to: "/grades" },
    { icon: CalendarCheck, label: "Attendance", to: "/attendance" },
    { icon: Settings, label: "Settings", to: "/settings" },
  ];

  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside
        className="fixed left-0 top-0 h-screen w-64 flex flex-col z-30"
        style={{
          background:
            "linear-gradient(180deg, oklch(0.28 0.07 210) 0%, oklch(0.32 0.09 210) 100%)",
        }}
      >
        <div className="flex items-center gap-3 px-6 py-6 border-b border-sidebar-border">
          <div className="w-9 h-9 rounded-xl bg-sidebar-primary flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          <span className="text-sidebar-foreground font-bold text-xl tracking-tight">
            SchoolHub
          </span>
        </div>
        <nav className="flex-1 px-3 py-5 space-y-1" data-ocid="nav.panel">
          {navItems.map(({ icon: Icon, label, to }) => {
            const isActive =
              to === "/" ? currentPath === "/" : currentPath.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                data-ocid="nav.link"
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/75 hover:text-sidebar-foreground hover:bg-white/10"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="px-6 py-4 border-t border-sidebar-border">
          <p className="text-sidebar-foreground/40 text-xs">
            &copy; {new Date().getFullYear()}. Built with{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noreferrer"
              className="underline opacity-70 hover:opacity-100"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col ml-64 overflow-hidden">
        {/* Header */}
        <header className="h-14 flex items-center justify-between px-6 border-b border-border bg-card flex-shrink-0">
          <span className="text-sm text-muted-foreground font-medium">
            {today}
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted transition-colors relative"
              data-ocid="header.button"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4 text-muted-foreground" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
            </button>
            <div
              className="flex items-center gap-2 cursor-pointer"
              data-ocid="header.toggle"
            >
              <Avatar className="w-8 h-8">
                <AvatarImage
                  src="/assets/generated/student-avatar.dim_200x200.jpg"
                  alt="Student"
                />
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                  {profile?.name?.charAt(0) ?? "S"}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-foreground leading-tight">
                  {profile?.name ?? "Student"}
                </p>
                <p className="text-xs text-muted-foreground">Student</p>
              </div>
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-background p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// Routes
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Dashboard,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: Profile,
});

const coursesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/courses",
  component: Courses,
});

const feesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/fees",
  component: Fees,
});

const gradesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/grades",
  component: () => <PlaceholderPage title="Grades" />,
});

const attendanceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/attendance",
  component: () => <PlaceholderPage title="Attendance" />,
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings",
  component: () => <PlaceholderPage title="Settings" />,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  profileRoute,
  coursesRoute,
  feesRoute,
  gradesRoute,
  attendanceRoute,
  settingsRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SeedOnMount />
      <RouterProvider router={router} />
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
