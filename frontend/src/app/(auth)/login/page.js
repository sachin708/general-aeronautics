"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import AuthLayout from "@/components/layout/AuthLayout";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import FormError from "@/components/ui/FormError";
import { useAuth } from "@/context/AuthContext";
import { useForm } from "@/hooks/useForm";

const isEmail = (value) => /^\S+@\S+\.\S+$/.test(value);

export default function LoginPage() {
  const { user, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  const form = useForm({
    initialValues: { email: "", password: "" },
    validate: (v) => ({
      ...(!isEmail(v.email) && { email: "Enter a valid email address" }),
      ...(!v.password && { password: "Password is required" }),
    }),
    onSubmit: login,
  });

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to manage your warehouse."
      footer={
        <>
          New here?{" "}
          <Link href="/register" className="font-semibold text-brand-600 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={form.handleSubmit} className="space-y-5" noValidate>
        <FormError message={form.formError} />
        {form.errorStatus === 404 && (
          <Link href={`/register?email=${encodeURIComponent(form.values.email)}`} className="block text-sm font-semibold text-brand-600 hover:underline">
            Create an account with this email →
          </Link>
        )}
        <Input label="Email" name="email" type="email" placeholder="you@company.com" value={form.values.email} onChange={form.handleChange} error={form.errors.email} />
        <Input label="Password" name="password" type="password" placeholder="Your password" value={form.values.password} onChange={form.handleChange} error={form.errors.password} />
        <Button type="submit" loading={form.submitting} className="w-full">
          Log in
        </Button>
      </form>

    </AuthLayout>
  );
}
