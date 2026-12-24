import {useState} from "react";
import  {useNavigate, Link} from "react-router-dom";
import api from "../api/axiosInstance";
import "../styles/Auth.css";

const Register = () => {
    const [formData, setFormData] = useState({name: "", email: "", password:""});
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setSubmitting(true);
        try{
            await api.post("/auth/register", formData);
            setSuccess("Account Created Successfully!");
            setTimeout( () => navigate("/login"), 1500);
        } catch (err) {
            setError(err.response?.data?.message || "Registeration failed. Enter valid data.");
        } finally {
            setSubmitting(false);
        }
    };

    return(
        <div className="auth-container">
            <div className="auth-card">
                <h2 className="auth-title">Create Account</h2>

                {error && <div className="alert-message alert-error">{error}</div>}
                {success && <div className="alert-message alert-success">{success}</div>}

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label>Full Name</label>
                        <input 
                        type="email"
                        autoComplete="email"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="Enter your Full Name..."
                        />
                    </div>

                    <div className="form-group">
                        <label>Email Address</label>
                        <input 
                        type="text"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        placeholder="Enter Your Email Address..." 
                        />
                    </div>

                    <div className="form-group">
                        <label> Password </label>
                        <input 
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={formData.password}
                        onChange={(e)=> setFormData({...formData, password: e.target.value})}
                        />
                    </div>

                    <button type="submit" className="btn-primary" disabled={submitting || Boolean(success)}>{submitting ? "Creating account…" : "Create Account"}</button>
                </form>

                <p className="auth-footer">Already Have an Account? <Link to="/login">Login Here</Link></p>
            </div>
        </div>
    );
};

export default Register;
