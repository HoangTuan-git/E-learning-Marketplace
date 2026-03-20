import type { Course } from "../instructor/instructor-types";

export interface InstructorApplication {
  id: string;
  fullName: string;
  dob: string;
  shortBio: string;
  experience: string;
  expertise: string;
  education: string;
  portfolioUrl: string;
  certificates: string[];
  idPhotoUrl: string;
  avatarUrl: string;
  submittedAt: string;
  status: "pending" | "approved" | "rejected";
  rejectReason?: string;
}

export const mockInstructorApplications: InstructorApplication[] = [
  {
    id: "ins1",
    fullName: "Nguyễn Minh Tuấn",
    dob: "1992-03-15",
    shortBio: "Kỹ sư phần mềm với 7 năm kinh nghiệm tại các công ty công nghệ hàng đầu Việt Nam. Đam mê chia sẻ kiến thức lập trình.",
    experience: "7 năm kinh nghiệm: 3 năm tại FPT Software, 2 năm tại VNG, 2 năm tại Grab Vietnam. Chuyên về backend development với Node.js và Go.",
    expertise: "Node.js, Go, Microservices, Docker, Kubernetes",
    education: "university",
    portfolioUrl: "https://linkedin.com/in/minhtuan-dev",
    certificates: [
      "AWS Certified Solutions Architect",
      "Google Cloud Professional Developer",
    ],
    idPhotoUrl: "https://i.pravatar.cc/300?img=33",
    avatarUrl: "https://i.pravatar.cc/150?img=33",
    submittedAt: "2026-03-15T10:30:00Z",
    status: "pending",
  },
  {
    id: "ins2",
    fullName: "Trần Thị Hương",
    dob: "1995-08-22",
    shortBio: "Chuyên gia UI/UX Design với nhiều năm làm việc tại các agency thiết kế quốc tế.",
    experience: "5 năm kinh nghiệm: 3 năm tại Saigon Technology, 2 năm freelancer cho các khách hàng Mỹ và Nhật. Thành thạo Figma, Sketch, Adobe XD.",
    expertise: "UI/UX Design, Figma, Adobe Creative Suite, Design System",
    education: "university",
    portfolioUrl: "https://dribbble.com/huong-design",
    certificates: [
      "Google UX Design Professional Certificate",
      "Interaction Design Foundation Certificate",
    ],
    idPhotoUrl: "https://i.pravatar.cc/300?img=44",
    avatarUrl: "https://i.pravatar.cc/150?img=44",
    submittedAt: "2026-03-16T14:20:00Z",
    status: "pending",
  },
  {
    id: "ins3",
    fullName: "Lê Đức Anh",
    dob: "1988-11-05",
    shortBio: "Data Scientist tại một công ty fintech lớn, giảng viên thỉnh giảng tại ĐH Bách Khoa.",
    experience: "10 năm kinh nghiệm trong lĩnh vực Data Science và Machine Learning. Đã đào tạo hơn 500 học viên offline.",
    expertise: "Python, Machine Learning, Deep Learning, Data Analysis, SQL",
    education: "postgrad",
    portfolioUrl: "https://github.com/ducanh-ds",
    certificates: [
      "IBM Data Science Professional Certificate",
      "Deep Learning Specialization - Coursera",
      "Thạc sĩ Khoa học máy tính - ĐH Bách Khoa",
    ],
    idPhotoUrl: "https://i.pravatar.cc/300?img=55",
    avatarUrl: "https://i.pravatar.cc/150?img=55",
    submittedAt: "2026-03-17T09:10:00Z",
    status: "pending",
  },
];

