"use client";

import { useState } from "react";
import { ApiError } from "@/lib/api";

// Small helper shared by every form: keeps values, field errors and submit state.
// `validate(values)` returns an object like { email: "Required" } (empty = valid).
export function useForm({ initialValues, validate, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [errorStatus, setErrorStatus] = useState(null); // HTTP status of the last failed submit
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setErrorStatus(null);

    const clientErrors = validate ? validate(values) : {};
    if (Object.keys(clientErrors).length > 0) return setErrors(clientErrors);

    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      // Show the server's per-field messages next to the matching inputs.
      if (error instanceof ApiError && error.errors.length > 0) {
        setErrors(Object.fromEntries(error.errors.map((e) => [e.field, e.message])));
      }
      setFormError(error.message);
      setErrorStatus(error.status ?? null);
    } finally {
      setSubmitting(false);
    }
  }

  return { values, errors, formError, errorStatus, submitting, handleChange, handleSubmit, setValues };
}
