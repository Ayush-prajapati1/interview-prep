import { useState } from 'react';
import '../auth.form.scss';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';

const Register = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { loading, error, handleRegister } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (await handleRegister({ name, email, password })) {
      navigate("/");
    }
  };

  if (loading) {
    return <main><h1>Loading...</h1></main>;
  }

  return (
   <main>
    <div className="form-container">
        <h1>Register</h1>
        
        <form className="form" action="" onSubmit={handleSubmit}>
          <div className="input">
            <label htmlFor="name">Name</label>
            <input
            onChange={(e) => setName(e.target.value)}
            type="text" id="name" name="name" placeholder="enter name" required />
          </div>
            <div className="input">
                <label htmlFor="email">Email</label>
                <input
                onChange={(e) => setEmail(e.target.value)}
                type="email" id="email" name="email" placeholder="enter email" required />
            </div>
            <div className="input">
                <label htmlFor="password">Password</label>
                <input
                onChange={(e) => setPassword(e.target.value)}
                type="password" id="password" name="password" placeholder="enter password" required />
            </div>
            {error && <p role="alert">{error}</p>}
            <button type="submit" className="btn primary-btn">Register</button>
        </form>
        <p>Already have an account? <Link to={"/login"}>Login</Link></p>
    </div>
  </main>
  );
};

export default Register;