export const mockPendingCourses: Course[] = [
  {
    id: "course-p1",
    title: "Node.js & Microservices: Từ cơ bản đến triển khai",
    slug: "nodejs-microservices-tu-co-ban-den-trien-khai",
    description: "Khoá học toàn diện về xây dựng hệ thống Microservices với Node.js. Học viên sẽ được hướng dẫn từ kiến trúc monolith đến microservices, sử dụng Docker, Kubernetes để triển khai trên cloud.",
    objectives: [
      "Hiểu kiến trúc Microservices và khi nào nên sử dụng",
      "Xây dựng REST API với Express.js và NestJS",
      "Triển khai hệ thống lên AWS/GCP với Docker & Kubernetes",
    ],
    requirements: [
      "Biết cơ bản JavaScript/TypeScript",
      "Có kiến thức nền tảng về HTTP và API",
    ],
    outcomes: [
      "Có thể thiết kế và xây dựng hệ thống microservices",
      "Tự tin apply vị trí Backend Developer / DevOps",
    ],
    topicId: "web",
    thumbnailUrl: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400",
    basePrice: 1299000,
    salePrice: 899000,
    sections: [
      {
        id: "ps1", title: "Giới thiệu & Cài đặt môi trường", orderIndex: 0,
        lessons: [
          { id: "pl1", title: "Tổng quan về Microservices", orderIndex: 0, videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", durationSec: 720, isPreview: true, resources: [{ id: "pr1", type: "LINK", name: "Slide bài giảng", url: "https://docs.google.com/presentation/d/example" }] },
          { id: "pl2", title: "Cài đặt Node.js và Docker", orderIndex: 1, videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", durationSec: 540, isPreview: false, resources: [] },
          { id: "pl3", title: "Khởi tạo project đầu tiên", orderIndex: 2, videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", durationSec: 900, isPreview: false, resources: [{ id: "pr2", type: "FILE", name: "starter-code.zip", url: "#" }] },
        ],
      },
      {
        id: "ps2", title: "Xây dựng REST API với Express.js", orderIndex: 1,
        lessons: [
          { id: "pl4", title: "Express.js cơ bản", orderIndex: 0, videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", durationSec: 1200, isPreview: false, resources: [] },
          { id: "pl5", title: "Middleware và Error Handling", orderIndex: 1, videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", durationSec: 960, isPreview: false, resources: [] },
          { id: "pl6", title: "Kết nối MongoDB", orderIndex: 2, videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", durationSec: 840, isPreview: false, resources: [{ id: "pr3", type: "LINK", name: "MongoDB Atlas Guide", url: "https://mongodb.com/atlas" }] },
        ],
      },
      {
        id: "ps3", title: "Docker & Kubernetes", orderIndex: 2,
        lessons: [
          { id: "pl7", title: "Docker cơ bản: Image & Container", orderIndex: 0, videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", durationSec: 1080, isPreview: false, resources: [] },
          { id: "pl8", title: "Docker Compose cho Microservices", orderIndex: 1, videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", durationSec: 1320, isPreview: false, resources: [{ id: "pr4", type: "FILE", name: "docker-compose-examples.zip", url: "#" }] },
        ],
      },
    ],
    coupons: [],
    status: "pending",
  },
  {
    id: "course-p2",
    title: "Figma Master: Thiết kế UI/UX chuyên nghiệp",
    slug: "figma-master-thiet-ke-uiux-chuyen-nghiep",
    description: "Khoá học thiết kế UI/UX từ A-Z với Figma. Từ wireframe, mockup đến prototype tương tác và handoff cho developer.",
    objectives: [
      "Thành thạo Figma từ cơ bản đến nâng cao",
      "Tạo Design System hoàn chỉnh",
      "Thiết kế responsive cho web và mobile",
    ],
    requirements: [
      "Không cần kinh nghiệm thiết kế trước đó",
      "Máy tính có kết nối internet",
    ],
    outcomes: [
      "Có portfolio thiết kế ấn tượng",
      "Sẵn sàng cho vị trí UI/UX Designer Junior",
    ],
    topicId: "design",
    thumbnailUrl: "https://images.unsplash.com/photo-1609921212029-bb5a28e60960?w=400",
    basePrice: 999000,
    salePrice: 699000,
    sections: [
      {
        id: "ds1", title: "Làm quen với Figma", orderIndex: 0,
        lessons: [
          { id: "dl1", title: "Figma là gì? Tại sao chọn Figma?", orderIndex: 0, videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", durationSec: 480, isPreview: true, resources: [] },
          { id: "dl2", title: "Giao diện và công cụ cơ bản", orderIndex: 1, videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", durationSec: 900, isPreview: true, resources: [{ id: "dr1", type: "LINK", name: "Figma Shortcuts", url: "https://figma.com/shortcuts" }] },
        ],
      },
      {
        id: "ds2", title: "Auto Layout & Components", orderIndex: 1,
        lessons: [
          { id: "dl3", title: "Auto Layout chuyên sâu", orderIndex: 0, videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", durationSec: 1500, isPreview: false, resources: [] },
          { id: "dl4", title: "Tạo Component & Variants", orderIndex: 1, videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", durationSec: 1200, isPreview: false, resources: [] },
        ],
      },
    ],
    coupons: [],
    status: "pending",
  },
];