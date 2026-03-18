"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";

import { useAuth } from "@/context/auth-context";

interface LogoutButtonProps {
className?: string;
}

export default function LogoutButton({ className }: LogoutButtonProps) {

const router = useRouter();
const { signOut } = useAuth();

const handleLogout = async () => {

try {

await signOut();

toast.success("Logged out successfully");

router.push("/");
router.refresh();

} catch (error) {

console.error("Logout error:", error);
toast.error("Logout failed");

}

};

return (

<Button
onClick={handleLogout}
className={`bg-linear-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 ${className}`}
>

Logout

</Button>

);

}