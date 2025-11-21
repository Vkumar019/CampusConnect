import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Calendar, ExternalLink, CheckCircle2 } from "lucide-react";

const Scholarships = () => {
  // Mock data - will be replaced with real data
  const scholarships = [
    {
      id: 1,
      title: "Merit Scholarship 2024",
      description: "Scholarship for students with exceptional academic performance in previous semester",
      eligibility: "CGPA above 8.5, no backlogs",
      lastDateToApply: "2024-02-28",
      link: "https://college.edu/scholarships/merit",
      isActive: true
    },
    {
      id: 2,
      title: "Sports Excellence Award",
      description: "Financial assistance for students who have represented college at state or national level",
      eligibility: "State/National level participation certificate required",
      lastDateToApply: "2024-03-15",
      link: "https://college.edu/scholarships/sports",
      isActive: true
    },
    {
      id: 3,
      title: "Need-Based Financial Aid",
      description: "Support for students from economically weaker sections to pursue their education",
      eligibility: "Family income below ₹3 lakhs per annum",
      lastDateToApply: "2024-03-30",
      link: "https://college.edu/scholarships/financial-aid",
      isActive: true
    },
    {
      id: 4,
      title: "Research Grant",
      description: "Funding for undergraduate research projects in science and technology",
      eligibility: "Research proposal approval from faculty mentor",
      lastDateToApply: "2024-04-15",
      link: "https://college.edu/scholarships/research",
      isActive: true
    }
  ];

  const getDaysRemaining = (dateString: string) => {
    const lastDate = new Date(dateString);
    const today = new Date();
    const diffTime = lastDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <div className="flex-1">
        {/* Header */}
        <section className="bg-gradient-hero py-16">
          <div className="container mx-auto px-4 text-center">
            <GraduationCap className="h-16 w-16 mx-auto mb-4 text-primary-foreground" />
            <h1 className="text-4xl font-bold text-primary-foreground mb-4">Scholarships</h1>
            <p className="text-xl text-primary-foreground/90 max-w-2xl mx-auto">
              Explore available scholarships and financial aid opportunities
            </p>
          </div>
        </section>

        {/* Scholarships List */}
        <section className="py-12 container mx-auto px-4">
          <div className="max-w-4xl mx-auto space-y-6">
            {scholarships.map((scholarship) => {
              const daysRemaining = getDaysRemaining(scholarship.lastDateToApply);
              const isUrgent = daysRemaining <= 7;
              
              return (
                <Card key={scholarship.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <Badge variant={scholarship.isActive ? "default" : "secondary"}>
                        {scholarship.isActive ? "Active" : "Closed"}
                      </Badge>
                      {scholarship.isActive && (
                        <Badge variant={isUrgent ? "destructive" : "outline"}>
                          <Calendar className="h-3 w-3 mr-1" />
                          {daysRemaining > 0 ? `${daysRemaining} days left` : "Last day"}
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="text-2xl">{scholarship.title}</CardTitle>
                    <CardDescription className="text-base">{scholarship.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                        Eligibility Criteria
                      </h4>
                      <p className="text-muted-foreground">{scholarship.eligibility}</p>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Last date to apply: {new Date(scholarship.lastDateToApply).toLocaleDateString()}
                      </span>
                    </div>

                    {scholarship.isActive && (
                      <Button className="w-full" asChild>
                        <a href={scholarship.link} target="_blank" rel="noopener noreferrer">
                          Apply Now <ExternalLink className="ml-2 h-4 w-4" />
                        </a>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default Scholarships;
