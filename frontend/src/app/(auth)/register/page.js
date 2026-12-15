"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useEffect } from "react";
import AuthLayout from "@/components/layout/AuthLayout";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import FormError from "@/components/ui/FormError";
import { useAuth } from "@/context/AuthContext";
import { useForm } from "@/hooks/useForm";

function RegisterForm() {
  const searchParams = useSearchParams();
  const { user, register } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  const form = useForm({
    initialValues: { name: "", email: searchParams.get("email") ?? "", password: "" },
    validate: (v) => ({
      ...(v.name.trim().length < 2 && { name: "Name must be at least 2 characters" }),
      ...(!/^\S+@\S+\.\S+$/.test(v.email) && { email: "Enter a valid email address" }),
      ...((v.password.length < 8 || !/[A-Za-z]/.test(v.password) || !/[0-9]/.test(v.password)) && {
        password: "Use 8+ characters with at least one letter and one number",
      }),
    }),
    onSubmit: register,
  });

  return (
    <AuthLayout
      title="Create your account"
      subtitle="New accounts join as an Employee."
      footer={
        <>
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-brand-600 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={form.handleSubmit} className="space-y-5" noValidate>
        <FormError message={form.formError} />
        <Input label="Full name" name="name" placeholder="Jane Doe" value={form.values.name} onChange={form.handleChange} error={form.errors.name} />
        <Input label="Email" name="email" type="email" placeholder="you@company.com" value={form.values.email} onChange={form.handleChange} error={form.errors.email} />
        <Input label="Password" name="password" type="password" placeholder="At least 8 characters" value={form.values.password} onChange={form.handleChange} error={form.errors.password} />
        <Button type="submit" loading={form.submitting} className="w-full">
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
