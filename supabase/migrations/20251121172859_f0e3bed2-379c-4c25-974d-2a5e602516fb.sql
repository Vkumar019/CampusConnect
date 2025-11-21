-- Create enum types
CREATE TYPE app_role AS ENUM ('STUDENT', 'FACULTY', 'ADMIN');
CREATE TYPE facility_type AS ENUM ('LAB', 'CLASSROOM', 'SEMINAR_HALL');
CREATE TYPE booking_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE event_type AS ENUM ('Fest', 'Seminar', 'Cultural', 'Sports');
CREATE TYPE event_status AS ENUM ('UPCOMING', 'ONGOING', 'COMPLETED');
CREATE TYPE news_category AS ENUM ('General', 'Exams', 'Placement', 'Sports');
CREATE TYPE gallery_category AS ENUM ('College', 'Fest', 'Cultural', 'Sports');

-- Profiles table for user information
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User roles table (critical for security)
CREATE TABLE user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'STUDENT',
  UNIQUE(user_id, role)
);

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Facilities table
CREATE TABLE facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type facility_type NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  location TEXT NOT NULL,
  description TEXT,
  available_from TIME NOT NULL,
  available_to TIME NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bookings table
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE NOT NULL,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status booking_status DEFAULT 'PENDING' NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CHECK (end_time > start_time)
);

-- Events table
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  type event_type NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  location TEXT NOT NULL,
  banner_image_url TEXT,
  status event_status DEFAULT 'UPCOMING' NOT NULL,
  max_participants INTEGER NOT NULL CHECK (max_participants > 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CHECK (end_date >= start_date)
);

-- Event registrations table
CREATE TABLE event_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  registered_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

-- News table
CREATE TABLE news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category news_category DEFAULT 'General' NOT NULL,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scholarships table
CREATE TABLE scholarships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  eligibility TEXT NOT NULL,
  last_date_to_apply DATE NOT NULL,
  link TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Gallery images table
CREATE TABLE gallery_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category gallery_category NOT NULL,
  image_url TEXT NOT NULL,
  event_id UUID REFERENCES events(id) ON DELETE SET NULL,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE news ENABLE ROW LEVEL SECURITY;
ALTER TABLE scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- User roles policies
CREATE POLICY "Users can view their own roles"
  ON user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
  ON user_roles FOR ALL
  USING (has_role(auth.uid(), 'ADMIN'));

-- Facilities policies
CREATE POLICY "Anyone can view facilities"
  ON facilities FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage facilities"
  ON facilities FOR ALL
  USING (has_role(auth.uid(), 'ADMIN'));

-- Bookings policies
CREATE POLICY "Users can view own bookings"
  ON bookings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can create bookings"
  ON bookings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all bookings"
  ON bookings FOR SELECT
  USING (has_role(auth.uid(), 'ADMIN'));

CREATE POLICY "Admins can update booking status"
  ON bookings FOR UPDATE
  USING (has_role(auth.uid(), 'ADMIN'));

-- Events policies
CREATE POLICY "Anyone can view events"
  ON events FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage events"
  ON events FOR ALL
  USING (has_role(auth.uid(), 'ADMIN'));

-- Event registrations policies
CREATE POLICY "Users can view own registrations"
  ON event_registrations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can register for events"
  ON event_registrations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can cancel own registrations"
  ON event_registrations FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all registrations"
  ON event_registrations FOR SELECT
  USING (has_role(auth.uid(), 'ADMIN'));

-- News policies
CREATE POLICY "Anyone can view news"
  ON news FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage news"
  ON news FOR ALL
  USING (has_role(auth.uid(), 'ADMIN'));

-- Scholarships policies
CREATE POLICY "Anyone can view active scholarships"
  ON scholarships FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can view all scholarships"
  ON scholarships FOR SELECT
  USING (has_role(auth.uid(), 'ADMIN'));

CREATE POLICY "Admins can manage scholarships"
  ON scholarships FOR ALL
  USING (has_role(auth.uid(), 'ADMIN'));

