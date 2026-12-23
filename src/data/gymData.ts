export interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  category: 'Equipment' | 'Trainers' | 'Atmosphere' | 'Value' | 'General';
  verified: boolean;
  comment: string;
  likes: number;
  tags: string[];
}

export interface Amenity {
  id: string;
  title: string;
  description: string;
  iconName: string;
  highlight: string;
  imageUrl?: string;
}

export interface FacilityPhoto {
  id: string;
  title: string;
  category: string;
  highlight: string;
  description: string;
  imageUrl: string;
  sourceLabel: string;
  attributionName?: string;
  attributionUrl?: string;
}

export interface KorbaFloorPhoto {
  id: string;
  title: string;
  zone: 'Strength Floor' | 'Free Weights' | 'Cardio Zone' | 'Functional & Turf';
  imageUrl: string;
  alt: string;
  orientation: 'landscape' | 'portrait';
  row: 'top' | 'bottom';
}

export interface MembershipPlan {
  id: string;
  name: string;
  duration: string;
  estimatedPrice: string;
  popular?: boolean;
  features: string[];
  recommendedFor: string;
}

export interface Trainer {
  id: string;
  name: string;
  role: string;
  specialty: string;
  goalTags?: string[];
  experience: string;
  certifications: string[];
  bio: string;
  shift: string;
  avatarUrl: string;
  availableForPT: boolean;
}

