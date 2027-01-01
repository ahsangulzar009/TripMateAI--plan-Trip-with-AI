
"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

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
import { useAuth } from "@/hooks/AuthProvider";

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
  const {refreshUser} = useAuth()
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

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-8">
      <form action={formAction} className="w-full max-w-md">
        <Card className="shadow-sm">
          <CardHeader className="space-y-2 text-center">
            <CardTitle className="text-2xl font-bold tracking-tight">
              Create Account
            </CardTitle>
            <CardDescription>
              Enter your details to create your account.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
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
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                required
              />
            </div>

            {!state.success && (
              <p className="text-sm text-destructive">
                {state.message}
              </p>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={isPending}
            >
              {isPending ? "Creating Account..." : "Sign Up"}
            </Button>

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
      </form>
    </div>
  );
};

export default SignUpPage;
