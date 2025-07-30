import React, { useEffect, useState } from 'react';
import ResponsiveHeader from './tools/responsiveHeader';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from './tools/AppContext';
import Loader from './tools/loader';

const Individuals = () => {
  const navigate = useNavigate();
  const { data, setData } = useAppContext();
  const [ users, setUsers ] = useState();
  const [loading, setLoading] = useState(true);

  const tdStyle = {
  padding: "10px",
  borderBottom: "1px solid #eee",
  color: "#333"
};

  // const response2 =  await fetch(`${import.meta.env.VITE_API_URL_2}/messageSeenAdmin`, {
  //   method:"PUT",
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(obj),   
  // })
  // if (!response2.ok) throw new Error('Failed to fetch messages');

  // const data2 = await response2.json();

  // console.log(data2)

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/verifyAdmin`, {
        method: "GET",
        credentials: "include"
      });
      const adminData = await response.json();

      if (!adminData || (adminData && adminData.message === "Please log in again.")) {
        navigate("/login");
        setData(null); // Clear data if not logged in
        return;
      } else {
        // console.log(adminData);
        const usersData = await fetchAllUsersData();
        const paymentsData = await fetchAllPaymentsData();

        // console.log(usersData)
        setUsers(usersData)

        usersData.forEach(async(item, i)=>{
          const response2 =  await fetch(`${import.meta.env.VITE_API_URL}/editGobdUserSeen`, {
              method:"PUT",
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({userId:item.id}),   
            })
            if (!response2.ok) throw new Error('Failed to fetch messages');
          
            const data2 = await response2.json();
          
      })
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscription = async (userId) => {
  // const newStatus = currentStatus === "active" ? "inactive" : "active";
  setLoading(true);
  try {
     const response = await fetch(`${import.meta.env.VITE_API_URL}/editUserSub`, {
        method: "PUT",
        credentials: "include",
        body: JSON.stringify({ userId: userId }),
        headers: { 'Content-Type': 'application/json' }
      });

      const res = await response.json();
    setLoading(false);
   if (res.message === "Subscription status activated") {
  window.location.reload();
} else {
  alert(res.message);
}
  } catch (error) {
    setLoading(false);
    console.error("Failed to update subscription:", error);
  }
};

  const handleUnsubscription = async (userId) => {
    setLoading(true)
  // const newStatus = currentStatus === "active" ? "inactive" : "active";
  try {
     const response = await fetch(`${import.meta.env.VITE_API_URL}/editUserUnsub`, {
        method: "PUT",
        credentials: "include",
        body: JSON.stringify({ userId: userId }),
        headers: { 'Content-Type': 'application/json' }
      });
   const res = await response.json();
      setLoading(false)
   if (res.message === "Subscription status deactivated") {
  window.location.reload();
} else {
  alert(res.message);
}

    // console.log(res.data);
    // fetchUsers(); // or update the state manually
  } catch (error) {
    setLoading(false)
    console.error("Failed to update subscription:", error);
  }
};

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString();
};


  useEffect(() => {
    fetchData();
  }, []);

  // const handleRowClick = (id) => {
  //   navigate(`/individualsRequest`); // Pass the id to the route
  // };


  return (
    <div>
      <ResponsiveHeader />
      <div className="container">
      {loading ? (
            <Loader/>
          ) : (
            <div>
              {/* Add any additional content you want to show when data is loaded */}
            </div>
          )}
       <div className="containerIndividuals">
  <div className="section1 mb-6">
    <div className="head">
      <h2 className="text-2xl font-semibold">Key Metrics</h2>
    </div>
    <div className="metrics">
      {/* Optional metrics summary here */}
    </div>
  </div>

  <div className="tableSection overflow-x-auto">
   <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "20px", fontFamily: "Arial, sans-serif", fontSize: "14px" }}>
  <thead style={{ backgroundColor: "#f5f5f5", textAlign: "left" }}>
    <tr>
      {["Request ID", "Individual Name", "Car Make", "Car Year", "Car Brand", "Car Engine", "Phone", "Status", "Date Registered", "Action"].map((head, i) => (
        <th key={i} style={{ padding: "12px", borderBottom: "1px solid #ddd", color: "#333" }}>{head}</th>
      ))}
    </tr>
  </thead>
  <tbody>
    {users && users.length > 0 ? (
      users
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .map((user) => (
          <tr key={user.id} style={{ borderBottom: "1px solid #eee", backgroundColor: "#fff", transition: "background 0.2s", cursor: "pointer" }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f9f9f9"} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#fff"}>
            <td style={tdStyle}>{user.id}</td>
            <td style={tdStyle}>{user.username}</td>
            <td style={tdStyle}>{user.car_make}</td>
            <td style={tdStyle}>{user.car_year}</td>
            <td style={tdStyle}>{user.car_model}</td>
            <td style={tdStyle}>{user.engine_type}</td>
            <td style={tdStyle}>{user.phone}</td>
            <td style={tdStyle}>
              <span style={{
                padding: "4px 10px",
                borderRadius: "999px",
                fontSize: "12px",
                backgroundColor: user.subscription_status === "active" ? "#d1fae5" : "#fee2e2",
                color: user.subscription_status === "active" ? "#065f46" : "#991b1b",
              }}>
                {user.subscription_status === "active" ? "Active" : "Inactive"}
              </span>
            </td>
            <td style={tdStyle}>{formatDate(user.created_at)}</td>
            <td style={tdStyle}>
              <button
                onClick={() =>
                  user.subscription_status === "active"
                    ? handleUnsubscription(user.id)
                    : handleSubscription(user.id)
                }
                style={{
                  padding: "6px 12px",
                  fontSize: "13px",
                  borderRadius: "6px",
                  border: "none",
                  cursor: "pointer",
                  backgroundColor: user.subscription_status === "active" ? "#dc2626" : "#2563eb",
                  color: "#fff",
                  transition: "background 0.3s",
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = user.subscription_status === "active" ? "#b91c1c" : "#1e40af"}
                onMouseLeave={(e) => e.target.style.backgroundColor = user.subscription_status === "active" ? "#dc2626" : "#2563eb"}
              >
                {user.subscription_status === "active" ? "Unsubscribe" : "Activate"}
              </button>
            </td>
          </tr>
        ))
    ) : (
      <tr>
        <td colSpan={10} style={{ textAlign: "center", padding: "30px", color: "#888" }}>
          No users in the database.
        </td>
      </tr>
    )}
  </tbody>
</table>

  </div>
</div>

      </div>
    </div>
  );
};

// Wrapper component to handle context
const IndividualsWrapper = () => {
  const { data, setData } = useAppContext();
  return <Individuals data={data} setData={setData} />;
};

export default IndividualsWrapper;

// Fetching all users data
const fetchAllUsersData = async () => {
  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/getAllUsers`, {
      method: "GET",
      credentials: "include"
    });
    return await response.json() || [];
  } catch (error) {
    console.error('Error fetching users data:', error);
    return [];
  }
};

// Fetching all payments data
const fetchAllPaymentsData = async () => {
  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/getPayments`, {
      method: "GET",
      credentials: "include"
    });
    return await response.json() || [];
  } catch (error) {
    console.error('Error fetching payments data:', error);
    return [];
  }
};

function formatDate(input) {
  // Create a new Date object using the input string
  const date = new Date(input);

  // Get individual date components
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  // Format the date as "Day, Month Date, Year - HH:MM:SS"
  return `${month}/${day}/${year} ${hours}:${minutes}:${seconds}`;
}
