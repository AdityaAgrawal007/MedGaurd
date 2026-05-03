import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Login_page.css";

const Login_page = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('patient');
  const navigate = useNavigate();

  function handleLogin(e) {
    e.preventDefault();

    let endpoint = role === 'doctor' ? 'http://localhost:5000/doctor_login' : 'http://localhost:5000/login';
    let payload = role === 'doctor' ? { name: email } : { email: email, password: password };

    fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    })
      .then(res => {
        if (res.ok) {
          return res.json();
        } else {
          throw new Error("Invalid credentials");
        }
      })
      .then(data => {
        console.log("Server response: ", data);
        if (role === 'doctor') {
            localStorage.setItem('doctorName', email);
            navigate('/doctor_dashboard');
        } else {
            navigate('/home'); 
        }
      })
      .catch(err => {
        alert("Login failed: " + err.message);
        console.error("Error: ", err);
      });
  }

  return (
    <div>
    <div className='main_div'>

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
                    <a>Home</a>
                    <a>About</a>
                    <a>Services</a>
                    <a>Contact</a>
                    <button className='nav_button'>Get Started</button>
                </div>
            </div>
            </div>
    <div className="login-registration-container">
      <form className="registration-form login-form" onSubmit={handleLogin}>
        <h2 className="form-heading">Login</h2>
        
        <div style={{display: 'flex', gap: '20px', justifyContent: 'center', marginBottom: '20px', fontSize: '1.2rem', color: '#0a3d91'}}>
            <label style={{flexDirection: 'row', alignItems: 'center', gap: '5px'}}>
                <input type="radio" value="patient" checked={role === 'patient'} onChange={() => setRole('patient')} style={{width: 'auto'}} /> Patient
            </label>
            <label style={{flexDirection: 'row', alignItems: 'center', gap: '5px'}}>
                <input type="radio" value="doctor" checked={role === 'doctor'} onChange={() => setRole('doctor')} style={{width: 'auto'}} /> Doctor
            </label>
        </div>

        <label>
          <input
            placeholder={role === 'doctor' ? "Doctor Name" : "Username or Email"}
            type="text"
            name="username"
            required
            onChange={e => setEmail(e.target.value)}
            value={email}
          />
        </label>
        {role === 'patient' && (
        <label>
          <input
            placeholder="Password"
            type="password"
            name="password"
            required
            onChange={e => setPassword(e.target.value)}
            value={password}
          />
        </label>
        )}
        <button type="submit">Login</button>
      </form>
    </div>
    </div>
  );
};

export default Login_page;