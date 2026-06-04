"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { contactFormSchema, type ContactFormData } from "@/lib/validators/contact";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "support",
      message: "",
    },
  });

  async function onSubmit(data: ContactFormData) {
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.message || "Something went wrong. Please try again.");
        return;
      }

      toast.success(result.message || "Your message has been sent successfully!");
      form.reset();
    } catch {
      toast.error("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <input type="hidden" {...form.register("subject")} />

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Name</FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    {...field}
                    placeholder=" "
                    className={
                      "peer h-12 rounded-3xl bg-background/40 px-4 pb-2 pt-6 backdrop-blur-md " +
                      "ring-1 ring-border/60 focus-visible:border-primary/40 focus-visible:ring-[4px] focus-visible:ring-primary/15"
                    }
                  />
                  <span className="pointer-events-none absolute left-4 top-3 text-xs font-medium text-muted-foreground transition-all duration-200 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-focus:top-3 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:text-primary">
                    Name
                  </span>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Email</FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    {...field}
                    type="email"
                    placeholder=" "
                    className={
                      "peer h-12 rounded-3xl bg-background/40 px-4 pb-2 pt-6 backdrop-blur-md " +
                      "ring-1 ring-border/60 focus-visible:border-primary/40 focus-visible:ring-[4px] focus-visible:ring-primary/15"
                    }
                  />
                  <span className="pointer-events-none absolute left-4 top-3 text-xs font-medium text-muted-foreground transition-all duration-200 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-focus:top-3 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:text-primary">
                    Email
                  </span>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Message</FormLabel>
              <FormControl>
                <div className="relative">
                  <Textarea
                    {...field}
                    placeholder=" "
                    className={
                      "peer min-h-[140px] resize-y rounded-3xl bg-background/40 px-4 pb-3 pt-7 backdrop-blur-md " +
                      "ring-1 ring-border/60 focus-visible:border-primary/40 focus-visible:ring-[4px] focus-visible:ring-primary/15"
                    }
                  />
                  <span className="pointer-events-none absolute left-4 top-3 text-xs font-medium text-muted-foreground transition-all duration-200 peer-placeholder-shown:top-6 peer-placeholder-shown:text-sm peer-focus:top-3 peer-focus:text-xs peer-focus:text-primary">
                    Message
                  </span>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
          <Button
            type="submit"
            className={
              "w-full rounded-3xl bg-gradient-to-r from-primary to-primary/80 " +
              "text-primary-foreground shadow-sm transition hover:from-primary/95 hover:to-primary/70"
            }
            disabled={isSubmitting}
          >
            {isSubmitting ? "Sending..." : "Send Message"}
          </Button>
        </motion.div>

        <p className="text-xs leading-relaxed text-muted-foreground">
          We’ll reply as soon as we can. Please don’t include sensitive info.
        </p>
      </form>
    </Form>
  );
}
