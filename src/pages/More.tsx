import { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const More = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [bookings, setBookings] = useState<Array<any>>([]);
  const [registrations, setRegistrations] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let mounted = true;

    const load = async () => {
      setLoading(true);
      try {
        const [{ data: p }, { data: b, error: bErr }, { data: r, error: rErr }] = await Promise.all([
          supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle(),
          supabase.from("bookings").select("*, facilities(*)").eq("user_id", user.id).order("booking_date", { ascending: false }),
          supabase.from("event_registrations").select("*, events(*)").eq("user_id", user.id).order("registered_at", { ascending: false }),
        ]);

        if (bErr) {
          console.error("Failed to load bookings:", bErr);
          toast.error("Failed to load bookings");
        }
        if (rErr) {
          console.error("Failed to load registrations:", rErr);
          toast.error("Failed to load registrations");
        }

        if (mounted) {
          setProfile(p || null);
          setBookings(b || []);
          setRegistrations(r || []);
        }
      } catch (err) {
        console.error(err);
        toast.error("An unexpected error occurred while loading your data");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => { mounted = false; };
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg">Please sign in to view your data.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-6">More (My Data)</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
            </CardHeader>
            <CardContent>
              {profile ? (
                <div>
                  <p><strong>Full name:</strong> {profile.full_name}</p>
                  <p><strong>Email:</strong> {profile.email}</p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No profile found.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>My Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              {bookings.length ? (
                bookings.map((b) => (
                  <div key={b.id} className="mb-4">
                    <div className="text-sm"><strong>Facility:</strong> {b.facilities?.name ?? b.facility_id}</div>
                    <div className="text-sm"><strong>Date:</strong> {b.booking_date}</div>
                    <div className="text-sm"><strong>Time:</strong> {b.start_time} - {b.end_time}</div>
                    <div className="text-sm"><strong>Status:</strong> {b.status}</div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">You have no bookings yet.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Event Registrations</CardTitle>
            </CardHeader>
            <CardContent>
              {registrations.length ? (
                registrations.map((r) => (
                  <div key={r.id} className="mb-4">
                    <div className="text-sm"><strong>Event:</strong> {r.events?.title ?? r.event_id}</div>
                    <div className="text-sm"><strong>Registered at:</strong> {r.registered_at}</div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">You have not registered for any events.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Scholarships</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">This page lists scholarships (use the Scholarships page to apply). We don't yet track scholarship applications per-user.</p>
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default More;
