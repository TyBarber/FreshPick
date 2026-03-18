import { useEffect, useState } from "react";

function App() {
  const [produce, setProduce] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  useEffect(() => {
    fetch("http://localhost:5000/api/produce")
      .then((res) => res.json())
      .then((data) => setProduce(data))
      .catch((err) => console.error("Error fetching produce:", err));
  }, []);

  // Determine in-season status
  const getSeasonStatus = (start, end) => {
    const currentMonth = new Date().getMonth() + 1;

    if (start <= end) {
      if (currentMonth >= start && currentMonth <= end) return "In Season";
      if (currentMonth === start - 1 || currentMonth === start + 11) return "Coming Soon";
      if (currentMonth === end + 1 || currentMonth === end - 11) return "Leaving Season";
    } else {
      if (currentMonth >= start || currentMonth <= end) return "In Season";
      if (currentMonth === (start - 1 === 0 ? 12 : start - 1)) return "Coming Soon";
      if (currentMonth === (end + 1 > 12 ? 1 : end + 1)) return "Leaving Season";
    }
    return "Out of Season";
  };

  // Assign color to badges
  const getBadgeColor = (status) => {
    switch (status) {
      case "In Season":
        return "bg-green-500";
      case "Coming Soon":
        return "bg-yellow-400";
      case "Leaving Season":
        return "bg-orange-400";
      default:
        return "bg-gray-300";
    }
  };

  const filteredProduce = produce.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === "all" || item.type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-5xl font-extrabold text-green-600 mb-6 text-center">
        FreshPick
      </h1>

      {/* Search + Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8 justify-center">
        <input
          type="text"
          placeholder="Search produce..."
          className="p-3 border rounded-lg w-full md:w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="p-3 border rounded-lg"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">All Produce</option>
          <option value="fruit">Fruits</option>
          <option value="vegetable">Vegetables</option>
        </select>
      </div>

      {/* Produce Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filteredProduce.map((item) => {
          const status = getSeasonStatus(item.seasonStart, item.seasonEnd);
          return (
            <div
              key={item.id}
              className="border-2 border-yellow-400 rounded-lg p-4 bg-white shadow hover:shadow-xl transition transform hover:scale-105"
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-32 object-contain rounded-md mb-4"
              />

              <h2 className="text-xl font-semibold text-green-700">{item.name}</h2>
              <p className="text-gray-600 capitalize">{item.type}</p>

              {/* Colored season badge */}
              <span
                className={`inline-block px-3 py-1 mt-2 text-white rounded-full text-sm ${getBadgeColor(status)}`}
              >
                {status}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default App;