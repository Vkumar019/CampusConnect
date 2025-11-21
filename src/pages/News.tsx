import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Newspaper, Clock } from "lucide-react";

const News = () => {
  // Mock data - will be replaced with real data
  const newsItems = [
    {
      id: 1,
      title: "Semester Exams Schedule Released",
      content: "The examination schedule for the upcoming semester has been published. Students are advised to check the official portal for detailed timetables and venue information.",
      category: "Exams",
      createdAt: "2024-01-15T10:00:00",
      imageUrl: null
    },
    {
      id: 2,
      title: "Top Companies Visit Campus for Placements",
      content: "Leading technology companies including Google, Microsoft, and Amazon will be conducting campus recruitment drives next month. Pre-placement talks scheduled.",
      category: "Placement",
      createdAt: "2024-01-14T15:30:00",
      imageUrl: null
    },
    {
      id: 3,
      title: "New Sports Facilities Inaugurated",
      content: "The college has inaugurated state-of-the-art sports facilities including a new basketball court, indoor badminton courts, and a fully-equipped gymnasium.",
      category: "Sports",
      createdAt: "2024-01-13T09:00:00",
      imageUrl: null
    },
    {
      id: 4,
      title: "Research Paper Competition Announced",
      content: "The annual inter-college research paper competition is open for submissions. Cash prizes and publication opportunities available for winners.",
      category: "General",
      createdAt: "2024-01-12T11:00:00",
      imageUrl: null
    }
  ];

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Exams": return "bg-destructive/10 text-destructive";
      case "Placement": return "bg-primary/10 text-primary";
      case "Sports": return "bg-secondary/10 text-secondary";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <div className="flex-1">
        {/* Header */}
        <section className="bg-gradient-hero py-16">
          <div className="container mx-auto px-4 text-center">
            <Newspaper className="h-16 w-16 mx-auto mb-4 text-primary-foreground" />
            <h1 className="text-4xl font-bold text-primary-foreground mb-4">College News</h1>
            <p className="text-xl text-primary-foreground/90 max-w-2xl mx-auto">
              Stay updated with the latest announcements, exam schedules, and campus updates
            </p>
          </div>
        </section>

        {/* News List */}
        <section className="py-12 container mx-auto px-4">
          <div className="max-w-4xl mx-auto space-y-6">
            {newsItems.map((news) => (
              <Card key={news.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <Badge className={getCategoryColor(news.category)}>
                      {news.category}
                    </Badge>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{formatDate(news.createdAt)}</span>
                    </div>
                  </div>
                  <CardTitle className="text-2xl">{news.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">{news.content}</p>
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

export default News;