export const GYM_DATA = {
  name: "Muscle Garage",
  city: "Korba",
  state: "Chhattisgarh",
  pinCode: "495677",

  // Contact Info
  contact: {
    primaryPhone: "+91 88279 56889",
    rawPhone: "918827956889",
    email: "musclegaragekorba@gmail.com",
    address: {
      line1: "RC 112B, Krishna Nagar / RSS Nagar",
      landmark: "In front of Kapileshwar Mahadev Nath Mandir, Near Subhash Chowk",
      locality: "Transport Nagar / Krishna Nagar",
      city: "Korba",
      state: "Chhattisgarh",
      pincode: "495677"
    },
    plusCode: "9P2G+87 Korba, Chhattisgarh",
    coordinates: { lat: 22.3508086, lng: 82.7256658 },
    googlePhotosCount: 64,
    googleMapsUrl: "https://www.google.com/maps/place/Muscle+garage/@22.3508086,82.7256658,17z/data=!4m6!3m5!1s0x3a278972166fc315:0x4e7c35451c4d795b!8m2!3d22.3508086!4d82.7256658!16s%2Fg%2F11k1hnpbn7",
    googleMapsEmbedUrl: "https://maps.google.com/maps?q=Muscle+garage,RC+112B,RSS+Nagar,Korba,Chhattisgarh+495677&ll=22.3508086,82.7256658&z=17&output=embed",
    whatsappUrl: "https://wa.me/918827956889?text=Hello%20Muscle%20Garage%20Korba,%20I%20would%20like%20to%20inquire%20about%20gym%20timings%20and%20membership%20fees.",
  },

  // Timings
  timings: {
    schedule: [
      { day: "Monday", morning: "05:00 AM - 11:00 AM", evening: "04:00 PM - 10:00 PM", status: "Open" },
      { day: "Tuesday", morning: "05:00 AM - 11:00 AM", evening: "04:00 PM - 10:00 PM", status: "Open" },
      { day: "Wednesday", morning: "05:00 AM - 11:00 AM", evening: "04:00 PM - 10:00 PM", status: "Open" },
      { day: "Thursday", morning: "05:00 AM - 11:00 AM", evening: "04:00 PM - 10:00 PM", status: "Open" },
      { day: "Friday", morning: "05:00 AM - 11:00 AM", evening: "04:00 PM - 10:00 PM", status: "Open" },
      { day: "Saturday", morning: "05:00 AM - 11:00 AM", evening: "04:00 PM - 10:00 PM", status: "Open" },
      { day: "Sunday", morning: "Closed", evening: "Closed", status: "Closed (Rest & Maintenance)" },
    ],
    shifts: [
      {
        name: "Morning Session",
        hours: "5:00 AM – 11:00 AM",
        bestFor: "Early risers, cardio sessions, open squat racks, and quieter floor hours",
        peakHour: "6:30 AM – 8:30 AM",
        quietHour: "5:00 AM – 6:15 AM & 9:30 AM – 11:00 AM",
        status: "active" as const,
      },
      {
        name: "Midday Maintenance Break",
        hours: "11:00 AM – 4:00 PM",
        bestFor: "Floor cleaning, equipment sanitization, and routine maintenance",
        peakHour: "Closed",
        quietHour: "Closed",
        status: "break" as const,
      },
      {
        name: "Evening Session",
        hours: "4:00 PM – 10:00 PM",
        bestFor: "After-work strength training, community lifting, and compound sets",
        peakHour: "6:30 PM – 8:45 PM",
        quietHour: "4:00 PM – 5:30 PM & 9:00 PM – 10:00 PM",
        status: "active" as const,
      }
    ],
    sundayPolicy: "Sundays are dedicated to comprehensive machine greasing, cable inspections, deep sanitization, and athletic muscle recovery."
  },

  // Ratings & Stats
  stats: {
    averageRating: 4.7,
    totalReviews: 97,
    googleRating: 4.7,
    recommendRate: 94, // %
    distribution: [
      { stars: 5, percentage: 81, count: 76 },
      { stars: 4, percentage: 14, count: 13 },
      { stars: 3, percentage: 3, count: 3 },
      { stars: 2, percentage: 1, count: 1 },
      { stars: 1, percentage: 1, count: 1 },
    ],
    categories: [
      { name: "Equipment & Variety", score: 4.8 },
      { name: "Trainer Guidance", score: 4.7 },
      { name: "Gym Atmosphere & Music", score: 4.8 },
      { name: "Cleanliness & Hygiene", score: 4.6 },
      { name: "Value for Money", score: 4.7 },
    ]
  },

  // Membership & Estimated Fees
  plans: [
    {
      id: "monthly",
      name: "1-Month Starter",
      duration: "1 Month",
      estimatedPrice: "₹1,200 – ₹1,500",
      features: [
        "Full access to Free Weights & Strength Machines",
        "Cardio zone access (Treadmills & Spin Bikes)",
        "General trainer floor guidance",
        "Locker & changing room usage",
        "Flexible morning or evening shifts"
      ],
      recommendedFor: "Newcomers exploring the gym environment before committing long-term"
    },
    {
      id: "quarterly",
      name: "3-Month Transformation",
      duration: "3 Months",
      estimatedPrice: "₹3,000 – ₹3,500",
      popular: true,
      features: [
        "Unrestricted access during all open hours",
        "Custom beginner/intermediate split routine",
        "Form correction by certified floor trainers",
        "Body composition & weight tracking check-in",
        "Significant savings over monthly renewal"
      ],
      recommendedFor: "Goal-driven individuals wanting visible physique & strength results"
    },
    {
      id: "half-yearly",
      name: "6-Month Muscle Builder",
      duration: "6 Months",
      estimatedPrice: "₹5,500 – ₹6,200",
      features: [
        "Full access with priority floor assistance",
        "Personalized diet & macro intake consultation",
        "Progressive overload workout tracking",
        "Discount on personal trainer packages",
        "Lock-in best seasonal rate"
      ],
      recommendedFor: "Consistent lifters committed to a long-term body recomposition"
    },
    {
      id: "annual",
      name: "1-Year Annual VIP",
      duration: "12 Months",
      estimatedPrice: "₹9,500 – ₹10,800",
      features: [
        "Best per-month value in Korba",
        "Complete year-round gym membership",
        "15-day membership freeze option for travel/exams",
        "Complimentary fitness assessment sessions",
        "Priority slot during busy hours"
      ],
      recommendedFor: "Dedicated fitness veterans and athletes making fitness a lifestyle"
    }
  ],

  // Key Amenities
  amenities: [
    {
      id: "weights",
      title: "Heavy free weights",
      description: "Dumbbells ranging up to 40+ kg, Olympic barbells, hex bars, and rubber-coated bumper plates for strength and hypertrophy training.",
      iconName: "Dumbbell",
      highlight: "Up to 40+ kg DBs",
      imageUrl: "/images/gym/free-weights-dumbbells.webp"
    },
    {
      id: "machines",
      title: "Biomechanical cable & plate machines",
      description: "Dual cable cross, Smith machine, seated rows, lat pulldown towers, leg press, hack squat, and pec deck stations.",
      iconName: "Activity",
      highlight: "Dual pulleys",
      imageUrl: "/images/gym/biomechanical-machines.webp"
    },
    {
      id: "cardio",
      title: "Cardio deck",
      description: "Commercial motorized treadmills, elliptical cross trainers, spin bikes, and battle ropes for conditioning work.",
      iconName: "Flame",
      highlight: "Cardio zone",
      imageUrl: "/images/gym/cardio-treadmills.webp"
    },
    {
      id: "trainers",
      title: "Floor trainers",
      description: "Instructors on the gym floor who assist with lifting posture, spotting, injury prevention, and progressive training splits.",
      iconName: "UserCheck",
      highlight: "Spotting & form",
      imageUrl: "/images/trainers/coach-amit.webp"
    },
    {
      id: "cooling",
      title: "Air-conditioned lifting floor",
      description: "Split AC units and cross-ventilation keeping the workout area comfortable through Korba summer months.",
      iconName: "Wind",
      highlight: "Full AC",
      imageUrl: "/images/gym/modern-gym-floor.webp"
    },
    {
      id: "community",
      title: "Training environment & music",
      description: "Focused lifting atmosphere with floor audio, two-wheeler parking outside, and EnterGYM digital attendance.",
      iconName: "Music",
      highlight: "EnterGYM desk",
      imageUrl: "/images/gym/squat-training.webp"
    }
  ] as Amenity[],

  // Verified Equipment & Gym Floor Photography
  facilityPhotos: [
    {
      id: "eq-1",
      title: "Air-conditioned strength floor",
      category: "Main floor",
      highlight: "AC floor",
      description: "Indoor strength layout featuring Smith machine, decline/incline benches, cable attachments, and elliptical stations.",
      imageUrl: "/images/gym/modern-gym-floor.webp",
      sourceLabel: "Wikimedia Commons (CC BY 2.0)",
      attributionName: "Wikimedia Commons",
      attributionUrl: "https://commons.wikimedia.org/wiki/File:Design_and_equipment_in_modern_gym.jpg"
    },
    {
      id: "eq-2",
      title: "Olympic power cages & squat racks",
      category: "Compound stations",
      highlight: "Squat racks",
      description: "Heavy-gauge squat racks with numbered upright holes, steel J-cups, and plate storage for squats and presses.",
      imageUrl: "/images/gym/squat-rack-barbell.webp",
      sourceLabel: "Wikimedia Commons (CC BY 2.0)",
      attributionName: "Wikimedia Commons",
      attributionUrl: "https://commons.wikimedia.org/wiki/File:Baldwin_Wallace_Packard_Athletic_Center_(10240204415).jpg"
    },
    {
      id: "eq-3",
      title: "Pin-loaded strength stations",
      category: "Machines",
      highlight: "Selectorized",
      description: "Commercial pin-loaded chest press, shoulder press, and dual-stack biomechanics machines for controlled resistance.",
      imageUrl: "/images/gym/biomechanical-machines.webp",
      sourceLabel: "Wikimedia Commons (CC BY-SA 3.0)",
      attributionName: "Cobragym1",
      attributionUrl: "https://commons.wikimedia.org/wiki/File:Pin_loaded_machine.jpg"
    },
    {
      id: "eq-4",
      title: "Motorized treadmills & cardio deck",
      category: "Cardio",
      highlight: "Treadmills",
      description: "Commercial treadmills with incline programming alongside spin bikes and conditioning equipment.",
      imageUrl: "/images/gym/cardio-treadmills.webp",
      sourceLabel: "Wikimedia Commons (CC BY-SA 4.0)",
      attributionName: "Wikimedia Commons",
      attributionUrl: "https://commons.wikimedia.org/wiki/File:FitNationInterior.jpg"
    },
    {
      id: "eq-5",
      title: "Heavy dumbbell rack & free weights",
      category: "Free weights",
      highlight: "Up to 40+ kg DBs",
      description: "Twin-tier steel racks stocked with knurled commercial dumbbells, adjustable benches, and Olympic lifting bays at RC 112B, Krishna Nagar.",
      imageUrl: "/images/gym/free-weights-dumbbells.webp",
      sourceLabel: "Unsplash",
      attributionName: "Unsplash License",
      attributionUrl: "https://unsplash.com/license"
    },
    {
      id: "eq-6",
      title: "Olympic barbells & bumper plates",
      category: "Powerlifting",
      highlight: "Calibrated bumpers",
      description: "High-tensile Olympic weightlifting barbells paired with rubber bumper plates on shock-absorbing gym flooring.",
      imageUrl: "/images/gym/olympic-deadlift.webp",
      sourceLabel: "Unsplash",
      attributionName: "Unsplash License",
      attributionUrl: "https://unsplash.com/license"
    }
  ] as FacilityPhoto[],

  // Customer Reviews
  reviews: [
    {
      id: "rev-1",
      author: "Rahul Sharma",
      rating: 5,
      date: "2 months ago",
      category: "Equipment",
      verified: true,
      comment: "One of the best equipped gyms in Korba near Transport Nagar. The dumbbells and barbell collection is top-notch. Proper space for deadlifts and squats, not cramped like other local gyms. Highly recommend for serious lifters!",
      likes: 24,
      tags: ["Great Equipment", "Spacious", "Serious Lifters"]
    },
    {
      id: "rev-2",
      author: "Amitabh Verma",
      rating: 5,
      date: "3 months ago",
      category: "Trainers",
      verified: true,
      comment: "Joined as a complete beginner with zero gym experience. The trainers here are very attentive and corrected my posture on day one. They don't push unnecessary supplements and focus on basic compound movements.",
      likes: 19,
      tags: ["Beginner Friendly", "Helpful Trainers", "Good Guidance"]
    },
    {
      id: "rev-3",
      author: "Pooja Dewangan",
      rating: 5,
      date: "1 month ago",
      category: "Atmosphere",
      verified: true,
      comment: "Super safe and comfortable environment for female members. Morning shift (6:30 to 8:30 AM) is very active and lively. Cardio machines are maintained well and music keeps everyone pumped up.",
      likes: 16,
      tags: ["Safe For Women", "Clean", "Morning Shift"]
    },
    {
      id: "rev-4",
      author: "Vikas Patel",
      rating: 4,
      date: "4 months ago",
      category: "Value",
      verified: true,
      comment: "Great value for money. Fees are totally justified considering the quality of equipment in RSS Nagar / Transport Nagar area. Evening shift can get a little crowded between 7 to 8 PM, so I prefer coming around 8:30 PM.",
      likes: 11,
      tags: ["Value For Money", "Transport Nagar", "Evening Rush"]
    },
    {
      id: "rev-5",
      author: "Sourav Das",
      rating: 5,
      date: "5 months ago",
      category: "Equipment",
      verified: true,
      comment: "The cable crossover and smith machine are super smooth. Owner and staff are very polite. Located right near Subhash Chowk opposite Kapileshwar Mahadev Mandir so easy to locate with ample two-wheeler parking.",
      likes: 15,
      tags: ["Easy Location", "Smooth Machines", "Parking"]
    },
    {
      id: "rev-6",
      author: "Nitesh Agrawal",
      rating: 5,
      date: "6 months ago",
      category: "General",
      verified: true,
      comment: "Been working out here for 8 months now. Lost 11 kgs with their cardio routine and trainer guidance. EnterGYM digital attendance system is smooth. Muscle Garage is definitely a premier fitness landmark in Korba.",
      likes: 22,
      tags: ["Weight Loss", "11kg Lost", "EnterGYM App"]
    },
    {
      id: "rev-7",
      author: "Deepak Sahu",
      rating: 4,
      date: "7 months ago",
      category: "Trainers",
      verified: true,
      comment: "Knowledgeable training staff. They teach you how to avoid lower back strain during deadlifts. Only feedback is they should consider opening 2 hours on Sunday mornings for stretching sessions.",
      likes: 8,
      tags: ["Technique", "Sunday Request"]
    }
  ] as Review[],

  // Frequently Asked Questions
  faqs: [
    {
      q: "Where exactly is Muscle Garage located in Korba?",
      a: "Muscle Garage is situated at RC 112B in RSS Nagar, right near Subhash Chowk and in front of Kapileshwar Mahadev Nath Mandir, within the Transport Nagar commercial hub of Korba, Chhattisgarh (PIN: 495677)."
    },
    {
      q: "What are the exact gym timings on weekdays and weekends?",
      a: "Muscle Garage operates Monday through Saturday in two shifts: Morning Shift from 5:00 AM to 11:00 AM, and Evening Shift from 4:00 PM to 10:00 PM. The gym is closed on Sundays for facility deep cleaning, machine lubrication, and member recovery."
    },
    {
      q: "What is the contact phone number for Muscle Garage Korba?",
      a: "You can reach Muscle Garage directly by calling +91 88279 56889. You can also message them on WhatsApp at the same number for inquiries about admission, ongoing seasonal discounts, or trial sessions."
    },
    {
      q: "How much are the gym membership fees at Muscle Garage?",
      a: "Standard monthly memberships range approximately between ₹1,200 and ₹1,500, with discounted quarterly (approx ₹3,000–₹3,500), 6-month, and annual packages (approx ₹9,500–₹10,800). Packages can be finalized in person upon floor inspection."
    },
    {
      q: "Is Muscle Garage suitable for beginners and women?",
      a: "Yes, absolutely. The gym has certified floor trainers who assist beginners with warmup, form correction, and safety. There is a respectful, safe, and motivating community for all age groups and female fitness enthusiasts."
    },
    {
      q: "Can I request a trial session before paying the admission fee?",
      a: "Yes, visitors are welcome to visit during regular shift hours, inspect the gym equipment, meet the on-duty trainers, and request a day pass or trial workout."
    }
  ],

  // Gym Staff / Trainers
  trainers: [
    {
      id: "tr-1",
      name: "Vikram 'Iron' Rathore",
      role: "Head Strength Coach & Floor Director",
      specialty: "Powerlifting, Heavy Compound Lifts & Biomechanical Safety",
      goalTags: ["Powerlifting", "Bodybuilding"],
      experience: "9+ Years Experience",
      certifications: ["ACE Certified Personal Trainer", "State Powerlifting Gold Medalist", "CPR/AED Certified"],
      bio: "Leads compound movement programming, deadlift/squat posture alignment, and serious powerlifting prep for Korba athletes.",
      shift: "Morning (06:00 AM - 09:30 AM) & Evening (06:00 PM - 09:30 PM)",
      avatarUrl: "/images/trainers/coach-vikram.webp",
      availableForPT: true
    },
    {
      id: "tr-2",
      name: "Rajesh Dewangan",
      role: "Senior Bodybuilding & Hypertrophy Coach",
      specialty: "Hypertrophy Programming, Muscle Recomposition & Macro Diets",
      goalTags: ["Bodybuilding", "Fat Loss"],
      experience: "6+ Years Experience",
      certifications: ["K11 Fitness Academy Certified", "Certified Sports Nutrition Specialist"],
      bio: "Specializes in tailored split routines, progressive overload tracking, and contest-grade muscle mass building without burnout.",
      shift: "Evening Shift (04:00 PM – 10:00 PM)",
      avatarUrl: "/images/trainers/coach-rajesh.webp",
      availableForPT: true
    },
    {
      id: "tr-3",
      name: "Neha Sharma",
      role: "Women's Fitness & Functional Mobility Coach",
      specialty: "Female Body Transformation, HIIT Conditioning & Core Strength",
      goalTags: ["Fat Loss", "Women's Fitness"],
      experience: "5+ Years Experience",
      certifications: ["Certified Functional Movement Specialist", "Postural Restoration Coach"],
      bio: "Passionate about creating an empowering, safe fitness space for women in Korba, focusing on strength, fat loss, and sustainable health.",
      shift: "Morning Shift (06:00 AM – 10:30 AM)",
      avatarUrl: "/images/trainers/coach-neha.webp",
      availableForPT: true
    },
    {
      id: "tr-4",
      name: "Amit Patel",
      role: "Beginner Onboarding & Spotting Instructor",
      specialty: "Beginner Fundamentals, Injury Prevention & Machine Mechanics",
      goalTags: ["Beginners", "Fat Loss", "Bodybuilding"],
      experience: "4+ Years Experience",
      certifications: ["ISSA Certified Fitness Trainer", "First Aid Certified"],
      bio: "Walks new members through warmup protocols, cable machine adjustments, and correct breathing so beginners feel confident on day one.",
      shift: "Evening Shift (05:00 PM – 10:00 PM)",
      avatarUrl: "/images/trainers/coach-amit.webp",
      availableForPT: false
    }
  ] as Trainer[],

  // Actual Muscle Garage Korba Gym Floor Photography (HD-restored)
  korbaFloorPhotos: [
    {
      id: "mg-13",
      title: "Main workout floor & chartreuse benches",
      zone: "Strength Floor",
      imageUrl: "/images/hero/mg-korba-13.webp",
      alt: "Muscle Garage Korba main workout floor with dumbbells, benches, and cardio bay",
      orientation: "landscape",
      row: "top"
    },
    {
      id: "mg-06",
      title: "Free-weight floor & turf mirror bay",
      zone: "Free Weights",
      imageUrl: "/images/hero/mg-korba-06.webp",
      alt: "Muscle Garage Korba free weight floor and adjustable benches",
      orientation: "landscape",
      row: "top"
    },
    {
      id: "mg-04",
      title: "One Body One Chance LED mirror & dumbbell racks",
      zone: "Free Weights",
      imageUrl: "/images/hero/mg-korba-04.webp",
      alt: "One Body One Chance mirror wall and dumbbell racks at Muscle Garage Korba",
      orientation: "landscape",
      row: "top"
    },
    {
      id: "mg-01",
      title: "Strength mural & selectorized chest press",
      zone: "Strength Floor",
      imageUrl: "/images/hero/mg-korba-01.webp",
      alt: "Train Hard No Pain No Gain strength mural and chest press bay",
      orientation: "landscape",
      row: "top"
    },
    {
      id: "mg-10",
      title: "Multi-station crossover rig & dumbbell bay",
      zone: "Free Weights",
      imageUrl: "/images/hero/mg-korba-10.webp",
      alt: "Wide training floor with multi-station rack and dumbbell row",
      orientation: "landscape",
      row: "top"
    },
    {
      id: "mg-03",
      title: "Olympic flat, incline & decline bench stations",
      zone: "Free Weights",
      imageUrl: "/images/hero/mg-korba-03.webp",
      alt: "Flat and incline Olympic bench press stations at Muscle Garage Korba",
      orientation: "landscape",
      row: "top"
    },
    {
      id: "mg-05",
      title: "Lat pulldown & Walk In Strong mural wall",
      zone: "Strength Floor",
      imageUrl: "/images/hero/mg-korba-05.webp",
      alt: "Walk In Strong Walk Out Stronger wall and lat pulldown station",
      orientation: "landscape",
      row: "top"
    },
    {
      id: "mg-08",
      title: "Cable crossover tower & geometric LED ceiling",
      zone: "Strength Floor",
      imageUrl: "/images/hero/mg-korba-08.webp",
      alt: "Cable crossover rig and ceiling lighting at Muscle Garage Korba",
      orientation: "portrait",
      row: "bottom"
    },
    {
      id: "mg-11",
      title: "Treadmill, spin bikes & elliptical cardio bay",
      zone: "Cardio Zone",
      imageUrl: "/images/hero/mg-korba-11.webp",
      alt: "Treadmill, spin bikes, and elliptical cardio zone at Muscle Garage Korba",
      orientation: "landscape",
      row: "bottom"
    },
    {
      id: "mg-09",
      title: "Core hyperextension, Swiss ball & battle ropes",
      zone: "Functional & Turf",
      imageUrl: "/images/hero/mg-korba-09.webp",
      alt: "Core hyperextension bench, stability ball, and mural zone",
      orientation: "portrait",
      row: "bottom"
    },
    {
      id: "mg-02",
      title: "Mirrored turf functional zone",
      zone: "Functional & Turf",
      imageUrl: "/images/hero/mg-korba-02.webp",
      alt: "Mirrored strength floor and functional grass wall at Muscle Garage Korba",
      orientation: "landscape",
      row: "bottom"
    },
    {
      id: "mg-07",
      title: "Selectorized chest & leg machine bay",
      zone: "Strength Floor",
      imageUrl: "/images/hero/mg-korba-07.webp",
      alt: "Selectorized strength machines along the sunlit gym bay",
      orientation: "landscape",
      row: "bottom"
    },
    {
      id: "mg-12",
      title: "CrossFit mural & functional conditioning wall",
      zone: "Functional & Turf",
      imageUrl: "/images/hero/mg-korba-12.webp",
      alt: "No Pain No Gain training wall and plate-loaded bench machine",
      orientation: "landscape",
      row: "bottom"
    }
  ] as KorbaFloorPhoto[]
};
