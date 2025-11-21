import { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const Events = () => {
  const [events, setEvents] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase.from("events").select("id,title,description,type,start_date,end_date,location,max_participants,status");
        if (error) {
          console.error("Failed to load events:", error);
          toast.error("Failed to load events");
          return;
        }

        if (mounted) {
          setEvents((data || []).map((e: any) => ({
            id: e.id,
            title: e.title,
            description: e.description,
            type: e.type,
            startDate: e.start_date,
            endDate: e.end_date,
            location: e.location,
            maxParticipants: e.max_participants,
            status: e.status,
            // registeredCount will be fetched separately or default to 0
            registeredCount: 0,
          })));
        }
      } catch (err) {
        console.error(err);
        toast.error("An unexpected error occurred while loading events");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => { mounted = false; };
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "UPCOMING": return "bg-primary text-primary-foreground";
      case "ONGOING": return "bg-secondary text-secondary-foreground";
      case "COMPLETED": return "bg-muted text-muted-foreground";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <div className="flex-1">
        {/* Header */}
        <section className="bg-gradient-hero py-16">
          <div className="container mx-auto px-4 text-center">
            <Calendar className="h-16 w-16 mx-auto mb-4 text-primary-foreground" />
            <h1 className="text-4xl font-bold text-primary-foreground mb-4">Campus Events</h1>
            <p className="text-xl text-primary-foreground/90 max-w-2xl mx-auto">
              Discover and register for fests, seminars, cultural events, and sports competitions
            </p>
          </div>
        </section>

        {/* Events List */}
        <section className="py-12 container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <Card key={event.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <Badge className={getStatusColor(event.status)}>
                      {event.status}
                    </Badge>
                    <Badge variant="outline">{event.type}</Badge>
                  </div>
                  <CardTitle>{event.title}</CardTitle>
                  <CardDescription>{event.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {new Date(event.startDate).toLocaleDateString()} - {new Date(event.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>{event.registeredCount} / {event.maxParticipants} registered</span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <div className="w-full bg-muted rounded-full h-2 mb-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${(event.registeredCount / event.maxParticipants) * 100}%` }}
                      />
                    </div>
                  </div>

                  <Button
                    className="w-full mt-4"
                    onClick={async () => {
                      if (!user) {
                        toast.error("You must be signed in to register for events.");
                        return;
                      }

                      try {
                        const { data, error } = await supabase.from("event_registrations").insert([
                          {
                            event_id: event.id,
                            user_id: user.id,
                          },
                        ]);

                        if (error) {
                          console.error("Registration error:", error);
                          if (error.message.includes("duplicate")) {
                            toast.error("You are already registered for this event.");
                          } else {
                            toast.error(error.message || "Failed to register for event");
                          }
                          return;
                        }

                        toast.success("Registered for event");
                      } catch (err) {
                        console.error(err);
                        toast.error("An unexpected error occurred while registering");
                      }
                    }}
                  >
                    Register Now
                  </Button>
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

export default Events;
