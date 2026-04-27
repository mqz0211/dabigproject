import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import LoginForm from "@/components/LoginForm";
import { usePasskeyAuth } from "@/hooks/usePasskeyAuth";
import { getAnalytics } from "@/lib/gasApi";
import { TEACHER_AUTH_KEY, STATUS_COLORS } from "@/config";
import {
  LogOut,
  Users,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Shield,
  RefreshCw,
  BarChart3,
} from "lucide-react";

// ============================================
// STAT CARD COMPONENT
// ============================================
function StatCard({
  label,
  value,
  icon: Icon,
  color,
  bgColor,
  delay,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
    >
      <Card className="overflow-hidden border-0 shadow-md">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                {label}
              </p>
              <motion.p
                className={`text-3xl sm:text-4xl font-bold mt-1 ${color}`}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: delay + 0.2 }}
              >
                {value}
              </motion.p>
            </div>
            <div className={`p-3 rounded-xl ${bgColor}`}>
              <Icon className={`w-6 h-6 ${color}`} />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ============================================
// LATE PREFECTS LIST
// ============================================
function LatePrefectsList({
  items,
}: {
  items: { name: string; time: string; status: string }[];
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
    >
      <Card className="h-full border-0 shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            Late Prefects Today
          </CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <CheckCircle className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No late prefects today!</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {items.map((item, index) => (
                <motion.div
                  key={`${item.name}-${index}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.6 + index * 0.05 }}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-500">{item.time}</p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded text-xs font-semibold ${
                      item.status === "Late-Serious"
                        ? STATUS_COLORS["Late-Serious"]
                        : STATUS_COLORS["Late"]
                    }`}
                  >
                    {item.status}
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ============================================
// PROBLEM PREFECTS LIST
// ============================================
function ProblemPrefectsList({
  items,
}: {
  items: { name: string; count: number }[];
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.6 }}
    >
      <Card className="h-full border-0 shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="w-5 h-5 text-red-500" />
            Problem Prefects (This Week)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <CheckCircle className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No problem prefects!</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {items.map((item, index) => (
                <motion.div
                  key={`${item.name}-${index}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.7 + index * 0.05 }}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {item.count} late-serious this week
                    </p>
                  </div>
                  <span className="px-2 py-1 rounded text-xs font-semibold bg-red-100 text-red-600">
                    Problem
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ============================================
// TEACHER DASHBOARD
// ============================================
function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [analytics, setAnalytics] = useState<{
    totalToday: number;
    onTime: number;
    late: number;
    lateSerious: number;
    lateList: { name: string; time: string; status: string }[];
    problemList: { name: string; count: number }[];
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await getAnalytics();
      if (data.success) {
        setAnalytics({
          totalToday: data.totalToday || 0,
          onTime: data.onTime || 0,
          late: data.late || 0,
          lateSerious: data.lateSerious || 0,
          lateList: data.lateList || [],
          problemList: data.problemList || [],
        });
        setLastUpdated(new Date());
      } else {
        setError(data.error || "Failed to load analytics");
      }
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchAnalytics, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gray-50"
    >
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white border-b shadow-sm sticky top-0 z-50"
      >
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-500" />
            </Link>
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            <h1 className="text-base font-bold text-gray-900">
              Teacher Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchAnalytics}
              className="flex items-center gap-1.5 text-gray-500"
              disabled={isLoading}
            >
              <RefreshCw
                className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
              />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className="flex items-center gap-1.5 text-gray-500"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            Today&apos;s Analytics
          </h2>
          {lastUpdated && (
            <p className="text-xs text-gray-400">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>

        <AnimatePresence mode="wait">
          {isLoading && !analytics ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex justify-center py-16"
            >
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-12 bg-white rounded-xl shadow-sm"
            >
              <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchAnalytics}
                className="mt-4"
              >
                Retry
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  label="Total Today"
                  value={analytics!.totalToday}
                  icon={Users}
                  color="text-blue-600"
                  bgColor="bg-blue-100"
                  delay={0.1}
                />
                <StatCard
                  label="On Time"
                  value={analytics!.onTime}
                  icon={CheckCircle}
                  color="text-emerald-600"
                  bgColor="bg-emerald-100"
                  delay={0.2}
                />
                <StatCard
                  label="Late"
                  value={analytics!.late}
                  icon={AlertTriangle}
                  color="text-orange-600"
                  bgColor="bg-orange-100"
                  delay={0.3}
                />
                <StatCard
                  label="Late Serious"
                  value={analytics!.lateSerious}
                  icon={AlertCircle}
                  color="text-red-600"
                  bgColor="bg-red-100"
                  delay={0.4}
                />
              </div>

              {/* Lists Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <LatePrefectsList items={analytics!.lateList} />
                <ProblemPrefectsList items={analytics!.problemList} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </motion.div>
  );
}

// ============================================
// TEACHER SITE WRAPPER
// ============================================
export default function Teacher() {
  const { isAuthenticated, isLoading, login, logout } =
    usePasskeyAuth(TEACHER_AUTH_KEY);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <LoginForm
        title="Teacher Portal"
        subtitle="Enter passkey to access dashboard"
        onLogin={login}
      />
    );
  }

  return <Dashboard onLogout={logout} />;
}
