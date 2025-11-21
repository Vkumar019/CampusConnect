import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Users, MapPin, Clock } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const Facilities = () => {
  const { user, loading } = useAuth();
  const [openFor, setOpenFor] = useState<string | null>(null);
  // Live facilities from Supabase
  const [facilities, setFacilities] = useState<Array<any>>([]);
  const [loadingFacilities, setLoadingFacilities] = useState(true);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoadingFacilities(true);
      try {
        const { data, error } = await supabase.from("facilities").select("id, name, type, capacity, location, description, available_from, available_to");

        if (error) {
          console.error("Failed to load facilities:", error);
          toast.error("Failed to load facilities");
          return;
        }

        if (mounted) {
          // Map DB fields to UI-friendly names
          setFacilities(
            (data || []).map((f: any) => ({
              id: f.id,
              name: f.name,
              type: f.type,
              capacity: f.capacity,
              location: f.location,
              description: f.description || "",
              availableFrom: f.available_from,
              availableTo: f.available_to,
            }))
          );
        }
      } catch (err) {
        console.error(err);
        toast.error("An unexpected error occurred while loading facilities");
      } finally {
        if (mounted) setLoadingFacilities(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <div className="flex-1">
        {/* Header */}
        <section className="bg-gradient-hero py-16">
          <div className="container mx-auto px-4 text-center">
            <Building2 className="h-16 w-16 mx-auto mb-4 text-primary-foreground" />
            <h1 className="text-4xl font-bold text-primary-foreground mb-4">Facility Booking</h1>
            <p className="text-xl text-primary-foreground/90 max-w-2xl mx-auto">
              Book labs, classrooms, and seminar halls for your academic needs
            </p>
          </div>
        </section>

        {/* Facilities List */}
        <section className="py-12 container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {facilities.map((facility) => (
              <Card key={facility.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{facility.name}</CardTitle>
                      <CardDescription className="mt-1">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                          {facility.type.replace('_', ' ')}
                        </span>
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">{facility.description}</p>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>Capacity: {facility.capacity} people</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{facility.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{facility.availableFrom} - {facility.availableTo}</span>
                    </div>
                  </div>

                  <Dialog open={openFor === facility.id} onOpenChange={(isOpen) => setOpenFor(isOpen ? facility.id : null)}>
                    <DialogTrigger asChild>
                      <Button className="w-full mt-4">Request Booking</Button>
                    </DialogTrigger>

                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Request booking for {facility.name}</DialogTitle>
                        <DialogDescription>
                          Choose a date and time for your booking. Requests will be sent for approval.
                        </DialogDescription>
                      </DialogHeader>

                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();

                          if (!user) {
                            toast.error("You must be signed in to request a booking.");
                            return;
                          }

                          const form = e.currentTarget as HTMLFormElement;
                          const formData = new FormData(form);
                          const booking_date = (formData.get("booking_date") as string) || "";
                          const start_time = (formData.get("start_time") as string) || "";
                          const end_time = (formData.get("end_time") as string) || "";
                          const reason = (formData.get("reason") as string) || null;

                          // Basic validation
                          if (!booking_date || !start_time || !end_time) {
                            toast.error("Please provide date, start and end times.");
                            return;
                          }

                          try {
                            const { data, error } = await supabase.from("bookings").insert([
                              {
                                booking_date,
                                start_time,
                                end_time,
                                facility_id: facility.id,
                                user_id: user.id,
                                reason,
                              },
                            ]);

                            if (error) {
                              console.error("Booking error:", error);
                              toast.error(error.message || "Failed to request booking");
                              return;
                            }

                            toast.success("Booking request sent");
                            setOpenFor(null);
                          } catch (err) {
                            console.error(err);
                            toast.error("An unexpected error occurred");
                          }
                        }}
                        className="space-y-4 mt-4"
                        id={`booking-form-${facility.id}`}
                      >
                        <div>
                          <Label htmlFor={`booking_date_${facility.id}`}>Booking Date</Label>
                          <Input id={`booking_date_${facility.id}`} name="booking_date" type="date" required />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label htmlFor={`start_time_${facility.id}`}>Start Time</Label>
                            <Input id={`start_time_${facility.id}`} name="start_time" type="time" required />
                          </div>
                          <div>
                            <Label htmlFor={`end_time_${facility.id}`}>End Time</Label>
                            <Input id={`end_time_${facility.id}`} name="end_time" type="time" required />
                          </div>
                        </div>

                        <div>
                          <Label htmlFor={`reason_${facility.id}`}>Reason (optional)</Label>
                          <Input id={`reason_${facility.id}`} name="reason" type="text" placeholder="Meeting, class, etc." />
                        </div>

                        <DialogFooter>
                          <Button type="submit" className="bg-gradient-accent">Send Request</Button>
                          <DialogClose>
                            <Button variant="ghost">Cancel</Button>
                          </DialogClose>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default Facilities;
