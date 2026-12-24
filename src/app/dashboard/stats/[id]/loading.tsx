export default function Loading() {
  return (
    <div className="container px-8 md:px-0 md:mx-auto space-y-2 py-10 animate-pulse">
      <div className="mb-8 space-y-2">
        <div className="h-7 bg-gray-200 rounded w-48"></div>
        <div className="h-4 bg-gray-100 rounded w-64"></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="h-24 bg-gray-100 rounded-lg"></div>
        <div className="h-24 bg-gray-100 rounded-lg"></div>
        <div className="h-24 bg-gray-100 rounded-lg"></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="h-48 bg-gray-100 rounded-lg"></div>
        <div className="h-48 bg-gray-100 rounded-lg"></div>
      </div>
    </div>
  );
}
