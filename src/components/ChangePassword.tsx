"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { changePasswordSchema, ChangePasswordFormData } from "@/schemaValidators/loginSchema";
import api from "@/lib/api-client";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface ChangePasswordProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const inputClass =
  "bg-background border-border text-sm text-foreground block w-full px-3 h-10 rounded-lg";

export default function ChangePassword({ open, onOpenChange }: ChangePasswordProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const close = () => {
    form.reset();
    onOpenChange(false);
  };

  const onSubmit = async (data: ChangePasswordFormData) => {
    setLoading(true);
    try {
      await api.put("/auth/change-password", {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success("Password changed successfully");
      close();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  const fields: { name: keyof ChangePasswordFormData; label: string }[] = [
    { name: "currentPassword", label: "Current password" },
    { name: "newPassword", label: "New password" },
    { name: "confirmPassword", label: "Confirm new password" },
  ];

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="w-[92vw] max-w-md bg-card border border-border text-foreground p-4 sm:p-6 rounded-xl">
        <AlertDialogHeader className="space-y-1 text-left">
          <AlertDialogTitle className="text-lg font-semibold tracking-tight">Change password</AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-muted-foreground">
            Enter your current password, then choose a new one of at least 6 characters.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
            {fields.map(({ name, label }) => (
              <FormField
                key={name}
                control={form.control}
                name={name}
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-sm font-medium text-foreground">{label}</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} className={inputClass} />
                    </FormControl>
                    <FormMessage className="text-xs font-medium text-destructive mt-1" />
                  </FormItem>
                )}
              />
            ))}

            <AlertDialogFooter className="flex-col-reverse sm:flex-row gap-2 pt-4 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={close}
                className="border-border text-foreground hover:bg-secondary cursor-pointer w-full sm:w-auto h-10 text-sm rounded-lg"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer w-full sm:w-auto h-10 text-sm font-medium rounded-lg"
              >
                {loading ? "Saving..." : "Change password"}
              </Button>
            </AlertDialogFooter>
          </form>
        </Form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
