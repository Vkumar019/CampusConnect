import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Image as ImageIcon } from "lucide-react";

const Gallery = () => {
  // Mock data - will be replaced with real data
  const images = [
    {
      id: 1,
      title: "Tech Fest Opening Ceremony",
      category: "Fest",
      imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
      uploadedAt: "2024-01-10"
    },
    {
      id: 2,
      title: "Campus Main Building",
      category: "College",
      imageUrl: "https://images.unsplash.com/photo-1562774053-701939374585?w=800&q=80",
      uploadedAt: "2024-01-08"
    },
    {
      id: 3,
      title: "Cultural Night Performance",
      category: "Cultural",
      imageUrl: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=80",
      uploadedAt: "2024-01-05"
    },
    {
      id: 4,
      title: "Sports Day Championship",
      category: "Sports",
      imageUrl: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&q=80",
      uploadedAt: "2024-01-03"
    },
    {
      id: 5,
      title: "Library Study Area",
      category: "College",
      imageUrl: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&q=80",
      uploadedAt: "2023-12-28"
    },
    {
      id: 6,
      title: "Annual Fest Stage Setup",
      category: "Fest",
      imageUrl: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80",
      uploadedAt: "2023-12-25"
    }
  ];

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Fest": return "bg-primary text-primary-foreground";
      case "College": return "bg-secondary text-secondary-foreground";
      case "Cultural": return "bg-accent text-accent-foreground";
      case "Sports": return "bg-destructive/10 text-destructive";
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
            <ImageIcon className="h-16 w-16 mx-auto mb-4 text-primary-foreground" />
            <h1 className="text-4xl font-bold text-primary-foreground mb-4">Photo Gallery</h1>
            <p className="text-xl text-primary-foreground/90 max-w-2xl mx-auto">
              Browse through memories from college events, fests, and campus life
            </p>
          </div>
        </section>

        {/* Gallery Grid */}
        <section className="py-12 container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {images.map((image) => (
              <Card key={image.id} className="overflow-hidden group cursor-pointer hover:shadow-xl transition-all duration-300">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={image.imageUrl}
                    alt={image.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute top-4 left-4">
                    <Badge className={getCategoryColor(image.category)}>
                      {image.category}
                    </Badge>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <h3 className="font-semibold text-lg mb-1">{image.title}</h3>
                    <p className="text-sm opacity-90">
                      {new Date(image.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default Gallery;
