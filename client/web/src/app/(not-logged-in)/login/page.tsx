"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiResponse } from "@/lib/ApiResponse";
import { tripApi } from "@/lib/tripApiCall";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/AuthProvider";

type LoginUser = {
  user: {
    id: string;
    email: string;
    name: string | null;
    role: "ADMIN" | "USER";
  };
};

type LoginState = ApiResponse<LoginUser>

async function loginAction (_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email"));
  const password = String(formData.get("password"));

  const result = await tripApi.login({
    payload: { email, password },
  });

  if (!result.data?.success) {
    return result;
  }

  return {
    success: result.data.success,
    user: result.data.user,
  };
};

const initialState: LoginState = {
  success: false,
  message: "",
};

const LoginPage = () => {
  const router = useRouter();
  const {refreshUser} = useAuth()

  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState
  );

  useEffect(() => {
    if (state.success) {
      refreshUser()
      router.replace("/");
    }
  }, [state.success]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-8">
      <form action={formAction} className="w-full max-w-md">
        <Card className="shadow-sm">
          <CardHeader className="space-y-2 text-center">
            <CardTitle className="text-2xl font-bold tracking-tight">
              Welcome Back
            </CardTitle>
            <CardDescription>
              Enter your email and password to access your account.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="name@example.com"
                autoComplete="email"
                required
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
              />
            </div>

            {!state.success && (
              <p className="text-sm text-destructive">{state.message}</p>
            )}

            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? "Logging in..." : "Login"}
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link
                href="/signup"
                className="font-medium text-primary hover:underline"
              >
                Sign up
              </Link>
            </p>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};

export default LoginPage;