import { motion } from "framer-motion";
import { Link } from "react-router";
import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, Users, ArrowRight } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-700 p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="w-full max-w-lg"
      >
        <div className="text-center mb-8">
          <div className="mx-auto w-20 h-20 bg-white/20 backdrop-blur rounded-full flex items-center justify-center mb-6">
            <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Prefect Attendance
          </h1>
          <p className="text-blue-100 text-lg">
            School Prefect Attendance Tracking System
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link to="/student">
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Card className="border-0 shadow-xl hover:shadow-2xl transition-shadow cursor-pointer h-full">
                <CardContent className="p-6 text-center">
                  <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <GraduationCap className="w-7 h-7 text-blue-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 mb-1">
                    Student Site
                  </h2>
                  <p className="text-sm text-gray-500 mb-4">
                    Clock in for prefects
                  </p>
                  <div className="flex items-center justify-center text-blue-600 font-semibold text-sm">
                    Enter <ArrowRight className="w-4 h-4 ml-1" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </Link>

          <Link to="/teacher">
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Card className="border-0 shadow-xl hover:shadow-2xl transition-shadow cursor-pointer h-full">
                <CardContent className="p-6 text-center">
                  <div className="w-14 h-14 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="w-7 h-7 text-indigo-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 mb-1">
                    Teacher Site
                  </h2>
                  <p className="text-sm text-gray-500 mb-4">
                    View analytics dashboard
                  </p>
                  <div className="flex items-center justify-center text-indigo-600 font-semibold text-sm">
                    Enter <ArrowRight className="w-4 h-4 ml-1" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </Link>
        </div>

        <p className="text-center text-blue-200 text-sm mt-6">
          Choose your portal to continue
        </p>
      </motion.div>
    </div>
  );
}
