import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import LoginForm from "@/components/LoginForm";
import { usePasskeyAuth } from "@/hooks/usePasskeyAuth";
import { clockIn } from "@/lib/gasApi";
import {
  STUDENT_AUTH_KEY,
  STATUS_COLORS,
} from "@/config";
import {
  LogOut,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  GraduationCap,
  ArrowLeft,
  Shield,
} from "lucide-react";

// ============================================
// STUDENT CLOCK-IN PAGE
// ============================================
function ClockInPage({ onLogout }: { onLogout: () => void }) {
  const [name, setName] = useState("");
  const [ic, setIc] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{
    message: string;
    time: string;
    status: string;
    problem: boolean;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(null);

    if (!name.trim() || !ic.trim()) {
      setError("Please fill in all fields");
      return;
    }
    if (ic.length !== 4) {
      setError("IC must be 4 digits");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await clockIn(name.trim(), ic);
      if (result.success) {
        setSuccess({
          message: result.message || "Attendance recorded!",
          time: result.time || "",
          status: result.status || "",
          problem: result.problem || false,
        });
        setName("");
        setIc("");
        setTimeout(() => setSuccess(null), 5000);
      } else {
        setError(result.error || "Clock-in failed");
      }
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleIcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIc(e.target.value.replace(/[^0-9]/g, "").slice(0, 4));
  };

  const getStatusBadge = (status: string) => {
    const colorClass =
      STATUS_COLORS[status as keyof typeof STATUS_COLORS] ||
      "text-gray-600 bg-gray-100";
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${colorClass}`}>
        {status}
      </span>
    );
  };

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
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-500" />
            </Link>
            <GraduationCap className="w-5 h-5 text-blue-600" />
            <h1 className="text-base font-bold text-gray-900">
              Prefect Clock-In
            </h1>
          </div>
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
      </motion.header>

      {/* Main Content */}
      <main className="max-w-lg mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="shadow-lg border-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                Clock In
              </CardTitle>
              <p className="text-sm text-gray-500">
                Enter your details to record attendance
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <AnimatePresence mode="wait">
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-red-50 text-red-600 text-sm p-3 rounded-lg flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      {error}
                    </motion.div>
                  )}
                  {success && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-3"
                    >
                      <div className="bg-green-50 text-green-700 text-sm p-3 rounded-lg flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium">
                            {success.message}
                          </p>
                        </div>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">Time</span>
                          <span className="font-semibold text-gray-900">
                            {success.time}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">Status</span>
                          {getStatusBadge(success.status)}
                        </div>
                      </div>
                      {success.problem && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg flex items-start gap-2"
                        >
                          <Shield className="w-4 h-4 flex-shrink-0 mt-0.5" />
                          <p>
                            <strong>Warning:</strong> You have been marked as a
                            problem prefect (3+ late-serious this week)
                          </p>
                        </motion.div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1.5 block">
                      Full Name
                    </label>
                    <Input
                      placeholder="e.g., John Tan"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-12"
                      autoComplete="off"
                      disabled={isSubmitting}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1.5 block">
                      Last 4 Digits of IC
                    </label>
                    <Input
                      placeholder="e.g., 1234"
                      value={ic}
                      onChange={handleIcChange}
                      maxLength={4}
                      className="h-12"
                      autoComplete="off"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Clock In"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 bg-white rounded-xl p-4 shadow-sm border border-gray-100"
        >
          <h3 className="text-sm font-semibold text-gray-700 mb-2">
            Attendance Rules
          </h3>
          <div className="space-y-1.5 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              On Time: Arrive by 07:15
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-orange-500" />
              Late: Arrive between 07:16 - 07:30
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              Late-Serious: Arrive after 07:30
            </div>
          </div>
        </motion.div>
      </main>
    </motion.div>
  );
}

// ============================================
// STUDENT SITE WRAPPER
// ============================================
export default function Student() {
  const { isAuthenticated, isLoading, login, logout } =
    usePasskeyAuth(STUDENT_AUTH_KEY);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <LoginForm
        title="Student Portal"
        subtitle="Enter passkey to access clock-in"
        onLogin={login}
      />
    );
  }

  return <ClockInPage onLogout={logout} />;
}
