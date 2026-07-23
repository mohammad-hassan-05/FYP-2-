const Search = ({ setParPage, setSearchValue, searchValue }) => {
  return (
    <div className="flex justify-between items-center">
      <select
        onChange={(e) => setParPage(parseInt(e.target.value))}
        className="px-4 py-2 focus:border-white outline-none bg-[#145a30] border border-[#2d9e5f]/40 rounded-md text-white"
      >
        <option value="5">5</option>
        <option value="10">10</option>
        <option value="20">20</option>
      </select>

      <input
        onChange={(e) => setSearchValue(e.target.value)}
        value={searchValue}
        className="px-4 py-2 focus:border-white outline-none bg-[#145a30] border border-[#2d9e5f]/40 rounded-md text-white"
        type="text"
        placeholder="search"
      />
    </div>
  );
};
export default Search;
