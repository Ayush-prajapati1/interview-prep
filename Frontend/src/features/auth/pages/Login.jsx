import { useState } from 'react';
import '../auth.form.scss';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';

const Login = () => {
    const navigate = useNavigate();
    const { loading, error, handleLogin } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (await handleLogin({ email, password })) {
            navigate("/");
        }
    };

    if (loading) {
        return <main><h1>Loading...</h1></main>;
    }

  return (
  <main>
    <div className="form-container">
        <h1>Login</h1>
        <form className="form" action="" onSubmit={handleSubmit}>
            <div className="input">
                <label htmlFor="email">Email</label>
                <input onChange={(event) => setEmail(event.target.value)}
                 type="email" id="email" name="email" placeholder="enter email" required />
            </div>
             <div className="input">
                <label htmlFor="password">Password</label>
                <input onChange={(event) => setPassword(event.target.value)}
                 type="password" id="password" name="password" placeholder="enter password" required />
            </div>
            {error && <p role="alert">{error}</p>}
            <button type="submit" className="btn primary-btn">Login</button>
        </form>
         <p>Don't have an account? <Link to={"/register"}>Register</Link></p>
    </div>
  </main>
  );
};

export default Login;