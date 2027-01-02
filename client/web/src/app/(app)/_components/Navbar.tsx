'use client'

import { useAuth } from "@/hooks/AuthProvider";
import { AlertTriangle, Coins, History, Loader, Map, Plane } from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../../../components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "../../../components/ui/avatar";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../../components/ui/dialog";
import { Button } from "../../../components/ui/button";

const Navbar = () => {
  const router = useRouter()
  const { user, loading, logout } = useAuth()
  const [showLogout, setShowLogout] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    if (href === '/admin') return pathname === '/admin' || pathname.startsWith('/admin/')
    if (href === '/trips') return pathname === '/trips' || pathname.startsWith('/trips/')
    if (href === '/plan-trip') return pathname === '/plan-trip' || pathname.startsWith('/plan-trip/')
    if (href === '/transaction-history') return pathname === '/transaction-history'
    if (href === '/') return pathname === '/'

    return pathname === href
  }

  const navLinks = [
    { href: '/trips', label: 'Previous Trips', icon: Plane },
    { href: '/plan-trip', label: 'Plan a Trip', icon: Map },
    { href: '/#coins', label: 'Buy Coins', icon: Coins },
    { href: '/transaction-history', label: 'Transaction History', icon: History },

  ]

  async function handleLogout() {
    setLoggingOut(true)

    const result = await logout()

    if (!result.success) {
      setLoggingOut(false)
      return
    }

    setShowLogout(false)
    setLoggingOut(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/80 bg-white/60 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">

        <button onClick={() => router.push("/")} className="flex items-center gap-2">
          <Image
            src="/icon.png"
            alt="SafarAI Logo"
            width={40}
            height={40}
            priority
            className="rounded-xl"
          />
          <h1 className="text-lg font-semibold">SafarAI</h1>
        </button>

        {
          loading ? <Loader className="animate-spin size-8 text-primary" /> : (
            <div className="flex items-center gap-2 sm:gap-3">
              <button onClick={() => router.push("/#coins")} className="flex items-center gap-1.5 rounded-full border border-blue-200 bg-white/70 px-3 py-1 text-sm text-primary hover:bg-white cursor-pointer">
                <Coins className="text-xs" />
                {user?.tripCoins ?? 0}
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger className="cursor-pointer flex items-center gap-2 ">
                  <Avatar className="size-8">
                    <AvatarImage
                      src={undefined}
                      alt={user?.name ?? "User"}
                    />
                    <AvatarFallback className="bg-primary text-white text-xl">
                      {user?.name?.charAt(0).toUpperCase() ?? "U"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-28 truncate text-sm lg:block">{user?.name ?? "User"}</span>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="font-normal">
                      <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />

                  {
                    user?.role === "ADMIN" &&
                    <DropdownMenuItem onClick={() => router.push("/admin")}>Admin Dashboard</DropdownMenuItem>
                  }

                  {navLinks.map((link) => {
                    const Icon = link.icon
                    const active = isActive(link.href)
                    return (
                      <DropdownMenuItem
                        key={link.href}
                        onClick={() => router.push(link.href)}
                        className={`flex items-center focus:bg-primary-light/20 gap-2.5 ${active && "bg-primary-light/30" }`}
                      >
                        {Icon && <Icon className="size-5 text-primary" />}
                        {link.label}
                      </DropdownMenuItem>
                    )
                  })}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setShowLogout(true)} variant="destructive">Logout</DropdownMenuItem>

                </DropdownMenuContent>

              </DropdownMenu>
            </div>
          )
        }

      </nav>

      <Dialog open={showLogout} onOpenChange={setShowLogout}>
        <DialogContent className="max-w-sm">
          <DialogHeader >
            <DialogTitle className="flex items-center gap-2 text-xl">
              <AlertTriangle className="size-6 text-red-600" />
              Logout?
            </DialogTitle>
            <DialogDescription>
              You'll need to sign in again next time.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowLogout(false)} disabled={loggingOut}> Cancel</Button>
            <Button variant="destructive" onClick={handleLogout} disabled={loggingOut}> {loggingOut ? "Logging Out..." : "Logout"}</Button>
          </DialogFooter>

        </DialogContent>
      </Dialog>

    </header>
  )
}

export default Navbar