-- Gallery policies
CREATE POLICY "Anyone can view gallery images"
  ON gallery_images FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage gallery"
  ON gallery_images FOR ALL
  USING (has_role(auth.uid(), 'ADMIN'));

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_facilities_updated_at
  BEFORE UPDATE ON facilities
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_news_updated_at
  BEFORE UPDATE ON news
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_scholarships_updated_at
  BEFORE UPDATE ON scholarships
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (user_id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    NEW.email
  );
  
  -- Assign default STUDENT role
  INSERT INTO user_roles (user_id, role)
  VALUES (NEW.id, 'STUDENT');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Insert sample data for facilities
INSERT INTO facilities (name, type, capacity, location, description, available_from, available_to) VALUES
  ('Computer Lab A', 'LAB', 40, 'Building 3, Floor 2', 'Equipped with latest computers and software for programming courses', '08:00', '18:00'),
  ('Computer Lab B', 'LAB', 35, 'Building 3, Floor 3', 'Advanced lab with high-performance workstations', '08:00', '18:00'),
  ('Seminar Hall', 'SEMINAR_HALL', 150, 'Main Building, Ground Floor', 'Large auditorium with projector and audio system', '09:00', '17:00'),
  ('Classroom 101', 'CLASSROOM', 60, 'Building 1, Floor 1', 'Standard classroom with whiteboard and projector', '08:00', '19:00'),
  ('Classroom 202', 'CLASSROOM', 50, 'Building 1, Floor 2', 'Smart classroom with interactive board', '08:00', '19:00'),
  ('Physics Lab', 'LAB', 30, 'Science Block, Floor 1', 'Well-equipped physics laboratory', '09:00', '17:00'),
  ('Conference Room', 'SEMINAR_HALL', 50, 'Admin Building, Floor 3', 'Professional conference room for meetings', '09:00', '18:00');

-- Insert sample events
INSERT INTO events (title, description, type, start_date, end_date, location, status, max_participants) VALUES
  ('Tech Fest 2024', 'Annual technical festival with coding competitions, hackathons, and tech talks', 'Fest', '2024-03-15', '2024-03-17', 'Main Campus', 'UPCOMING', 500),
  ('Cultural Night', 'Celebrate diversity with music, dance, and cultural performances', 'Cultural', '2024-02-20', '2024-02-20', 'Auditorium', 'UPCOMING', 300),
  ('Sports Week', 'Inter-department sports competitions including cricket, football, and basketball', 'Sports', '2024-04-01', '2024-04-07', 'Sports Complex', 'UPCOMING', 400),
  ('AI & ML Workshop', 'Hands-on workshop on artificial intelligence and machine learning', 'Seminar', '2024-02-25', '2024-02-26', 'Seminar Hall', 'UPCOMING', 100);

-- Insert sample news
INSERT INTO news (title, content, category) VALUES
  ('Semester Exams Schedule Released', 'The examination schedule for the upcoming semester has been published. Students are advised to check the official portal for detailed timetables and venue information.', 'Exams'),
  ('Top Companies Visit Campus for Placements', 'Leading technology companies including Google, Microsoft, and Amazon will be conducting campus recruitment drives next month. Pre-placement talks scheduled.', 'Placement'),
  ('New Sports Facilities Inaugurated', 'The college has inaugurated state-of-the-art sports facilities including a new basketball court, indoor badminton courts, and a fully-equipped gymnasium.', 'Sports'),
  ('Research Paper Competition Announced', 'The annual inter-college research paper competition is open for submissions. Cash prizes and publication opportunities available for winners.', 'General');

-- Insert sample scholarships
INSERT INTO scholarships (title, description, eligibility, last_date_to_apply, is_active) VALUES
  ('Merit Scholarship 2024', 'Scholarship for students with exceptional academic performance in previous semester', 'CGPA above 8.5, no backlogs', '2024-02-28', true),
  ('Sports Excellence Award', 'Financial assistance for students who have represented college at state or national level', 'State/National level participation certificate required', '2024-03-15', true),
  ('Need-Based Financial Aid', 'Support for students from economically weaker sections to pursue their education', 'Family income below ₹3 lakhs per annum', '2024-03-30', true),
  ('Research Grant', 'Funding for undergraduate research projects in science and technology', 'Research proposal approval from faculty mentor', '2024-04-15', true);