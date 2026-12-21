export default function StatCard({ title, value }) {
  return (
    <div className="bg-white p-5 md:p-8 rounded-2xl shadow-md hover:shadow-xl transition duration-300">
      <p className="text-gray-500 text-sm mb-2">{title}</p>
      <h3 className="text-3xl font-bold text-gray-800">{value}</h3>
    </div>
  );
}
