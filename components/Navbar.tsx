export default function Navbar() {
  return (
    <div className="flex justify-between items-center p-4 border-b">
      <h1 className="text-xl font-bold">Cinephorium</h1>

      <div className="flex gap-4">
        <button>Home</button>
        <button>My List</button>
      </div>
    </div>
  );
}