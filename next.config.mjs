/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/login.html', destination: '/login', permanent: true },
      { source: '/signup.html', destination: '/signup', permanent: true },
      { source: '/dashboard.html', destination: '/dashboard', permanent: true },
      { source: '/create-submission.html', destination: '/submissions/create', permanent: true },
      { source: '/submissions.html', destination: '/submissions', permanent: true },
      { source: '/submission-details.html', destination: '/submissions', permanent: false },
      { source: '/review-request.html', destination: '/review-requests', permanent: true },
      { source: '/payment.html', destination: '/payment', permanent: false },
      { source: '/admin/index.html', destination: '/admin', permanent: true },
      { source: '/admin/submissions.html', destination: '/admin/submissions', permanent: true },
      { source: '/admin/submission-details.html', destination: '/admin/submissions', permanent: false },
      { source: '/admin/review-request.html', destination: '/admin/submissions', permanent: false },
      { source: '/admin/complete-review.html', destination: '/admin/submissions', permanent: false },
    ];
  },
};

export default nextConfig;
