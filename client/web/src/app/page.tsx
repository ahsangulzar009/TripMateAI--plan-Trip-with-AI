'use client'


import { useAuth } from "@/hooks/AuthProvider";

export default function Home() {
  const {user} = useAuth()
  return (
    <div>
      {user?.email} - {user?.name} - {user?.role} - {user?.id}
    </div>
  );
}
