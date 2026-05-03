import React, { useState, useEffect } from 'react';
import '../styles/Doctor_Dashboard_page.css';
import { useNavigate } from "react-router-dom";

export const Doctors_Dashboard_page = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [locationFilter, setLocationFilter] = useState('');
  
  const [currentPartners, setCurrentPartners] = useState([]);
  const [requestsSent, setRequestsSent] = useState([]);
  const [requestsReceived, setRequestsReceived] = useState([]);
  
  const currentDoctorName = localStorage.getItem('doctorName') || 'Doctor';

  const fetchDoctors = () => {
    fetch('http://localhost:5000/doctors')
      .then(res => res.json())
      .then(data => {
        setDoctors(data);
        const me = data.find(d => d.name === currentDoctorName);
        if (me) {
            setCurrentPartners(me.trustedPartners || []);
            setRequestsSent(me.partnerRequestsSent || []);
            setRequestsReceived(me.partnerRequestsReceived || []);
        }
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchDoctors();
  }, [currentDoctorName]);

  const handleLogout = () => {
    localStorage.removeItem('doctorName');
    navigate('/login');
  };

  const handleTogglePartner = (partnerName) => {
    fetch('http://localhost:5000/doctor_partner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doctorName: currentDoctorName, partnerName })
    })
    .then(res => res.json())
    .then(data => {
        alert(data.message);
        fetchDoctors(); // Refresh state
    })
    .catch(err => console.error(err));
  };

  const handleRespondRequest = (requesterName, action) => {
    fetch('http://localhost:5000/doctor_partner_respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doctorName: currentDoctorName, requesterName, action })
    })
    .then(res => res.json())
    .then(data => {
        alert(data.message);
        fetchDoctors(); // Refresh state
    })
    .catch(err => console.error(err));
  };

  const filteredDoctors = doctors.filter(doc => 
    doc.name !== currentDoctorName && 
    (locationFilter === '' || (doc.location && doc.location.toLowerCase().includes(locationFilter.toLowerCase())))
  );

  return (
    <div className='main_div doc_dashboard_bg'>

      <div className='contact_bar'>
        <div className='left_div'>
          <p>✉ contact@example.com</p>
          <p>🕻 +91 548 369 25</p>
        </div>
        <div className='right_div'>
        </div>
      </div>

      <div className='nav_bar'>
        <div className='left_nav'>
          <h2>MedGaurd</h2>
        </div>
        <div className='right_nav'>
          <a href="/home">Home</a>
          <a>About</a>
          <a>Patients</a>
          <a>Appointments</a>
          <button className='nav_button' onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-header">
            <h1>Welcome, {currentDoctorName}</h1>
            <p>Here is your daily overview</p>
        </div>
        
        {requestsReceived.length > 0 && (
            <div className="requests-section" style={{background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px', padding: '20px', marginBottom: '20px'}}>
                <h3 style={{color: '#d97706', marginTop: 0}}>Partner Requests ({requestsReceived.length})</h3>
                <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
                    {requestsReceived.map((reqName, idx) => (
                        <div key={idx} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', padding: '10px 15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)'}}>
                            <span><strong>Dr. {reqName}</strong> wants to be your trusted partner.</span>
                            <div style={{display: 'flex', gap: '10px'}}>
                                <button onClick={() => handleRespondRequest(reqName, 'accept')} style={{background: '#10b981', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer'}}>Accept</button>
                                <button onClick={() => handleRespondRequest(reqName, 'reject')} style={{background: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer'}}>Reject</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        <div className="dashboard-stats">
            <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-info">
                    <h3>Total Patients</h3>
                    <h2>1,245</h2>
                </div>
            </div>
            <div className="stat-card">
                <div className="stat-icon">📅</div>
                <div className="stat-info">
                    <h3>Appointments Today</h3>
                    <h2>12</h2>
                </div>
            </div>
            <div className="stat-card" style={{gridColumn: 'span 2'}}>
                <div className="stat-icon">🤝</div>
                <div className="stat-info" style={{width: '100%'}}>
                    <h3>Trusted Partners</h3>
                    <div style={{display: 'flex', gap: '5px', flexWrap: 'wrap', marginTop: '5px'}}>
                        {currentPartners.length > 0 ? currentPartners.map((p, idx) => (
                            <span key={idx} style={{background: '#e0f2fe', color: '#0369a1', padding: '6px 12px', borderRadius: '4px', fontSize: '0.9rem', fontWeight: 'bold'}}>
                                Dr. {p}
                            </span>
                        )) : <span style={{fontSize: '1rem', color: '#64748b'}}>None Selected</span>}
                    </div>
                </div>
            </div>
        </div>

        <div className="partners-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Find Trusted Partners</h2>
                <input 
                    type="text" 
                    placeholder="Filter by location (e.g. New York)" 
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="location-filter-input"
                />
            </div>
            
            <div className="partners-grid">
                {filteredDoctors.length > 0 ? filteredDoctors.map((doc, index) => {
                    const isPartner = currentPartners.includes(doc.name);
                    const isRequestSent = requestsSent.includes(doc.name);

                    let buttonClass = "action-btn";
                    let buttonText = "Request Partner";

                    if (isPartner) {
                        buttonClass += " selected";
                        buttonText = "Remove Partner";
                    } else if (isRequestSent) {
                        buttonClass += " pending";
                        buttonText = "Cancel Request";
                    }

                    return (
                    <div className="partner-card" key={index}>
                        <div className="partner-avatar">{doc.name.substring(0, 2).toUpperCase()}</div>
                        <div className="partner-info">
                            <h4>Dr. {doc.name}</h4>
                            <p>{doc.sp} • {doc.location || 'Unknown Location'}</p>
                            <p style={{fontSize: '0.8rem', color: '#64748b'}}>{doc.exp} Yrs Exp • {doc.Degrees}</p>
                        </div>
                        <button 
                            className={buttonClass}
                            onClick={() => handleTogglePartner(doc.name)}
                        >
                            {buttonText}
                        </button>
                    </div>
                )}) : (
                    <p style={{color: '#64748b'}}>No other doctors found in this location.</p>
                )}
            </div>
        </div>

      </div>
    </div>
  )
}
