"use client";

import { useTransition, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import toast from "react-hot-toast";

import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createUser } from "@/actions/user-actions";
import * as schemas from "@/lib/schema";
import { useActionState } from "react";

type CreateUserFormValues = z.infer<typeof schemas.createUserSchema>;

interface UserFormProps {
    onSuccess: () => void;
}

export function UserForm({ onSuccess }: UserFormProps) {
    const [createState, createAction, isCreatePending] = useActionState(
        async (_state: { success: boolean; message: string }, payload: CreateUserFormValues) =>
            createUser(payload),
        { success: false, message: "" }
    );

    const form = useForm<CreateUserFormValues>({
        resolver: zodResolver(schemas.createUserSchema),
        defaultValues: {
            email: "",
            password: "",
            firstName: "",
            lastName: "",
            role: "user", // Default new users to "user"
        },
    });

    // Effect to handle success/error messages from the server action
    useEffect(() => {
        if (createState.success) {
            toast.success(createState.message);
            form.reset();
            onSuccess(); // Closes the drawer
        } else if (createState.message) {
            // Only show error toast if there's an error message
            toast.error(createState.message);
        }
    }, [createState, onSuccess, form]);

    return (
        <Form {...form}>
            <form
                onSubmit={form.handleSubmit((data) => createAction(data))}
                className="space-y-6"
            >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                        control={form.control}
                        name="firstName"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>First Name</FormLabel>
                                <FormControl>
                                    <Input
                                        {...field}
                                        placeholder="John"
                                        disabled={isCreatePending}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="lastName"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Last Name</FormLabel>
                                <FormControl>
                                    <Input
                                        {...field}
                                        placeholder="Doe"
                                        disabled={isCreatePending}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Email Address</FormLabel>
                            <FormControl>
                                <Input
                                    {...field}
                                    type="email"
                                    placeholder="user@example.com"
                                    disabled={isCreatePending}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                                <Input
                                    {...field}
                                    type="password"
                                    placeholder="Set a strong password"
                                    disabled={isCreatePending}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Role</FormLabel>
                            <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                disabled={isCreatePending}
                            >
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a role" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="user">User</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit" disabled={isCreatePending} className="w-full">
                    {isCreatePending ? "Creating..." : "Create User"}
                </Button>
            </form>
        </Form>
    );
}
