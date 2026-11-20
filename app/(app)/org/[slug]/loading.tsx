// Suspense boundary for this segment's pages: with cacheComponents every
// page that reads the DB or session needs one to navigate without blocking.
export { PageSkeleton as default } from "@/components/skeletons/page-skeleton"
