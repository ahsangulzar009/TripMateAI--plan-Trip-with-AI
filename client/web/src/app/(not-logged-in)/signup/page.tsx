
"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiResponse } from "@/lib/ApiResponse";
import { tripApi } from "@/lib/tripApiCall";
import { useAuth } from "@/hooks/AuthProvider";
import { ArrowRight, Map, Plane, Sparkles, WalletCards } from "lucide-react";
import Image from "next/image";
import { motion } from "motion/react"

type SignupUser = {
  user: {
    id: string;
    name: string;
    email: string;
    role: "ADMIN" | "USER";
  };
};

type SignupState = ApiResponse<SignupUser>;

async function signupAction(
  _prevState: SignupState,
  formData: FormData
): Promise<SignupState> {
  const name = String(formData.get("name"));
  const email = String(formData.get("email"));
  const password = String(formData.get("password"));

  const result = await tripApi.signup({
    payload: { name, email, password },
  });

  if (!result.data?.success) {
    return result;
  }

  return {
    success: result.data.success,
    user: result.data.user,
  };
}

const initialState: SignupState = {
  success: false,
  message: "",
};

const SignUpPage = () => {
  const router = useRouter();
  const { refreshUser } = useAuth()
  const [state, formAction, isPending] = useActionState(
    signupAction,
    initialState
  );

  useEffect(() => {
    if (state.success) {
      refreshUser()
      router.replace("/");
    }
  }, [state.success]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);


  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f1f5fc] px-4 py-2">
      <motion.div
        className="absolute left-0 top-[12%] flex -translate-y-1/2 items-center"
        initial={{ x: "-20vw" }}
        animate={{ x: "110vw", y: [0, -25, 0, 25, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
      >
        <div className="h-px w-32 bg-linear-to-r from-transparent to-primary" />
        <Plane className="h-9 w-9 rotate-45 text-primary" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md"
      >

        <Card className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white/80 shadow-sm">

          <CardContent className="space-y-4 px-6 sm:px-8">

            {/* Logo */}
            <motion.div
              className="flex justify-center"
              animate={{ y: [0, -8, 0] }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Image
                src="/icon.png"
                alt="Tripp.AI Logo"
                width={48}
                height={48}
                priority
                className="rounded-xl"
              />
            </motion.div>

            {/* Badge */}
            <div className="flex justify-center">
              <div className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-slate-600">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                Your next adventure starts here
              </div>
            </div>

            {/* Heading */}
            <div className="space-y-2 text-center">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                Travel more {" "}
                <span className="text-primary">Plan less.</span>
              </h1>

              <p className="text-sm leading-relaxed text-slate-500">
                Tripp.AI creates personalized trips based on your interests,
                dates and budget.
              </p>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-3 py-1">

              <div className="flex flex-col items-center gap-2 text-center">
                <Sparkles className="h-5 w-5 text-primary" />
                <span className="text-xs text-slate-600">
                  AI Itineraries
                </span>
              </div>

              <div className="flex flex-col items-center gap-2 text-center">
                <WalletCards className="h-5 w-5 text-primary" />
                <span className="text-xs text-slate-600">
                  Smart Budget
                </span>
              </div>

              <div className="flex flex-col items-center gap-2 text-center">
                <Map className="h-5 w-5 text-primary" />
                <span className="text-xs text-slate-600">
                  Easy Routes
                </span>
              </div>

            </div>

            {/* Login Form */}
            <form action={formAction} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="John Doe"
                  autoComplete="name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  autoComplete="email"
                  required
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="h-11"
                />
              </div>

              {!state.success && state.message && (
                <p className="text-sm text-destructive">
                  {state.message}
                </p>
              )}
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <Button
                  type="submit"
                  disabled={isPending}
                  className="h-11 w-full font-semibold "
                >
                  {isPending ? "Creating Account..." : "Sign Up"}

                  {!isPending && (
                    <ArrowRight className="ml-2 h-4 w-4" />
                  )}
                </Button>
              </motion.div>


            </form>

            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-primary hover:underline"
              >
                Login
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div >
  );
};

export default SignUpPage;
