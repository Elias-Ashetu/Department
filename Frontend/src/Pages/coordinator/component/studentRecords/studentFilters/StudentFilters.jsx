import { useEffect, useState } from "react";


import { Search } from "lucide-react"
import { getRegions } from "../../../../../services/coordinator/coordinatorServices";
import "./StudentFilters.css";

const StudentSearchFilter =  ({
    searchTerm,
    setSearchTerm,
    gender,
    setGender,
    regionId,
    setRegionId,
}) => {
  const [regions, setRegions] = useState([]);
  const [loadingRegions, setLoadingRegions] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function fetchRegions() {
        try {
            const result = await getRegions({ isActive: true});
            if(isMounted) {
                setRegions(result || []);
            }

        } catch (error) {
            console.error("Failed to load regions:", error);
        } finally {
            if(isMounted) {
                setLoadingRegions(false);
            }
        }
    }

    fetchRegions();
    return () => {
        setLoadingRegions(false);
    }
  }, [])


  
  return (
    <div className="students-filter-search">
        <div className="search-filter-box">
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by student name or university student ID..." 
            />
          <button className="search-btn"><Search size={18} /></button>
        </div>

        <div className="filter-box">
            <label htmlFor="gender">Gender</label>
            <select 
              id="gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
            >
                <option value="">all</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
            </select>
        </div>

        <div className="filter-box">
            <label htmlFor="region-id">Region</label>
            <select
              id="region-id"
              value={regionId}
              onChange={(e) => setRegionId(e.target.value)}
            >
                <option value="">{loadingRegions ? "Loading regions..." : "All"}</option>
                {regions.map(region => (
                    <option key={region.id} value={region.id}>{region.name}</option>
                ))}
                
            </select>
        </div>

       
      </div>
  )
}

export default StudentSearchFilter
